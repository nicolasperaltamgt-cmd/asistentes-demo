// Servidor de la oficina. Escucha sólo en esta computadora salvo que se defina PROPALADORA_HOST.
import { createServer } from 'node:http';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync, existsSync, mkdirSync, createWriteStream, statSync, createReadStream, writeFileSync } from 'node:fs';
import { join, extname, basename, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ, DATOS, ahora, hoy, todos, uno, correr, insertar, actualizar, transaccion, ajuste, ajustar, sembrar } from './base.js';
import { puede, NOMBRES_ROL } from './permisos.js';
import * as motor from './motor.js';
import { detenerTodos } from './agente.js';

const PUERTO = +(process.env.PROPALADORA_PUERTO || 4600), HOST = process.env.PROPALADORA_HOST || '127.0.0.1';
const HOSTS = new Set([`localhost`, `127.0.0.1`, ...(process.env.PROPALADORA_DOMINIOS || '').split(',').filter(Boolean)]);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.csv': 'text/plain; charset=utf-8', '.json': 'text/plain; charset=utf-8' };

const falla = (codigo, m) => Object.assign(new Error(m), { codigo, publico: true });
const texto = (v, nombre, max = 20000) => { if (typeof v !== 'string' || !v.trim()) throw falla(400, `Falta ${nombre}`); if (v.length > max) throw falla(400, `${nombre} es demasiado largo`); return v.trim(); };
const opcional = (v, max = 20000) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
const plata = (v, nombre = 'el monto') => { const n = Number(v); if (!Number.isFinite(n) || n < 0) throw falla(400, `Revisá ${nombre}`); return n; };
const fecha = (v, nombre = 'la fecha') => { if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '') || Number.isNaN(Date.parse(v))) throw falla(400, `Revisá ${nombre}`); return v; };
const existe = (tabla, id) => { const f = uno(`SELECT * FROM ${tabla} WHERE id=?`, id); if (!f) throw falla(404, 'No existe'); return f; };

// ---------- Acceso ----------
const cifrar = (clave, sal = randomBytes(16).toString('hex')) => `${sal}:${scryptSync(clave, sal, 32).toString('hex')}`;
const coincide = (clave, guardada) => { const [sal, h] = guardada.split(':'); return timingSafeEqual(Buffer.from(h, 'hex'), scryptSync(clave, sal, 32)); };
const nuevaClave = (c) => { if (typeof c !== 'string' || c.length < 8) throw falla(400, 'La contraseña necesita al menos 8 caracteres'); return cifrar(c); };
const intentos = new Map();
function abrirSesion(r, id) {
  const s = randomBytes(32).toString('hex');
  correr('DELETE FROM sesiones WHERE vence<?', Date.now());
  correr('INSERT INTO sesiones VALUES (?,?,?)', s, id, Date.now() + 30 * 864e5);
  r.setHeader('set-cookie', `propaladora=${s}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${30 * 86400}`);
}
const quienEs = (q) => {
  const s = /(?:^|; )propaladora=([0-9a-f]{64})/.exec(q.headers.cookie || '')?.[1];
  return s && uno('SELECT e.* FROM sesiones s JOIN empleados e ON e.id=s.empleado_id WHERE s.id=? AND s.vence>? AND e.activo=1', s, Date.now());
};
const exigir = (yo, permiso) => { if (!puede(yo, permiso)) throw falla(403, 'No tenés permiso para eso'); };
const mismoDepto = (yo, empleadoId) => uno('SELECT departamento_id d FROM empleados WHERE id=?', empleadoId)?.d === yo.departamento_id;
const veTarea = (yo, t) => puede(yo, 'ver.todo') || t.empleado_id === yo.id || mismoDepto(yo, t.empleado_id) || !!uno('SELECT 1 FROM tareas WHERE objetivo_id=? AND empleado_id=?', t.id, yo.id);

// ---------- Vista general ----------
function panorama(yo) {
  const todo = puede(yo, 'ver.todo'), duenio = puede(yo, '*');
  const quitar = ({ clave, perfil, ...e }) => ({ ...e, usuario: duenio ? e.usuario : undefined, costo_mensual_ars: duenio ? e.costo_mensual_ars : undefined, perfil: JSON.parse(perfil) });
  const tareas = todos(`SELECT t.id,t.proyecto_id,t.cliente_id,t.tipo,t.titulo,t.empleado_id,t.estado,t.para_cliente,t.objetivo_id,t.ronda,t.error,t.creado,t.inicio,t.fin,t.vence,
    (SELECT group_concat(depende_id) FROM dependencias WHERE tarea_id=t.id) deps FROM tareas t ORDER BY t.id DESC LIMIT 400`).filter((t) => todo || veTarea(yo, t));
  const mias = new Set(tareas.map((t) => t.id));
  const clientes = todos('SELECT * FROM clientes ORDER BY interno DESC, id DESC').filter((c) => todo || tareas.some((t) => t.cliente_id === c.id)).map((c) => (duenio ? c : { ...c, abono_ars: undefined, contacto: todo ? c.contacto : undefined }));
  const r = {
    yo: { id: yo.id, nombre: yo.nombre, rol: yo.rol, departamento_id: yo.departamento_id, permisos: ['tareas.crear', 'tareas.gestionar', 'clientes.gestionar', 'aprobar.entrega', 'aprobar.publicacion', 'finanzas', 'equipo', 'ajustes', 'campanas.metricas', 'ver.todo'].filter((p) => puede(yo, p)) },
    hoy: hoy(), roles: NOMBRES_ROL, activas: motor.activas(),
    motor: { pausado: ajuste('motor_pausado'), hasta: ajuste('motor_pausa_hasta'), aviso: ajuste('motor_aviso') },
    departamentos: todos('SELECT * FROM departamentos'), empleados: todos('SELECT * FROM empleados').map(quitar),
    clientes, tareas, proyectos: todos('SELECT * FROM proyectos ORDER BY id DESC').filter((p) => todo || tareas.some((t) => t.proyecto_id === p.id)),
    entregables: todos('SELECT * FROM entregables ORDER BY id DESC LIMIT 500').filter((e) => todo || mias.has(e.tarea_id)),
    aprobaciones: todos('SELECT * FROM aprobaciones ORDER BY id DESC LIMIT 200').filter((a) => puedeResolver(yo, a)),
    mensajes: todos('SELECT * FROM mensajes ORDER BY id DESC LIMIT 300').filter((m) => todo || m.de === yo.id || m.para === yo.id),
    eventos: todos('SELECT * FROM eventos ORDER BY id DESC LIMIT 80').filter((e) => todo || mias.has(e.tarea_id)),
    calendario: todos('SELECT * FROM calendario ORDER BY fecha, id').filter((c) => todo || mias.has(c.tarea_id)),
    campanas: todo ? todos(`SELECT k.*, COALESCE(SUM(m.gasto_ars),0) gasto, COALESCE(SUM(m.impresiones),0) impresiones, COALESCE(SUM(m.clics),0) clics, COALESCE(SUM(m.resultados),0) resultados, COALESCE(SUM(m.ingresos_ars),0) ingresos FROM campanas k LEFT JOIN metricas m ON m.campana_id=k.id GROUP BY k.id ORDER BY k.id DESC`) : [],
    rutinas: todo ? todos('SELECT * FROM rutinas') : [],
    paquetes: JSON.parse(readFileSync(join(RAIZ, 'comercial', 'paquetes.json'), 'utf8')),
  };
  if (duenio) Object.assign(r, {
    costos: todos('SELECT * FROM costos ORDER BY fecha DESC, id DESC'), facturas: todos('SELECT * FROM facturas ORDER BY fecha DESC, id DESC'), disponible: motor.disponible(),
    uso: todos('SELECT empleado_id, cliente_id, substr(creado,1,7) mes, COUNT(*) corridas, SUM(usd_equivalente) usd, SUM(tokens) tokens, SUM(segundos) segundos FROM uso GROUP BY 1,2,3'),
    ajustes: Object.fromEntries(['inversion_inicial_ars', 'dolar_ars', 'tareas_simultaneas', 'max_tareas_por_plan', 'max_tareas_por_dia', 'max_rondas', 'max_usd_dia', 'minutos_por_tarea'].map((k) => [k, ajuste(k)])),
  });
  return r;
}
const puedeResolver = (yo, a) => puede(yo, '*') || (a.tipo === 'entrega' && puede(yo, 'aprobar.entrega')) || (a.tipo === 'publicacion' && puede(yo, 'aprobar.publicacion')) || (a.tipo === 'datos' && puede(yo, 'clientes.gestionar'));

// ---------- API ----------
const rutas = [];
const ruta = (metodo, patron, fn) => rutas.push([metodo, new RegExp(`^${patron}$`), fn]);

ruta('GET', '/api/todo', (yo) => panorama(yo));
ruta('POST', '/api/clientes', (yo, d) => {
  exigir(yo, 'clientes.gestionar');
  const id = transaccion(() => {
    const id = insertar('clientes', { nombre: texto(d.nombre, 'el nombre', 120), rubro: opcional(d.rubro, 200), zona: opcional(d.zona, 200), contacto: opcional(d.contacto, 300), brief: texto(d.brief, 'el brief'), marca: opcional(d.marca) || '',
      paquete: opcional(d.paquete, 100), abono_ars: puede(yo, '*') ? plata(d.abono_ars || 0, 'el abono') : 0, estado: d.activar ? 'activo' : 'prospecto', interno: d.interno ? 1 : 0, creado: ahora() });
    if (d.activar) motor.iniciarProyecto(id, `Alta de ${d.nombre.trim()}`, opcional(d.pedido) || 'Es un cliente nuevo. Con el brief y lo contratado, planificá y repartí el trabajo del primer mes.', yo.id);
    return id;
  });
  return { id };
});
ruta('PATCH', '/api/clientes/(\\d+)', (yo, d, [id]) => {
  exigir(yo, 'clientes.gestionar'); const c = existe('clientes', +id), x = {};
  for (const k of ['nombre', 'rubro', 'zona', 'contacto', 'paquete', 'brief', 'marca']) if (k in d) x[k] = opcional(d[k]) || (['nombre', 'brief', 'marca'].includes(k) ? '' : null);
  if ('nombre' in x) texto(x.nombre, 'el nombre');
  if ('abono_ars' in d) { exigir(yo, '*'); x.abono_ars = plata(d.abono_ars, 'el abono'); }
  if ('estado' in d) { if (!['prospecto', 'por_contactar', 'contactado', 'propuesta', 'activo', 'pausado', 'baja', 'descartado'].includes(d.estado)) throw falla(400, 'Estado inválido'); x.estado = d.estado; }
  transaccion(() => {
    actualizar('clientes', c.id, x);
    // Al convertirse en cliente activo por primera vez, la dirección reparte el trabajo sola.
    if (x.estado === 'activo' && !uno('SELECT 1 FROM proyectos WHERE cliente_id=?', c.id)) {
      if (!(x.brief ?? c.brief).trim()) throw falla(400, 'Completá el brief antes de activarlo');
      motor.iniciarProyecto(c.id, `Alta de ${x.nombre ?? c.nombre}`, 'Es un cliente nuevo. Con el brief y lo contratado, planificá y repartí el trabajo del primer mes.', yo.id);
    }
  });
});
ruta('POST', '/api/clientes/(\\d+)/proyecto', (yo, d, [id]) => { exigir(yo, 'tareas.crear'); existe('clientes', +id); return { id: motor.iniciarProyecto(+id, texto(d.nombre, 'el nombre', 150), texto(d.pedido, 'el pedido'), yo.id) }; });

ruta('POST', '/api/tareas', (yo, d) => {
  const a = existe('empleados', texto(d.empleado_id, 'a quién se asigna', 60));
  if (!puede(yo, 'tareas.crear') && !(puede(yo, 'tareas.propias') && a.departamento_id === yo.departamento_id)) throw falla(403, 'Sólo podés pedirle trabajo a tu departamento');
  if (todos('SELECT revisor_id FROM departamentos').some((x) => x.revisor_id === a.id)) throw falla(400, 'Control de calidad recibe su trabajo automáticamente');
  if (d.cliente_id) { const c = existe('clientes', +d.cliente_id); if (!puede(yo, 'ver.todo') && !todos('SELECT * FROM tareas WHERE cliente_id=?', c.id).some((t) => veTarea(yo, t))) throw falla(403, 'No tenés acceso a ese cliente'); }
  return { id: motor.crearTarea({ titulo: texto(d.titulo, 'el título', 200), instrucciones: texto(d.instrucciones, 'las instrucciones'), empleado_id: a.id, cliente_id: d.cliente_id ? +d.cliente_id : null, para_cliente: d.para_cliente ? 1 : 0, vence: d.vence ? fecha(d.vence) : null, creado_por: yo.id }) };
});
ruta('GET', '/api/tareas/(\\d+)', (yo, _, [id]) => {
  const t = existe('tareas', +id); if (!veTarea(yo, t)) throw falla(403, 'No tenés acceso a esa tarea');
  return { ...t, salida: t.salida && JSON.parse(t.salida), eventos: todos('SELECT * FROM eventos WHERE tarea_id=? ORDER BY id', t.id), mensajes: todos('SELECT * FROM mensajes WHERE tarea_id=? ORDER BY id', t.id),
    depende: todos('SELECT x.id,x.titulo,x.estado,x.empleado_id FROM dependencias d JOIN tareas x ON x.id=d.depende_id WHERE d.tarea_id=?', t.id), entregables: todos('SELECT * FROM entregables WHERE tarea_id=?', t.objetivo_id || t.id),
    revisiones: todos("SELECT id,empleado_id,estado,salida,fin FROM tareas WHERE objetivo_id=? AND tipo='revision' ORDER BY id", t.id).map((r) => ({ ...r, salida: r.salida && JSON.parse(r.salida) })), uso: uno('SELECT COUNT(*) corridas, SUM(usd_equivalente) usd, SUM(segundos) segundos FROM uso WHERE tarea_id=?', t.id) };
});
const gestiona = (yo, t) => { if (!puede(yo, 'tareas.gestionar') && t.empleado_id !== yo.id) throw falla(403, 'No tenés permiso sobre esa tarea'); };
ruta('POST', '/api/tareas/(\\d+)/cancelar', (yo, _, [id]) => { exigir(yo, 'tareas.gestionar'); motor.cancelar(+id); });
ruta('POST', '/api/tareas/(\\d+)/reintentar', (yo, _, [id]) => { gestiona(yo, existe('tareas', +id)); motor.reintentar(+id); });
ruta('POST', '/api/tareas/(\\d+)/reasignar', (yo, d, [id]) => {
  const t = existe('tareas', +id);
  // Una persona puede tomar para sí una tarea de su propio departamento.
  if (!puede(yo, 'tareas.gestionar') && !(puede(yo, 'tareas.propias') && mismoDepto(yo, t.empleado_id) && (d.empleado_id === yo.id || (t.empleado_id === yo.id && mismoDepto(yo, d.empleado_id))))) throw falla(403, 'Sólo podés tomar o pasar tareas de tu departamento');
  motor.reasignar(+id, texto(d.empleado_id, 'a quién', 60));
});
ruta('POST', '/api/tareas/(\\d+)/entregar', (yo, d, [id]) => {
  const t = existe('tareas', +id); if (t.empleado_id !== yo.id && !puede(yo, '*')) throw falla(403, 'Esa tarea no es tuya');
  if (t.estado !== 'humano') throw falla(409, 'Esa tarea no está esperando una entrega');
  if (t.tipo === 'revision') { if (typeof d.aprobado !== 'boolean') throw falla(400, 'Indicá si aprobás'); const n = texto(d.resumen, 'el comentario'); return motor.terminar(+id, { aprobado: d.aprobado, puntaje: Math.min(10, Math.max(1, Math.round(+d.puntaje) || 7)), veredicto: n, correcciones: d.aprobado ? [] : [n] }); }
  if (t.tipo !== 'produccion') throw falla(409, 'Ese tipo de tarea lo resuelve la dirección virtual');
  motor.terminar(+id, { resumen: texto(d.resumen, 'el resumen') });
});
ruta('POST', '/api/aprobaciones/(\\d+)', (yo, d, [id]) => {
  const a = existe('aprobaciones', +id); if (!puedeResolver(yo, a)) throw falla(403, 'No podés resolver esa solicitud');
  if (typeof d.aprobar !== 'boolean') throw falla(400, 'Falta la decisión');
  motor.resolver(+id, d.aprobar, opcional(d.comentario, 5000), yo.id);
});
ruta('POST', '/api/mensajes', (yo, d) => {
  if (!puede(yo, 'mensajes')) throw falla(403, 'No podés enviar mensajes');
  const e = existe('empleados', texto(d.para, 'a quién', 60)), t = texto(d.texto, 'el mensaje', 8000);
  if (!puede(yo, 'ver.todo') && e.departamento_id !== yo.departamento_id && e.tipo === 'agente') throw falla(403, 'Podés escribirle a los agentes de tu departamento');
  if (d.cliente_id) existe('clientes', +d.cliente_id);
  transaccion(() => {
    insertar('mensajes', { de: yo.id, para: e.id, texto: t, creado: ahora() });
    if (e.tipo === 'agente') motor.crearTarea({ tipo: 'respuesta', titulo: 'Responder un mensaje', instrucciones: t, empleado_id: e.id, cliente_id: d.cliente_id ? +d.cliente_id : null, revisar: 0, creado_por: yo.id });
  });
});
ruta('POST', '/api/empleados', (yo, d) => {
  exigir(yo, '*');
  if (!['gerente', 'miembro'].includes(d.rol)) throw falla(400, 'Elegí un rol'); existe('departamentos', d.departamento_id);
  const usuario = texto(d.usuario, 'el usuario', 60).toLowerCase(); if (uno('SELECT 1 FROM empleados WHERE usuario=?', usuario)) throw falla(409, 'Ese usuario ya existe');
  const id = `p-${randomBytes(4).toString('hex')}`;
  insertar('empleados', { id, tipo: 'humano', nombre: texto(d.nombre, 'el nombre', 120), cargo: texto(d.cargo, 'el cargo', 120), departamento_id: d.departamento_id, jefe_id: d.jefe_id && existe('empleados', d.jefe_id).id || yo.id, rol: d.rol, usuario, clave: nuevaClave(d.clave), costo_mensual_ars: plata(d.costo_mensual_ars || 0),
    perfil: JSON.stringify({ responsabilidades: [opcional(d.responsabilidades, 1000) || texto(d.cargo, 'el cargo')] }) });
  return { id };
});
ruta('PATCH', '/api/empleados/([\\w-]+)', (yo, d, [id]) => {
  exigir(yo, '*'); const e = existe('empleados', id), x = {};
  if ('activo' in d) { if (e.rol === 'dueno' || e.id === ajuste('director_id')) throw falla(400, 'Ese puesto no se puede desactivar'); x.activo = d.activo ? 1 : 0; }
  if ('modelo' in d && e.tipo === 'agente') { if (!['haiku', 'sonnet', 'opus'].includes(d.modelo)) throw falla(400, 'Modelo inválido'); x.modelo = d.modelo; }
  if ('jefe_id' in d) { let j = d.jefe_id; while (j) { if (j === id) throw falla(400, 'Se formaría un círculo en el organigrama'); j = existe('empleados', j).jefe_id; } x.jefe_id = d.jefe_id || null; }
  if ('rol' in d && e.tipo === 'humano' && e.rol !== 'dueno') { if (!['gerente', 'miembro'].includes(d.rol)) throw falla(400, 'Rol inválido'); x.rol = d.rol; }
  if ('clave' in d && e.tipo === 'humano') { x.clave = nuevaClave(d.clave); correr('DELETE FROM sesiones WHERE empleado_id=? AND empleado_id<>?', id, yo.id); }
  actualizar('empleados', id, x);
});
ruta('PATCH', '/api/departamentos/(\\w+)', (yo, d, [id]) => { exigir(yo, '*'); existe('departamentos', id); if (d.revisor_id && existe('empleados', d.revisor_id).rol === 'dueno') throw falla(400, 'Vos ya aprobás la entrega final; elegí a otra persona'); actualizar('departamentos', id, { revisor_id: d.revisor_id || null }); });
ruta('POST', '/api/costos', (yo, d) => {
  exigir(yo, '*'); const m = plata(d.monto_ars), inv = d.inversion ? 1 : 0;
  if (inv && m > motor.disponible()) throw falla(409, `Supera la inversión inicial disponible ($${Math.round(motor.disponible()).toLocaleString('es-AR')})`);
  insertar('costos', { fecha: fecha(d.fecha), concepto: texto(d.concepto, 'el concepto', 200), categoria: opcional(d.categoria, 60) || 'operativo', monto_ars: m, cliente_id: d.cliente_id ? existe('clientes', +d.cliente_id).id : null, inversion: inv, creado: ahora() });
});
ruta('DELETE', '/api/costos/(\\d+)', (yo, _, [id]) => { exigir(yo, '*'); correr('DELETE FROM costos WHERE id=?', +id); });
ruta('POST', '/api/facturas', (yo, d) => { exigir(yo, '*'); insertar('facturas', { cliente_id: existe('clientes', +d.cliente_id).id, concepto: texto(d.concepto, 'el concepto', 200), monto_ars: plata(d.monto_ars), fecha: fecha(d.fecha), vence: d.vence ? fecha(d.vence) : null, numero_arca: opcional(d.numero_arca, 60), creado: ahora() }); });
ruta('PATCH', '/api/facturas/(\\d+)', (yo, d, [id]) => { exigir(yo, '*'); existe('facturas', +id); if (!['emitida', 'cobrada', 'anulada'].includes(d.estado)) throw falla(400, 'Estado inválido'); actualizar('facturas', +id, { estado: d.estado, cobrada: d.estado === 'cobrada' ? hoy() : null }); });
ruta('PATCH', '/api/campanas/(\\d+)', (yo, d, [id]) => {
  exigir(yo, '*'); const k = existe('campanas', +id);
  if (!['activa', 'pausada', 'finalizada'].includes(d.estado) || !['aprobada', 'activa', 'pausada'].includes(k.estado)) throw falla(409, 'Primero hay que aprobar la campaña');
  actualizar('campanas', +id, { estado: d.estado });
});
ruta('POST', '/api/campanas/(\\d+)/metricas', (yo, d, [id]) => {
  exigir(yo, 'campanas.metricas'); existe('campanas', +id);
  const lineas = texto(d.csv, 'los datos', 500000).split(/\r?\n/).filter((l) => l.trim()), s = lineas[0].includes(';') ? ';' : lineas[0].includes('\t') ? '\t' : ',';
  const cab = lineas[0].split(s).map((c) => c.trim().replace(/^"|"$/g, '').toLowerCase()), col = ['fecha', 'gasto', 'impresiones', 'clics', 'resultados', 'ingresos'].map((c) => cab.indexOf(c));
  if (col[0] < 0 || col[1] < 0) throw falla(400, 'La primera línea tiene que tener: fecha, gasto, impresiones, clics, resultados, ingresos');
  transaccion(() => lineas.slice(1).forEach((l, i) => {
    const v = l.split(s).map((c) => c.trim().replace(/^"|"$/g, '')); if (v.length > cab.length) throw falla(400, `Línea ${i + 2}: sobran columnas. Usá punto y coma si los números llevan coma.`);
    const n = col.slice(1).map((c) => { const x = c < 0 || !v[c] ? 0 : Number(/,\d+$/.test(v[c]) ? v[c].replace(/\./g, '').replace(',', '.') : v[c]); if (!Number.isFinite(x) || x < 0) throw falla(400, `Línea ${i + 2}: “${v[c]}” no es un número`); return x; });
    correr('INSERT INTO metricas VALUES (?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET gasto_ars=excluded.gasto_ars,impresiones=excluded.impresiones,clics=excluded.clics,resultados=excluded.resultados,ingresos_ars=excluded.ingresos_ars', +id, fecha(v[col[0]], `la fecha de la línea ${i + 2} (AAAA-MM-DD)`), ...n);
  }));
  return { filas: lineas.length - 1 };
});
ruta('PATCH', '/api/calendario/(\\d+)', (yo, d, [id]) => {
  exigir(yo, 'aprobar.publicacion'); const c = existe('calendario', +id);
  if (d.estado !== 'publicado' || c.estado !== 'aprobado') throw falla(409, 'Sólo se marca como publicado lo que está aprobado');
  const enlace = opcional(d.enlace, 500); if (enlace && !/^https?:\/\//.test(enlace)) throw falla(400, 'El enlace tiene que empezar con http');
  actualizar('calendario', +id, { estado: 'publicado', enlace });
});
ruta('PATCH', '/api/rutinas/(\\d+)', (yo, d, [id]) => { exigir(yo, '*'); existe('rutinas', +id); const x = {}; if ('activa' in d) { x.activa = d.activa ? 1 : 0; if (d.activa) x.proxima = hoy(); } if ('cada_dias' in d) x.cada_dias = Math.max(1, Math.round(plata(d.cada_dias, 'los días'))); actualizar('rutinas', +id, x); });
ruta('POST', '/api/ajustes', (yo, d) => {
  exigir(yo, '*'); const lim = { inversion_inicial_ars: 1e9, dolar_ars: 1e6, tareas_simultaneas: 6, max_tareas_por_plan: 20, max_tareas_por_dia: 500, max_rondas: 6, max_usd_dia: 1000, minutos_por_tarea: 60 };
  transaccion(() => { for (const [k, v] of Object.entries(d)) { if (!lim[k]) throw falla(400, 'Ajuste desconocido'); const n = plata(v, k); if (n > lim[k] || (n < 1 && k !== 'inversion_inicial_ars')) throw falla(400, `Valor fuera de rango (hasta ${lim[k]})`); ajustar(k, n); } });
});
ruta('POST', '/api/motor', (yo, d) => { exigir(yo, '*'); ajustar('motor_pausado', !!d.pausado); if (!d.pausado) { ajustar('motor_pausa_hasta', null); ajustar('motor_aviso', null); } });

// ---------- HTTP ----------
const cuerpo = (q, max = 1e6) => new Promise((ok, mal) => { let n = 0; const p = []; q.on('data', (d) => { n += d.length; if (n > max) { mal(falla(413, 'Demasiado grande')); q.destroy(); } else p.push(d); }); q.on('end', () => ok(Buffer.concat(p))); q.on('error', mal); });
const json = (r, codigo, d) => r.writeHead(codigo, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }).end(JSON.stringify(d ?? { ok: true }));
const nombreSeguro = (n) => basename(decodeURIComponent(n || '')).replace(/[^\p{L}\p{N}._ -]/gu, '_').replace(/^\.+/, '').slice(0, 120);
function guardar(q, destino, max = 200e6) {
  return new Promise((ok, mal) => { let n = 0; const s = createWriteStream(destino); q.on('data', (d) => { n += d.length; if (n > max) { s.destroy(); q.destroy(); mal(falla(413, 'El archivo supera 200 MB')); } }); q.pipe(s); s.on('finish', ok); s.on('error', mal); });
}
function archivo(q, r, base, rel, extra = {}) {
  const f = resolve(base, rel); if (f !== base && !f.startsWith(base + sep)) throw falla(404, 'No existe');
  if (!existsSync(f) || !statSync(f).isFile()) throw falla(404, 'No existe');
  const t = statSync(f).size, h = { 'content-type': TIPOS[extname(f).toLowerCase()] || 'application/octet-stream', 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes', ...extra };
  const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
  if (m && (m[1] || m[2])) { const ini = m[1] ? +m[1] : Math.max(0, t - +m[2]), fin = m[1] && m[2] ? Math.min(+m[2], t - 1) : t - 1; if (ini > fin) return r.writeHead(416).end(); r.writeHead(206, { ...h, 'content-range': `bytes ${ini}-${fin}/${t}`, 'content-length': fin - ini + 1 }); return createReadStream(f, { start: ini, end: fin }).pipe(r); }
  r.writeHead(200, { ...h, 'content-length': t }); createReadStream(f).pipe(r);
}

async function atender(q, r) {
  const u = new URL(q.url, 'http://x'), p = u.pathname, host = (q.headers.host || '').replace(/:\d+$/, '');
  if (!HOSTS.has(host)) throw falla(421, 'Host no permitido');
  if (q.method !== 'GET') { const o = q.headers.origin; if ((o && new URL(o).host !== q.headers.host) || q.headers['x-propaladora'] !== '1') throw falla(403, 'Origen no permitido'); }
  if (q.method === 'GET' && !p.startsWith('/api/')) {
    if (p.startsWith('/entregables/')) {
      const yo = quienEs(q); if (!yo) throw falla(401, 'Iniciá sesión');
      const e = existe('entregables', +p.split('/')[2]); if (!veTarea(yo, existe('tareas', e.tarea_id))) throw falla(403, 'No tenés acceso');
      // Lo que produce un agente se muestra aislado: no puede tocar el panel.
      return archivo(q, r, join(motor.carpetaDe(e.tarea_id), 'entrega'), e.archivo, { 'cache-control': 'no-cache', ...(extname(e.archivo) === '.pdf' ? {} : { 'content-security-policy': 'sandbox allow-scripts' }), ...(u.searchParams.has('bajar') ? { 'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(basename(e.archivo))}` } : {}) });
    }
    if (p.startsWith('/avatares/')) return archivo(q, r, join(RAIZ, 'equipo', 'avatares'), p.slice(10));
    if (p.startsWith('/marca/')) return archivo(q, r, join(RAIZ, 'marca'), p.slice(7));
    return archivo(q, r, join(RAIZ, 'panel'), p === '/' ? 'index.html' : p.slice(1), { 'cache-control': 'no-cache', 'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self'; frame-ancestors 'none'" });
  }
  const hayDueno = !!uno("SELECT 1 FROM empleados WHERE rol='dueno'");
  if (p === '/api/acceso' && q.method === 'GET') { const yo = quienEs(q); return json(r, 200, { inicializado: hayDueno, sesion: !!yo }); }
  if (p === '/api/inicializar' && q.method === 'POST') {
    if (hayDueno) throw falla(409, 'La oficina ya tiene dueño');
    const d = JSON.parse(await cuerpo(q)); 
    insertar('empleados', { id: 'dueno', tipo: 'humano', nombre: texto(d.nombre, 'tu nombre', 120), cargo: 'Dueño', departamento_id: 'direccion', rol: 'dueno', usuario: texto(d.usuario, 'el usuario', 60).toLowerCase(), clave: nuevaClave(d.clave) });
    correr('UPDATE empleados SET jefe_id=? WHERE id=?', 'dueno', ajuste('director_id'));
    abrirSesion(r, 'dueno'); return json(r, 200);
  }
  if (p === '/api/entrar' && q.method === 'POST') {
    const d = JSON.parse(await cuerpo(q)), us = String(d.usuario || '').toLowerCase().trim(), i = intentos.get(us) || { n: 0, t: 0 };
    if (i.n >= 5 && Date.now() - i.t < 60000) throw falla(429, 'Demasiados intentos. Esperá un minuto.');
    const e = uno("SELECT * FROM empleados WHERE usuario=? AND tipo='humano' AND activo=1", us);
    if (!e || !coincide(String(d.clave || ''), e.clave)) { intentos.set(us, { n: Date.now() - i.t < 60000 ? i.n + 1 : 1, t: Date.now() }); throw falla(401, 'Usuario o contraseña incorrectos'); }
    intentos.delete(us); abrirSesion(r, e.id); return json(r, 200);
  }
  const yo = quienEs(q); if (!yo) throw falla(401, 'Iniciá sesión');
  if (p === '/api/salir' && q.method === 'POST') { correr('DELETE FROM sesiones WHERE id=?', /propaladora=([0-9a-f]+)/.exec(q.headers.cookie)[1]); r.setHeader('set-cookie', 'propaladora=; Path=/; Max-Age=0'); return json(r, 200); }
  if (p === '/api/eventos' && q.method === 'GET') {
    r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' }); r.write(':ok\n\n');
    let hay = false; const f = () => { hay = true; }, s = setInterval(() => { r.write(hay ? 'data: cambio\n\n' : ':\n\n'); hay = false; }, 700);
    motor.bus.on('cambio', f); return q.on('close', () => { clearInterval(s); motor.bus.off('cambio', f); });
  }
  let m = /^\/api\/tareas\/(\d+)\/archivo$/.exec(p);
  if (m && q.method === 'POST') {
    const t = existe('tareas', +m[1]); if (t.empleado_id !== yo.id && !puede(yo, '*')) throw falla(403, 'Esa tarea no es tuya'); if (t.estado !== 'humano') throw falla(409, 'Esa tarea no está esperando archivos');
    const n = nombreSeguro(u.searchParams.get('nombre')); if (!n) throw falla(400, 'Falta el nombre'); const c = join(motor.carpetaDe(t.id), 'entrega'); mkdirSync(c, { recursive: true }); await guardar(q, join(c, n)); return json(r, 200);
  }
  m = /^\/api\/clientes\/(\d+)\/archivo$/.exec(p);
  if (m && q.method === 'POST') { exigir(yo, 'clientes.gestionar'); existe('clientes', +m[1]); const n = nombreSeguro(u.searchParams.get('nombre')); if (!n) throw falla(400, 'Falta el nombre'); const c = join(DATOS, 'clientes', m[1]); mkdirSync(c, { recursive: true }); await guardar(q, join(c, n)); return json(r, 200); }
  for (const [metodo, re, fn] of rutas) {
    const x = metodo === q.method && re.exec(p); if (!x) continue;
    let d = {}; if (q.method !== 'GET') { const b = await cuerpo(q); if (b.length) try { d = JSON.parse(b); } catch { throw falla(400, 'Datos inválidos'); } if (!d || typeof d !== 'object') throw falla(400, 'Datos inválidos'); }
    const res = fn(yo, d, x.slice(1)); if (q.method !== 'GET') { motor.avisar(); setImmediate(motor.girar); }
    return json(r, 200, res);
  }
  throw falla(404, 'No existe');
}

export function iniciar(puerto = PUERTO) {
  sembrar();
  const s = createServer((q, r) => atender(q, r).catch((e) => { if (!e.publico) console.error(e); if (!r.headersSent) json(r, e.codigo || (e.publico ? 409 : 500), { error: e.publico ? e.message : 'Error interno' }); else r.end(); }));
  return new Promise((ok, mal) => { s.on('error', mal); s.listen(puerto, HOST, () => { motor.arrancar(); ok(s); }); });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  iniciar().then((s) => console.log(`\n  Propaladora · oficina abierta en http://localhost:${s.address().port}\n  Para cerrar: Ctrl+C\n`), (e) => { console.error(e.code === 'EADDRINUSE' ? `El puerto ${PUERTO} está ocupado. Probá con PROPALADORA_PUERTO=4700` : e); process.exit(1); });
  for (const f of ['SIGINT', 'SIGTERM']) process.on(f, () => { detenerTodos(); process.exit(0); });
}
