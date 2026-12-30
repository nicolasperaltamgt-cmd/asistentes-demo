import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const datos = mkdtempSync(join(tmpdir(), 'oficina-'));
process.env.PROPALADORA_DATOS = datos;
process.env.PROPALADORA_CLAUDE = join(dirname(fileURLToPath(import.meta.url)), 'claude-falso.js');
const { iniciar } = await import('../servidor/servidor.js');
const { frenar, carpetaDe } = await import('../servidor/motor.js');
const { producir } = await import('../servidor/produccion.js');
let s, url, duenio;
const api = async (cookie, metodo, ruta, cuerpo, extra = {}) => { const r = await fetch(url + ruta, { method: metodo, headers: { cookie: cookie || '', 'x-propaladora': '1', ...extra }, body: cuerpo === undefined ? undefined : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) }); return { estado: r.status, cookie: r.headers.get('set-cookie')?.split(';')[0], d: await r.json().catch(() => null) }; };
const ver = async (c = duenio) => (await api(c, 'GET', '/api/todo')).d;
const hasta = async (cond, ms = 15000) => { const t = Date.now(); for (;;) { const v = await ver(); if (cond(v)) return v; if (Date.now() - t > ms) assert.fail('No llegó al estado esperado: ' + JSON.stringify(v.tareas.map((x) => [x.titulo, x.estado, x.error]))); await new Promise((r) => setTimeout(r, 60)); } };

before(async () => { s = await iniciar(0); url = `http://127.0.0.1:${s.address().port}`; const r = await api('', 'POST', '/api/inicializar', { nombre: 'Dueño', usuario: 'jefe', clave: 'clave-larga' }); duenio = r.cookie; });
after(() => { frenar(); s.close(); s.closeAllConnections(); rmSync(datos, { recursive: true, force: true }); });

test('acceso: sin sesión, sin cabecera propia y con otro host se rechaza', async () => {
  assert.equal((await api('', 'GET', '/api/todo')).estado, 401);
  assert.equal((await api(duenio, 'POST', '/api/motor', { pausado: true }, { 'x-propaladora': '' })).estado, 403);
  assert.equal((await api(duenio, 'POST', '/api/motor', { pausado: true }, { origin: 'https://malo.com' })).estado, 403);
  assert.equal((await api('', 'POST', '/api/inicializar', { nombre: 'x', usuario: 'y', clave: '12345678' })).estado, 409);
  assert.equal((await fetch(url + '/..%2f..%2fpackage.json')).status, 404);
});

test('alta de cliente: la dirección reparte, respeta dependencias, calidad corrige y se cierra', async () => {
  await api(duenio, 'POST', '/api/clientes', { nombre: 'Prueba', brief: 'PLAN_MALO', activar: true, abono_ars: 1000 });
  const v = await hasta((x) => x.proyectos[0]?.estado === 'terminado');
  const inv = v.tareas.find((t) => t.titulo === 'Investigar'), txt = v.tareas.find((t) => t.titulo === 'Textos');
  assert.ok(txt.inicio >= inv.fin, 'espera a su dependencia');
  assert.equal(txt.ronda, 2, 'una ronda de corrección');
  assert.equal(readFileSync(join(carpetaDe(txt.id), 'entrega', 'a.md'), 'utf8'), 'con insumo corregido');
  assert.ok(v.aprobaciones.some((a) => a.tipo === 'entrega' && a.estado === 'pendiente') && v.aprobaciones.some((a) => a.tipo === 'datos'));
  assert.ok(v.mensajes.some((m) => m.para === 'dueno' && m.texto.includes('Todo listo')));
  const a = v.aprobaciones.find((x) => x.tipo === 'entrega');
  assert.equal((await api(duenio, 'POST', `/api/aprobaciones/${a.id}`, { aprobar: false })).estado, 409, 'rechazar pide motivo');
  await api(duenio, 'POST', `/api/aprobaciones/${a.id}`, { aprobar: false, comentario: 'Más corto' });
  const w = await hasta((x) => x.aprobaciones.some((y) => y.tipo === 'entrega' && y.estado === 'pendiente'));
  await api(duenio, 'POST', `/api/aprobaciones/${w.aprobaciones.find((y) => y.tipo === 'entrega' && y.estado === 'pendiente').id}`, { aprobar: true });
  assert.equal((await ver()).entregables.find((e) => e.tarea_id === txt.id).estado, 'aprobado');
});

test('nada externo ocurre sin aprobación y el gasto respeta la inversión inicial', async () => {
  await api(duenio, 'POST', '/api/tareas', { titulo: 'Todo', instrucciones: 'TODO_JUNTO', empleado_id: 'dante' });
  const v = await hasta((x) => x.tareas.find((t) => t.titulo === 'Todo').estado === 'completada');
  const a = (t) => v.aprobaciones.find((x) => x.titulo === t && x.estado === 'pendiente').id;
  assert.equal(v.campanas[0].estado, 'borrador'); assert.equal(v.calendario[0].estado, 'propuesto'); assert.equal(v.costos.length, 0);
  assert.equal((await api(duenio, 'PATCH', `/api/campanas/${v.campanas[0].id}`, { estado: 'activa' })).estado, 409);
  assert.equal((await api(duenio, 'POST', `/api/aprobaciones/${a('Caro')}`, { aprobar: true })).estado, 409);
  assert.equal((await api(duenio, 'POST', `/api/aprobaciones/${a('Dominio')}`, { aprobar: true })).estado, 200);
  await api(duenio, 'POST', `/api/aprobaciones/${a('Contactar a Bazar')}`, { aprobar: true });
  const w = await ver(); assert.equal(w.disponible, 37500); assert.equal(w.clientes.find((c) => c.nombre === 'Bazar').estado, 'por_contactar');
  const k = v.campanas[0].id;
  assert.equal((await api(duenio, 'POST', `/api/campanas/${k}/metricas`, { csv: 'fecha;gasto;clics\n2027-01-01;1.500,50;10' })).estado, 200);
  assert.equal((await ver()).campanas[0].gasto, 1500.5);
});

test('una persona trabaja en el mismo flujo y sólo ve su departamento', async () => {
  const n = await api(duenio, 'POST', '/api/empleados', { nombre: 'Ana', cargo: 'Redactora', departamento_id: 'contenidos', rol: 'miembro', usuario: 'ana', clave: 'otra-clave' });
  const ana = (await api('', 'POST', '/api/entrar', { usuario: 'ana', clave: 'otra-clave' })).cookie;
  await api(duenio, 'POST', '/api/tareas', { titulo: 'De Ana', instrucciones: 'z', empleado_id: n.d.id, para_cliente: true });
  const id = (await hasta((x) => x.tareas.find((t) => t.titulo === 'De Ana').estado === 'humano')).tareas.find((t) => t.titulo === 'De Ana').id;
  const v = await ver(ana);
  assert.ok(v.tareas.every((t) => t.empleado_id !== 'mora') && !v.costos && v.clientes.every((c) => c.abono_ars === undefined));
  assert.equal((await api(ana, 'POST', '/api/costos', { concepto: 'x', monto_ars: 1, fecha: '2027-01-01' })).estado, 403);
  assert.equal((await api(ana, 'POST', '/api/tareas', { titulo: 'x', instrucciones: 'x', empleado_id: 'mora' })).estado, 403);
  await api(ana, 'POST', `/api/tareas/${id}/archivo?nombre=${encodeURIComponent('../../nota.txt')}`, 'hola');
  assert.equal((await api(ana, 'POST', `/api/tareas/${id}/entregar`, { resumen: 'Listo' })).estado, 200);
  const w = await hasta((x) => x.tareas.find((t) => t.id === id).estado === 'completada');
  assert.equal(w.entregables.find((e) => e.tarea_id === id).archivo, 'nota.txt');
  assert.ok(w.tareas.some((t) => t.tipo === 'revision' && t.objetivo_id === id && t.empleado_id === 'greta'));
});

test('un mensaje a un agente genera respuesta y trabajo real', async () => {
  await api(duenio, 'POST', '/api/mensajes', { para: 'mora', texto: 'Mirá esto' });
  await hasta((x) => x.mensajes.some((m) => m.de === 'mora' && m.para === 'dueno' && m.texto === 'Dale') && x.tareas.find((t) => t.titulo === 'Pedido por chat')?.estado === 'completada');
});

test('si falta algo que el autor no puede resolver, decide el dueño sin gastar rondas', async () => {
  await api(duenio, 'POST', '/api/tareas', { titulo: 'Trabada', instrucciones: 'SIN_INSUMO', empleado_id: 'simon' });
  const v = await hasta((x) => x.aprobaciones.some((a) => a.titulo === 'Trabada'));
  assert.equal(v.tareas.find((t) => t.titulo === 'Trabada').ronda, 1);
  await api(duenio, 'POST', `/api/aprobaciones/${v.aprobaciones.find((a) => a.titulo === 'Trabada').id}`, { aprobar: true });
  assert.equal((await ver()).tareas.find((t) => t.titulo === 'Trabada').estado, 'completada');
});

test('si el plan llega al límite de uso, el motor pausa y retoma', async () => {
  writeFileSync(join(datos, 'limite'), '');
  await api(duenio, 'POST', '/api/tareas', { titulo: 'Con límite', instrucciones: 'q', empleado_id: 'mora' });
  const v = await hasta((x) => x.motor.hasta); assert.match(v.motor.aviso, /límite/);
  assert.equal(v.tareas.find((t) => t.titulo === 'Con límite').estado, 'pendiente');
  rmSync(join(datos, 'limite')); await api(duenio, 'POST', '/api/motor', { pausado: false });
  await hasta((x) => x.tareas.find((t) => t.titulo === 'Con límite').estado === 'completada');
});

test('el taller no lee ni escribe fuera de la carpeta de la tarea', async () => {
  const c = mkdtempSync(join(tmpdir(), 'taller-')); writeFileSync(join(c, 'a.html'), '<p>hola');
  await assert.rejects(producir('imagen', '../x.html', '100x100', 'a.png', c), /dentro de la carpeta/);
  await assert.rejects(producir('imagen', 'a.html', '100x100', '../a.png', c), /dentro de la carpeta/);
  assert.match(await producir('imagen', 'a.html', '100x100', 'entrega/a.png', c), /Listo/);
  rmSync(c, { recursive: true });
});
