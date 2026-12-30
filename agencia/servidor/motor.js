// El motor: reparte, ejecuta, controla y encadena el trabajo del equipo.
import { EventEmitter } from 'node:events';
import { mkdirSync, cpSync, existsSync, readdirSync, statSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { DATOS, RAIZ, db, ahora, hoy, todos, uno, correr, insertar, actualizar, transaccion, ajuste, ajustar } from './base.js';
import { ejecutar, detener } from './agente.js';
import { esquemas, sistema, pedido } from './pedidos.js';
import { producir } from './produccion.js';

export const bus = new EventEmitter();
bus.setMaxListeners(100);
export const avisar = () => bus.emit('cambio');
export const evento = (tipo, texto, { empleado_id = null, tarea_id = null } = {}) => { insertar('eventos', { tipo, texto, empleado_id, tarea_id, creado: ahora() }); avisar(); };

export const carpetaDe = (id) => join(DATOS, 'trabajos', String(id));
export function archivosEn(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? archivosEn(join(dir, f.name), base) : f.isFile() ? [relative(base, join(dir, f.name)).split('\\').join('/')] : []);
}
const empleado = (id) => uno('SELECT * FROM empleados WHERE id=?', id);
const tarea = (id) => uno('SELECT * FROM tareas WHERE id=?', id);
const error = (m) => Object.assign(new Error(m), { publico: true });

export function crearTarea(d) {
  const e = empleado(d.empleado_id);
  if (!e || !e.activo) throw error('Ese empleado no existe o no está activo');
  return insertar('tareas', { tipo: 'produccion', ...d, creado: ahora() });
}

export function iniciarProyecto(clienteId, nombre, pedidoTexto, por) {
  return transaccion(() => {
    const c = uno('SELECT * FROM clientes WHERE id=?', clienteId);
    if (!c) throw error('No existe ese cliente');
    const proyecto_id = insertar('proyectos', { cliente_id: clienteId, nombre, creado: ahora() });
    const id = crearTarea({ proyecto_id, cliente_id: clienteId, tipo: 'plan', titulo: `Planificar: ${nombre}`, instrucciones: pedidoTexto, empleado_id: ajuste('director_id'), revisar: 0, creado_por: por });
    evento('tarea', `Recibió el proyecto “${nombre}”`, { empleado_id: ajuste('director_id'), tarea_id: id });
    return proyecto_id;
  });
}

// ---------- Cola ----------
const enCurso = new Set();
let girando = false, reloj = null;
export const activas = () => [...enCurso];

function habilitado() {
  if (ajuste('motor_pausado')) return false;
  const h = ajuste('motor_pausa_hasta');
  if (h && h > ahora()) return false;
  if (h) { ajustar('motor_pausa_hasta', null); ajustar('motor_aviso', null); avisar(); }
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const u = uno('SELECT COUNT(*) n, COALESCE(SUM(usd_equivalente),0) usd FROM uso WHERE creado>=?', d.toISOString());
  const tope = u.n + enCurso.size >= ajuste('max_tareas_por_dia') || u.usd >= ajuste('max_usd_dia');
  const aviso = tope ? 'Se alcanzó el tope diario de trabajo. Sigue mañana, o subí el tope en Ajustes.' : null;
  if ((ajuste('motor_aviso') || null) !== aviso) { ajustar('motor_aviso', aviso); avisar(); }
  return !tope;
}

export function girar() {
  if (girando) return; girando = true;
  try {
    rutinas();
    // Las tareas asignadas a personas pasan a su bandeja cuando sus insumos están listos.
    for (const t of listas('humano')) { actualizar('tareas', t.id, { estado: 'humano', inicio: ahora() }); evento('tarea', `Tiene una tarea nueva: ${t.titulo}`, { empleado_id: t.empleado_id, tarea_id: t.id }); }
    for (const t of listas('agente')) {
      if (enCurso.size >= ajuste('tareas_simultaneas') || !habilitado()) break;
      if (t.tipo !== 'revision' && [...enCurso].some((id) => tarea(id)?.empleado_id === t.empleado_id)) continue; // cada uno, un trabajo a la vez; los controles van en paralelo
      enCurso.add(t.id);
      actualizar('tareas', t.id, { estado: 'en_curso', inicio: ahora(), error: null });
      evento('inicio', `Empezó: ${t.titulo}`, { empleado_id: t.empleado_id, tarea_id: t.id });
      trabajar(t.id).catch((e) => { console.error(e); fallar(t.id, `Error interno: ${e.message}`); }).finally(() => { enCurso.delete(t.id); avisar(); setImmediate(girar); });
    }
  } finally { girando = false; }
}
const listas = (tipo) => todos(`SELECT t.* FROM tareas t JOIN empleados e ON e.id=t.empleado_id WHERE t.estado='pendiente' AND e.activo=1 AND e.tipo=?
  AND NOT EXISTS (SELECT 1 FROM dependencias d JOIN tareas x ON x.id=d.depende_id WHERE d.tarea_id=t.id AND x.estado<>'completada')
  ORDER BY CASE t.tipo WHEN 'respuesta' THEN 0 WHEN 'plan' THEN 1 WHEN 'revision' THEN 2 ELSE 3 END, t.id`, tipo);

function rutinas() {
  for (const r of todos('SELECT * FROM rutinas WHERE activa=1 AND proxima<=?', hoy())) transaccion(() => {
    const d = new Date(); d.setDate(d.getDate() + r.cada_dias);
    actualizar('rutinas', r.id, { proxima: hoy(d) });
    if (!empleado(r.empleado_id)?.activo) return;
    crearTarea({ titulo: r.titulo, instrucciones: r.instrucciones, empleado_id: r.empleado_id, cliente_id: r.cliente_id, creado_por: 'rutina' });
  });
}

export function arrancar() {
  // Si la computadora se apagó con trabajo en curso, se retoma.
  correr("UPDATE tareas SET estado='pendiente' WHERE estado='en_curso'");
  reloj = setInterval(girar, 15000); girar();
}
export const frenar = () => clearInterval(reloj);

function fallar(id, mensaje) { const t = tarea(id); if (t.estado === 'cancelada') return; actualizar('tareas', id, { estado: 'error', error: mensaje, fin: ahora() }); evento('error', `No pudo terminar “${t.titulo}”: ${mensaje}`, { empleado_id: t.empleado_id, tarea_id: id }); }

export function situacion() {
  const mes = hoy().slice(0, 7);
  return {
    fecha: hoy(),
    paquetes: JSON.parse(readFileSync(join(RAIZ, 'comercial', 'paquetes.json'), 'utf8')),
    clientes: todos('SELECT nombre,rubro,zona,estado,paquete,abono_ars FROM clientes'),
    tareas: todos("SELECT t.titulo,t.estado,e.nombre empleado,c.nombre cliente FROM tareas t JOIN empleados e ON e.id=t.empleado_id LEFT JOIN clientes c ON c.id=t.cliente_id WHERE t.tipo<>'respuesta' ORDER BY t.id DESC LIMIT 60"),
    aprobaciones_pendientes: todos("SELECT tipo,titulo,creado FROM aprobaciones WHERE estado='pendiente'"),
    finanzas_del_mes: { facturado: uno('SELECT COALESCE(SUM(monto_ars),0) v FROM facturas WHERE fecha LIKE ?', `${mes}%`).v, cobrado: uno("SELECT COALESCE(SUM(monto_ars),0) v FROM facturas WHERE estado='cobrada' AND cobrada LIKE ?", `${mes}%`).v, costos: uno('SELECT COALESCE(SUM(monto_ars),0) v FROM costos WHERE fecha LIKE ?', `${mes}%`).v },
    campanas: todos('SELECT k.nombre,k.plataforma,k.estado,SUM(m.gasto_ars) gasto,SUM(m.impresiones) impresiones,SUM(m.clics) clics,SUM(m.resultados) resultados,SUM(m.ingresos_ars) ingresos FROM campanas k LEFT JOIN metricas m ON m.campana_id=k.id GROUP BY k.id'),
  };
}

async function prepararCarpeta(t, cliente) {
  const base = carpetaDe(t.id), insumos = join(base, 'insumos'), lista = [];
  rmSync(insumos, { recursive: true, force: true });
  mkdirSync(insumos, { recursive: true }); mkdirSync(join(base, 'entrega'), { recursive: true });
  const marca = cliente?.interno ? join(RAIZ, 'marca') : cliente && join(DATOS, 'clientes', String(cliente.id));
  if (marca && existsSync(marca) && archivosEn(marca).length) { cpSync(marca, join(insumos, 'marca'), { recursive: true }); lista.push(`- insumos/marca/: material de marca (${archivosEn(marca).slice(0, 15).join(', ')})`); }
  cpSync(join(RAIZ, 'comercial', 'paquetes.json'), join(insumos, 'paquetes.json')); lista.push('- insumos/paquetes.json: paquetes, alcance y precios vigentes de la agencia');
  // La situación completa incluye datos de otros clientes: sólo va a trabajos internos y a quien dirige, vende o mide.
  if (!cliente || cliente.interno || t.tipo === 'plan' || ['simon', 'rafa', 'vera'].includes(t.empleado_id)) { writeFileSync(join(insumos, 'situacion.json'), JSON.stringify(situacion(), null, 1)); lista.push('- insumos/situacion.json: clientes, tareas, finanzas y campañas de la agencia hoy'); }
  if (t.tipo === 'revision') {
    const origen = join(carpetaDe(t.objetivo_id), 'entrega'), destino = join(insumos, 'trabajo');
    mkdirSync(destino, { recursive: true });
    if (existsSync(origen)) cpSync(origen, destino, { recursive: true });
    const o = tarea(t.objetivo_id), s = JSON.parse(o.salida || '{}');
    writeFileSync(join(destino, '_registro.json'), JSON.stringify(s, null, 1));
    for (const v of archivosEn(destino).filter((f) => extname(f) === '.mp4')) await cuadrosDeVideo(join(destino, v)).catch(() => {});
    lista.push(...archivosEn(destino).map((f) => `- insumos/trabajo/${f}`));
  }
  const previas = t.tipo === 'cierre' ? todos("SELECT * FROM tareas WHERE proyecto_id=? AND tipo='produccion' AND estado='completada'", t.proyecto_id)
    : todos('SELECT x.* FROM dependencias d JOIN tareas x ON x.id=d.depende_id WHERE d.tarea_id=?', t.tipo === 'revision' ? t.objetivo_id : t.id);
  for (const d of previas) { // quien controla recibe los mismos insumos que el autor
    const origen = join(carpetaDe(d.id), 'entrega'), nombre = `${d.id}-${d.empleado_id}`, s = JSON.parse(d.salida || '{}');
    if (existsSync(origen)) cpSync(origen, join(insumos, nombre), { recursive: true });
    lista.push(`- “${d.titulo}” (${empleado(d.empleado_id).nombre}): ${s.resumen || ''}\n  Archivos: ${archivosEn(origen).map((f) => `insumos/${nombre}/${f}`).join(', ') || 'ninguno'}`);
  }
  return { base, lista };
}

async function cuadrosDeVideo(mp4) {
  const { execFile } = await import('node:child_process');
  await new Promise((ok, mal) => execFile(process.env.PROPALADORA_FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-vf', 'fps=1,scale=300:-1,tile=5x4', '-frames:v', '1', `${mp4}.cuadros.png`], (e) => (e ? mal(e) : ok())));
}

const listaEquipo = () => todos('SELECT e.*, d.nombre depto FROM empleados e JOIN departamentos d ON d.id=e.departamento_id WHERE e.activo=1 AND e.id<>?', ajuste('director_id'))
  .filter((e) => e.rol !== 'dueno' && !uno('SELECT 1 FROM departamentos WHERE revisor_id=?', e.id))
  .map((e) => { const p = JSON.parse(e.perfil); return `- ${e.id}: ${e.nombre}, ${e.cargo} (${e.depto}${e.tipo === 'humano' ? ', persona' : ''}). ${(p.responsabilidades || []).join('; ')}`; }).join('\n');

async function trabajar(id) {
  const t = tarea(id), e = empleado(t.empleado_id), perfil = JSON.parse(e.perfil);
  const cliente = t.cliente_id && uno('SELECT * FROM clientes WHERE id=?', t.cliente_id), proyecto = t.proyecto_id && uno('SELECT * FROM proyectos WHERE id=?', t.proyecto_id);
  const { base, lista } = await prepararCarpeta(t, cliente);
  const r = await ejecutar({
    tareaId: id, carpeta: base, modelo: e.modelo, herramientas: perfil.herramientas || ['leer'], minutos: ajuste('minutos_por_tarea'), esquema: esquemas[t.tipo](),
    sistema: sistema(e, perfil, t.tipo),
    pedido: pedido({
      tarea: t, cliente, proyecto, insumos: lista, equipo: ['plan', 'respuesta'].includes(t.tipo) ? listaEquipo() : '',
      memoria: todos('SELECT texto FROM memoria WHERE empleado_id=? AND (cliente_id IS NULL OR cliente_id=?) ORDER BY id DESC LIMIT 15', e.id, t.cliente_id ?? -1),
      mensajes: t.proyecto_id ? todos('SELECT COALESCE(x.nombre,m.de) de, m.texto FROM mensajes m LEFT JOIN empleados x ON x.id=m.de WHERE m.para=? AND m.proyecto_id=? ORDER BY m.id DESC LIMIT 10', e.id, t.proyecto_id) : [],
      historial: t.tipo === 'respuesta' ? todos('SELECT * FROM (SELECT * FROM mensajes WHERE (de=? AND para=?) OR (de=? AND para=?) ORDER BY id DESC LIMIT 12) ORDER BY id', e.id, t.creado_por, t.creado_por, e.id).map((m) => `${m.de === e.id ? 'Vos' : empleado(m.de)?.nombre || m.de}: ${m.texto}`).join('\n') : '',
    }),
    alActuar: (texto) => evento('accion', texto, { empleado_id: e.id, tarea_id: id }),
  });
  if (r.consumo.tokens || !r.error) insertar('uso', { tarea_id: id, empleado_id: e.id, cliente_id: t.cliente_id, usd_equivalente: r.consumo.usd, tokens: r.consumo.tokens, segundos: r.consumo.segundos, creado: ahora() });
  if (tarea(id).estado !== 'en_curso') return; // la cancelaron mientras trabajaba
  if (r.error) {
    if (r.motivo === 'limite' || r.motivo === 'acceso') {
      actualizar('tareas', id, { estado: 'pendiente' });
      ajustar('motor_pausa_hasta', new Date(Date.now() + (r.motivo === 'limite' ? 30 : 5) * 60000).toISOString());
      ajustar('motor_aviso', r.motivo === 'limite' ? 'El plan de Claude llegó a su límite de uso. El equipo reintenta solo cada 30 minutos.' : `Claude Code no está disponible: ${r.error}`);
      return evento('pausa', ajuste('motor_aviso'), { empleado_id: e.id, tarea_id: id });
    }
    return fallar(id, r.error);
  }
  terminar(id, r.salida);
}

// ---------- Resultados ----------
export function terminar(id, salida) {
  transaccion(() => {
    const t = tarea(id), previa = JSON.parse(t.salida || '{}');
    // En una corrección, si una lista vuelve vacía se conserva la de la ronda anterior.
    if (t.tipo === 'produccion' && t.ronda > 1) for (const k of ['calendario', 'campanas', 'prospectos', 'solicitudes']) if (!salida[k]?.length && previa[k]?.length) salida[k] = previa[k];
    actualizar('tareas', id, { salida: JSON.stringify(salida), fin: ahora() });
    for (const m of salida.memoria || []) insertar('memoria', { empleado_id: t.empleado_id, cliente_id: t.cliente_id, texto: m.slice(0, 500), creado: ahora() });
    ({ plan: repartir, revision: resolverRevision, respuesta: responder, cierre: cerrarProyecto, produccion: controlar })[t.tipo](tarea(id), salida);
  });
  avisar(); setImmediate(girar);
}

function repartir(t, s) {
  const claves = new Map(s.tareas.map((x) => [x.clave, x])), problemas = [], revisores = new Set(todos('SELECT revisor_id FROM departamentos').map((d) => d.revisor_id));
  if (!s.tareas.length) problemas.push('El plan no tiene tareas.');
  if (claves.size !== s.tareas.length) problemas.push('Hay claves repetidas.');
  for (const x of s.tareas) {
    const e = empleado(x.asignado);
    if (!e?.activo || e.rol === 'dueno' || revisores.has(x.asignado) || x.asignado === t.empleado_id) problemas.push(`"${x.titulo}": "${x.asignado}" no puede recibir tareas; usá un id de la lista.`);
    for (const d of x.depende_de) if (!claves.has(d)) problemas.push(`"${x.titulo}" depende de "${d}", que no existe.`);
  }
  const visto = {}, ciclo = (k) => { if (visto[k] === 1) return true; if (visto[k] === 2 || !claves.has(k)) return false; visto[k] = 1; const c = claves.get(k).depende_de.some(ciclo); visto[k] = 2; return c; };
  if ([...claves.keys()].some(ciclo)) problemas.push('Hay dependencias circulares.');
  if (problemas.length) {
    if (t.ronda >= ajuste('max_rondas')) return fallar(t.id, problemas.join(' '));
    return actualizar('tareas', t.id, { estado: 'pendiente', ronda: t.ronda + 1, feedback: problemas.map((p) => `- ${p}`).join('\n') });
  }
  const ids = new Map();
  for (const x of s.tareas) ids.set(x.clave, crearTarea({ proyecto_id: t.proyecto_id, cliente_id: t.cliente_id, titulo: x.titulo, instrucciones: x.instrucciones, empleado_id: x.asignado, para_cliente: +x.para_cliente, creado_por: t.empleado_id }));
  for (const x of s.tareas) for (const d of new Set(x.depende_de)) correr('INSERT INTO dependencias VALUES (?,?)', ids.get(x.clave), ids.get(d));
  for (const x of s.tareas) insertar('mensajes', { de: t.empleado_id, para: x.asignado, texto: `Te asigné “${x.titulo}”.`, tarea_id: ids.get(x.clave), proyecto_id: t.proyecto_id, creado: ahora() });
  actualizar('tareas', t.id, { estado: 'completada' });
  actualizar('proyectos', t.proyecto_id, { estado: 'en_curso', resumen: `${s.objetivo}\n\n${s.resumen}` });
  if (s.faltantes.length) insertar('aprobaciones', { tipo: 'datos', titulo: 'Datos para pedirle al cliente', detalle: s.faltantes.map((f) => `- ${f}`).join('\n'), pedido_por: t.empleado_id, tarea_id: t.id, cliente_id: t.cliente_id, creado: ahora() });
  evento('plan', `Repartió ${s.tareas.length} tareas entre ${new Set(s.tareas.map((x) => x.asignado)).size} integrantes`, { empleado_id: t.empleado_id, tarea_id: t.id });
}

function controlar(t) {
  const d = uno('SELECT d.* FROM departamentos d JOIN empleados e ON e.departamento_id=d.id WHERE e.id=?', t.empleado_id), rev = d?.revisor_id && empleado(d.revisor_id);
  if (!t.revisar || !rev?.activo || rev.id === t.empleado_id) return completar(t, !t.revisar ? '' : 'Sin control de calidad previo.');
  actualizar('tareas', t.id, { estado: 'revision' });
  crearTarea({ proyecto_id: t.proyecto_id, cliente_id: t.cliente_id, tipo: 'revision', titulo: `Control: ${t.titulo}`, empleado_id: rev.id, objetivo_id: t.id, revisar: 0, creado_por: t.empleado_id,
    instrucciones: `${t.titulo}\n${t.instrucciones}\n\nAutor: ${empleado(t.empleado_id).nombre}. Ronda ${t.ronda}.${t.feedback ? `\nCorrecciones que se le habían pedido:\n${t.feedback}` : ''}` });
}

export function resolverRevision(r, s) {
  const t = tarea(r.objetivo_id);
  actualizar('tareas', r.id, { estado: 'completada' });
  if (t.estado !== 'revision') return;
  if (s.aprobado) { evento('aprobado', `Aprobó “${t.titulo}” con ${s.puntaje}/10`, { empleado_id: r.empleado_id, tarea_id: t.id }); return completar(t, `Control de calidad: ${s.puntaje}/10. ${s.veredicto}`); }
  const fb = (s.correcciones.length ? s.correcciones : [s.veredicto]).map((c) => `- ${c}`).join('\n');
  insertar('mensajes', { de: r.empleado_id, para: t.empleado_id, texto: `Correcciones para “${t.titulo}”:\n${fb}`, tarea_id: t.id, proyecto_id: t.proyecto_id, creado: ahora() });
  if (s.bloqueado || t.ronda >= ajuste('max_rondas')) {
    const motivo = s.bloqueado ? 'le falta algo que el autor no puede resolver' : `no pasó el control en ${t.ronda} rondas`;
    evento('error', `“${t.titulo}”: ${motivo}. Decidís vos.`, { empleado_id: r.empleado_id, tarea_id: t.id });
    actualizar('tareas', t.id, { feedback: fb });
    return pedirEntrega(t, `Control de calidad: ${motivo}. Pendiente:\n${fb}`);
  }
  corregir(t, fb);
  evento('correccion', `Pidió ${s.correcciones.length || 1} correcciones en “${t.titulo}”`, { empleado_id: r.empleado_id, tarea_id: t.id });
}
export const corregir = (t, fb) => actualizar('tareas', t.id, { estado: 'pendiente', ronda: t.ronda + 1, feedback: fb });

const pedirEntrega = (t, nota) => insertar('aprobaciones', { tipo: 'entrega', titulo: t.titulo, detalle: `${JSON.parse(t.salida || '{}').resumen || ''}\n\n${nota}`.trim(), ref: JSON.stringify({ tarea: t.id }), pedido_por: t.empleado_id, tarea_id: t.id, cliente_id: t.cliente_id, creado: ahora() });

function completar(t, nota = '') {
  const s = JSON.parse(t.salida || '{}');
  registrarEntregables(t);
  if (t.para_cliente) pedirEntrega(t, nota);
  // Si el dueño pidió rehacer algo, lo propuesto en la versión anterior se reemplaza.
  for (const k of todos("SELECT id FROM campanas WHERE tarea_id=? AND estado IN ('borrador','rechazada','aprobada')", t.id)) if (!uno('SELECT 1 FROM metricas WHERE campana_id=?', k.id)) correr('DELETE FROM campanas WHERE id=?', k.id);
  correr("DELETE FROM calendario WHERE tarea_id=? AND estado<>'publicado'", t.id);
  correr("UPDATE aprobaciones SET estado='reemplazada', resuelto=? WHERE tarea_id=? AND estado='pendiente' AND tipo IN ('publicacion','campana','gasto','contacto','otro')", ahora(), t.id);
  const pide = (tipo, titulo, detalle, ref, monto_ars) => insertar('aprobaciones', { tipo, titulo, detalle, ref: JSON.stringify(ref), monto_ars, pedido_por: t.empleado_id, tarea_id: t.id, cliente_id: t.cliente_id, creado: ahora() });
  if (s.calendario?.length) {
    const ids = s.calendario.map((c) => insertar('calendario', { ...c, cliente_id: t.cliente_id, tarea_id: t.id, creado: ahora() }));
    pide('publicacion', `Calendario de ${ids.length} publicaciones`, s.calendario.map((c) => `${c.fecha} · ${c.red} · ${c.formato}: ${c.titulo}`).join('\n'), { calendario: ids });
  }
  for (const k of s.campanas || []) {
    const id = insertar('campanas', { ...k, cliente_id: t.cliente_id, tarea_id: t.id, creado: ahora() });
    pide('campana', `Campaña: ${k.nombre}`, `${k.plataforma} · ${k.dias} días\nObjetivo: ${k.objetivo}\nPúblico: ${k.publico}`, { campana: id }, k.presupuesto_ars);
  }
  for (const p of s.prospectos || []) {
    if (uno('SELECT 1 FROM clientes WHERE lower(nombre)=lower(?)', p.nombre)) continue;
    const id = insertar('clientes', { nombre: p.nombre, rubro: p.rubro, zona: p.zona, fuente: p.fuente, brief: p.observacion, mensaje: p.mensaje, creado: ahora() });
    pide('contacto', `Contactar a ${p.nombre}`, `${p.observacion}\nFuente: ${p.fuente}\n\nMensaje:\n${p.mensaje}`, { prospecto: id });
  }
  for (const x of s.solicitudes || []) pide(x.tipo, x.titulo, x.detalle, {}, x.tipo === 'gasto' ? x.monto_ars : null);
  for (const m of s.mensajes || []) { const para = empleado(m.para); if (para && para.id !== t.empleado_id) { insertar('mensajes', { de: t.empleado_id, para: para.id, texto: m.texto, tarea_id: t.id, proyecto_id: t.proyecto_id, creado: ahora() }); } }
  actualizar('tareas', t.id, { estado: 'completada', fin: ahora() });
  evento('entrega', `Terminó: ${t.titulo}`, { empleado_id: t.empleado_id, tarea_id: t.id });
  revisarCierre(t.proyecto_id);
}
function registrarEntregables(t) {
  const estan = new Set(archivosEn(join(carpetaDe(t.id), 'entrega')));
  for (const x of todos('SELECT * FROM entregables WHERE tarea_id=?', t.id)) if (!estan.has(x.archivo)) correr('DELETE FROM entregables WHERE id=?', x.id);
  for (const a of estan) correr('INSERT INTO entregables (tarea_id,cliente_id,archivo,estado,creado) VALUES (?,?,?,?,?) ON CONFLICT(tarea_id,archivo) DO UPDATE SET estado=excluded.estado', t.id, t.cliente_id, a, t.para_cliente ? 'por_aprobar' : 'interno', ahora());
}

function revisarCierre(pid) {
  if (!pid || uno('SELECT estado FROM proyectos WHERE id=?', pid).estado !== 'en_curso') return;
  if (uno("SELECT 1 FROM tareas WHERE proyecto_id=? AND (estado NOT IN ('completada','cancelada') OR tipo='cierre')", pid)) return;
  const ts = todos("SELECT t.*, e.nombre quien FROM tareas t JOIN empleados e ON e.id=t.empleado_id WHERE t.proyecto_id=? AND t.tipo='produccion' AND t.estado='completada'", pid);
  if (!ts.length) return;
  const pend = todos("SELECT a.titulo FROM aprobaciones a JOIN tareas t ON t.id=a.tarea_id WHERE t.proyecto_id=? AND a.estado='pendiente'", pid);
  crearTarea({ proyecto_id: pid, cliente_id: ts[0].cliente_id, tipo: 'cierre', titulo: 'Cierre del proyecto', empleado_id: ajuste('director_id'), revisar: 0, creado_por: ajuste('director_id'),
    instrucciones: `Trabajos terminados:\n${ts.map((x) => `- ${x.titulo} (${x.quien}): ${JSON.parse(x.salida || '{}').resumen || ''}`).join('\n')}\n\nEsperando aprobación del dueño:\n${pend.map((p) => `- ${p.titulo}`).join('\n') || '- Nada'}` });
}
function cerrarProyecto(t, s) {
  actualizar('tareas', t.id, { estado: 'completada' }); actualizar('proyectos', t.proyecto_id, { estado: 'terminado' });
  for (const d of todos("SELECT id FROM empleados WHERE rol='dueno'")) insertar('mensajes', { de: t.empleado_id, para: d.id, texto: `${s.resumen}\n\nPróximos pasos:\n${s.proximos_pasos.map((p, i) => `${i + 1}. ${p}`).join('\n')}`, tarea_id: t.id, proyecto_id: t.proyecto_id, creado: ahora() });
  evento('cierre', 'Cerró el proyecto y dejó el resumen en Mensajes', { empleado_id: t.empleado_id, tarea_id: t.id });
}
function responder(t, s) {
  actualizar('tareas', t.id, { estado: 'completada' });
  insertar('mensajes', { de: t.empleado_id, para: t.creado_por, texto: s.respuesta, tarea_id: t.id, creado: ahora() });
  const director = t.empleado_id === ajuste('director_id'), revisores = new Set(todos('SELECT revisor_id FROM departamentos').map((d) => d.revisor_id));
  for (const x of s.tareas) {
    const a = director ? x.asignado : t.empleado_id, e = empleado(a);
    if (!e?.activo || e.rol === 'dueno' || revisores.has(a)) { insertar('mensajes', { de: t.empleado_id, para: t.creado_por, texto: `No pude cargar “${x.titulo}”: ${x.asignado} no puede recibir tareas.`, creado: ahora() }); continue; }
    crearTarea({ cliente_id: t.cliente_id, titulo: x.titulo, instrucciones: x.instrucciones, empleado_id: a, para_cliente: +x.para_cliente, creado_por: t.empleado_id });
  }
}

// ---------- Decisiones humanas ----------
export const disponible = () => ajuste('inversion_inicial_ars') - uno('SELECT COALESCE(SUM(monto_ars),0) v FROM costos WHERE inversion=1').v;

export function resolver(id, aprobar, comentario, quien) {
  transaccion(() => {
    const a = uno('SELECT * FROM aprobaciones WHERE id=?', id);
    if (!a || a.estado !== 'pendiente') throw error('Esa solicitud ya está resuelta');
    const ref = JSON.parse(a.ref), t = ref.tarea && tarea(ref.tarea);
    if (!aprobar && a.tipo === 'entrega' && !comentario?.trim()) throw error('Contá qué hay que corregir');
    if (a.tipo === 'entrega') {
      if (aprobar) {
        if (t.estado === 'revision') { actualizar('tareas', t.id, { para_cliente: 0 }); completar(tarea(t.id)); actualizar('tareas', t.id, { para_cliente: 1 }); }
        correr("UPDATE entregables SET estado='aprobado' WHERE tarea_id=?", t.id);
      } else {
        correr("UPDATE entregables SET estado='en_correccion' WHERE tarea_id=?", t.id);
        corregir(t, `- ${comentario}`);
        if (t.proyecto_id) { correr("UPDATE proyectos SET estado='en_curso' WHERE id=?", t.proyecto_id); correr("DELETE FROM tareas WHERE proyecto_id=? AND tipo='cierre' AND estado='pendiente'", t.proyecto_id); correr("UPDATE tareas SET tipo='cierre_anterior' WHERE proyecto_id=? AND tipo='cierre' AND estado='completada'", t.proyecto_id); }
        insertar('mensajes', { de: quien, para: t.empleado_id, texto: comentario, tarea_id: t.id, proyecto_id: t.proyecto_id, creado: ahora() });
      }
    } else if (a.tipo === 'publicacion') for (const c of ref.calendario) actualizar('calendario', c, { estado: aprobar ? 'aprobado' : 'rechazado' });
    else if (a.tipo === 'campana') actualizar('campanas', ref.campana, { estado: aprobar ? 'aprobada' : 'rechazada' });
    else if (a.tipo === 'contacto' && ref.prospecto) actualizar('clientes', ref.prospecto, { estado: aprobar ? 'por_contactar' : 'descartado' });
    else if (a.tipo === 'gasto' && aprobar) {
      const m = a.monto_ars || 0;
      if (m > disponible()) throw error(`No alcanza: quedan $${Math.round(disponible()).toLocaleString('es-AR')} de la inversión inicial. Para gastar plata que entró por ventas, cargá el costo a mano en Finanzas.`);
      insertar('costos', { fecha: hoy(), concepto: a.titulo, monto_ars: m, cliente_id: a.cliente_id, aprobacion_id: id, creado: ahora() });
    }
    actualizar('aprobaciones', id, { estado: aprobar ? 'aprobada' : 'rechazada', comentario: comentario || null, resuelto_por: quien, resuelto: ahora() });
    evento(aprobar ? 'aprobado' : 'correccion', `${aprobar ? 'Aprobó' : 'Rechazó'}: ${a.titulo}`, { empleado_id: quien, tarea_id: a.tarea_id });
  });
  setImmediate(girar);
}

export function cancelar(id) {
  const t = tarea(id);
  if (!t || ['completada', 'cancelada'].includes(t.estado)) throw error('Esa tarea ya no se puede cancelar');
  transaccion(() => {
    actualizar('tareas', id, { estado: 'cancelada', fin: ahora() });
    correr('DELETE FROM dependencias WHERE depende_id=?', id);
    correr("UPDATE tareas SET estado='cancelada' WHERE objetivo_id=? AND estado IN ('pendiente','en_curso','humano')", id);
    correr("UPDATE aprobaciones SET estado='reemplazada' WHERE tarea_id=? AND estado='pendiente'", id);
    // Sin el control, el trabajo queda para que decida el dueño.
    if (t.tipo === 'revision' && tarea(t.objetivo_id).estado === 'revision') pedirEntrega(tarea(t.objetivo_id), 'Se canceló el control de calidad.');
    revisarCierre(t.proyecto_id);
  });
  for (const x of [id, ...todos("SELECT id FROM tareas WHERE objetivo_id=?", id).map((y) => y.id)]) detener(x);
  evento('correccion', `Se canceló: ${t.titulo}`, { empleado_id: t.empleado_id, tarea_id: id }); setImmediate(girar);
}
export function reintentar(id) { const t = tarea(id); if (t?.estado !== 'error') throw error('Sólo se reintentan tareas con error'); actualizar('tareas', id, { estado: 'pendiente', error: null }); avisar(); setImmediate(girar); }
export function reasignar(id, a) {
  const t = tarea(id), e = empleado(a);
  if (!t || !['pendiente', 'humano', 'error'].includes(t.estado)) throw error('Sólo se reasignan tareas que no están en curso');
  if (!e?.activo) throw error('Ese empleado no está activo');
  actualizar('tareas', id, { empleado_id: a, estado: 'pendiente', error: null });
  evento('tarea', `Recibió “${t.titulo}”`, { empleado_id: a, tarea_id: id }); setImmediate(girar);
}
export { producir, db };
