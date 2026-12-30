// Base de datos (SQLite incluido en Node). Un solo archivo en datos/agencia.db
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DATOS = process.env.PROPALADORA_DATOS || join(RAIZ, 'datos');
mkdirSync(DATOS, { recursive: true });

export const db = new DatabaseSync(join(DATOS, 'agencia.db'));
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS departamentos (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, revisor_id TEXT);
CREATE TABLE IF NOT EXISTS empleados (
  id TEXT PRIMARY KEY, tipo TEXT NOT NULL CHECK (tipo IN ('agente','humano')), nombre TEXT NOT NULL, cargo TEXT NOT NULL,
  departamento_id TEXT NOT NULL REFERENCES departamentos(id), jefe_id TEXT, rol TEXT NOT NULL DEFAULT 'agente',
  activo INTEGER NOT NULL DEFAULT 1, usuario TEXT UNIQUE, clave TEXT, modelo TEXT, costo_mensual_ars REAL NOT NULL DEFAULT 0,
  perfil TEXT NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sesiones (id TEXT PRIMARY KEY, empleado_id TEXT NOT NULL REFERENCES empleados(id), vence INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS clientes (
  id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, rubro TEXT, zona TEXT, contacto TEXT, estado TEXT NOT NULL DEFAULT 'prospecto',
  paquete TEXT, abono_ars REAL NOT NULL DEFAULT 0, brief TEXT NOT NULL DEFAULT '', marca TEXT NOT NULL DEFAULT '', fuente TEXT,
  mensaje TEXT, interno INTEGER NOT NULL DEFAULT 0, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS proyectos (
  id INTEGER PRIMARY KEY, cliente_id INTEGER REFERENCES clientes(id), nombre TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'planificando',
  resumen TEXT NOT NULL DEFAULT '', creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS tareas (
  id INTEGER PRIMARY KEY, proyecto_id INTEGER REFERENCES proyectos(id), cliente_id INTEGER REFERENCES clientes(id),
  tipo TEXT NOT NULL, titulo TEXT NOT NULL, instrucciones TEXT NOT NULL, empleado_id TEXT NOT NULL REFERENCES empleados(id),
  estado TEXT NOT NULL DEFAULT 'pendiente', revisar INTEGER NOT NULL DEFAULT 1, para_cliente INTEGER NOT NULL DEFAULT 0,
  objetivo_id INTEGER REFERENCES tareas(id), ronda INTEGER NOT NULL DEFAULT 1, feedback TEXT NOT NULL DEFAULT '', salida TEXT,
  error TEXT, creado_por TEXT, creado TEXT NOT NULL, inicio TEXT, fin TEXT, vence TEXT);
CREATE TABLE IF NOT EXISTS dependencias (tarea_id INTEGER NOT NULL REFERENCES tareas(id), depende_id INTEGER NOT NULL REFERENCES tareas(id), PRIMARY KEY (tarea_id, depende_id));
CREATE TABLE IF NOT EXISTS mensajes (id INTEGER PRIMARY KEY, de TEXT NOT NULL, para TEXT NOT NULL, texto TEXT NOT NULL, tarea_id INTEGER, proyecto_id INTEGER, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS memoria (id INTEGER PRIMARY KEY, empleado_id TEXT NOT NULL, cliente_id INTEGER, texto TEXT NOT NULL, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS entregables (
  id INTEGER PRIMARY KEY, tarea_id INTEGER NOT NULL REFERENCES tareas(id), cliente_id INTEGER, archivo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'interno', creado TEXT NOT NULL, UNIQUE (tarea_id, archivo));
CREATE TABLE IF NOT EXISTS aprobaciones (
  id INTEGER PRIMARY KEY, tipo TEXT NOT NULL, titulo TEXT NOT NULL, detalle TEXT NOT NULL DEFAULT '', monto_ars REAL, ref TEXT NOT NULL DEFAULT '{}',
  pedido_por TEXT, tarea_id INTEGER, cliente_id INTEGER, estado TEXT NOT NULL DEFAULT 'pendiente', comentario TEXT, resuelto_por TEXT, creado TEXT NOT NULL, resuelto TEXT);
CREATE TABLE IF NOT EXISTS campanas (
  id INTEGER PRIMARY KEY, cliente_id INTEGER REFERENCES clientes(id), tarea_id INTEGER, nombre TEXT NOT NULL, plataforma TEXT NOT NULL, objetivo TEXT NOT NULL DEFAULT '',
  publico TEXT NOT NULL DEFAULT '', presupuesto_ars REAL NOT NULL DEFAULT 0, dias INTEGER, estado TEXT NOT NULL DEFAULT 'borrador', creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS metricas (
  campana_id INTEGER NOT NULL REFERENCES campanas(id), fecha TEXT NOT NULL, gasto_ars REAL NOT NULL DEFAULT 0, impresiones REAL NOT NULL DEFAULT 0,
  clics REAL NOT NULL DEFAULT 0, resultados REAL NOT NULL DEFAULT 0, ingresos_ars REAL NOT NULL DEFAULT 0, PRIMARY KEY (campana_id, fecha));
CREATE TABLE IF NOT EXISTS calendario (
  id INTEGER PRIMARY KEY, cliente_id INTEGER, tarea_id INTEGER, fecha TEXT NOT NULL, red TEXT NOT NULL, formato TEXT NOT NULL DEFAULT '', titulo TEXT NOT NULL,
  texto TEXT NOT NULL DEFAULT '', estado TEXT NOT NULL DEFAULT 'propuesto', enlace TEXT, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS costos (
  id INTEGER PRIMARY KEY, fecha TEXT NOT NULL, concepto TEXT NOT NULL, categoria TEXT NOT NULL DEFAULT 'operativo', monto_ars REAL NOT NULL,
  cliente_id INTEGER, inversion INTEGER NOT NULL DEFAULT 1, aprobacion_id INTEGER, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS facturas (
  id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL REFERENCES clientes(id), concepto TEXT NOT NULL, monto_ars REAL NOT NULL, fecha TEXT NOT NULL,
  vence TEXT, numero_arca TEXT, estado TEXT NOT NULL DEFAULT 'emitida', cobrada TEXT, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS uso (id INTEGER PRIMARY KEY, tarea_id INTEGER, empleado_id TEXT, cliente_id INTEGER, usd_equivalente REAL NOT NULL, tokens INTEGER NOT NULL, segundos REAL NOT NULL, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS eventos (id INTEGER PRIMARY KEY, empleado_id TEXT, tarea_id INTEGER, tipo TEXT NOT NULL, texto TEXT NOT NULL, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS rutinas (
  id INTEGER PRIMARY KEY, titulo TEXT NOT NULL, instrucciones TEXT NOT NULL, empleado_id TEXT NOT NULL, cliente_id INTEGER, cada_dias INTEGER NOT NULL,
  proxima TEXT NOT NULL, activa INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS i_tareas ON tareas(estado, proyecto_id);
CREATE INDEX IF NOT EXISTS i_eventos ON eventos(tarea_id);
`);

export const ahora = () => new Date().toISOString();
// Fecha local (no UTC): a las 22 h en Argentina toISOString ya da el día siguiente.
export const hoy = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const cache = new Map();
const pre = (sql) => { let s = cache.get(sql); if (!s) cache.set(sql, (s = db.prepare(sql))); return s; };
export const todos = (sql, ...p) => pre(sql).all(...p).map((f) => ({ ...f }));
export const uno = (sql, ...p) => { const f = pre(sql).get(...p); return f ? { ...f } : undefined; };
export const correr = (sql, ...p) => pre(sql).run(...p);
export function insertar(tabla, fila) {
  const c = Object.keys(fila);
  return Number(correr(`INSERT INTO ${tabla} (${c.join(',')}) VALUES (${c.map(() => '?').join(',')})`, ...c.map((k) => fila[k] ?? null)).lastInsertRowid);
}
export function actualizar(tabla, id, cambios) {
  const c = Object.keys(cambios);
  if (c.length) correr(`UPDATE ${tabla} SET ${c.map((k) => `${k}=?`).join(',')} WHERE id=?`, ...c.map((k) => cambios[k] ?? null), id);
}
let profundidad = 0;
export function transaccion(fn) {
  if (profundidad) return fn();
  db.exec('BEGIN IMMEDIATE'); profundidad++;
  try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } finally { profundidad--; }
}
export const ajuste = (clave) => { const f = uno('SELECT valor FROM ajustes WHERE clave=?', clave); return f ? JSON.parse(f.valor) : undefined; };
export const ajustar = (clave, valor) => correr('INSERT INTO ajustes VALUES (?,?) ON CONFLICT(clave) DO UPDATE SET valor=excluded.valor', clave, JSON.stringify(valor));

const PREDETERMINADOS = {
  director_id: 'vera',
  inversion_inicial_ars: 46000,
  dolar_ars: 1655,
  tareas_simultaneas: 2,
  max_tareas_por_plan: 10,
  max_tareas_por_dia: 60,
  max_rondas: 3,
  max_usd_dia: 25,
  minutos_por_tarea: 20,
  motor_pausado: false,
  motor_pausa_hasta: null,
  motor_aviso: null,
};

export function sembrar() {
  transaccion(() => {
    for (const [k, v] of Object.entries(PREDETERMINADOS)) if (ajuste(k) === undefined) ajustar(k, v);
    const { departamentos, empleados } = JSON.parse(readFileSync(join(RAIZ, 'equipo', 'empleados.json'), 'utf8'));
    for (const d of departamentos) correr('INSERT OR IGNORE INTO departamentos VALUES (?,?,?)', d.id, d.nombre, 'greta');
    for (const e of empleados) {
      const perfil = JSON.stringify({ personalidad: e.personalidad, conocimientos: e.conocimientos, responsabilidades: e.responsabilidades, herramientas: e.herramientas });
      correr(`INSERT INTO empleados (id,tipo,nombre,cargo,departamento_id,jefe_id,modelo,perfil) VALUES (?,?,?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET perfil=excluded.perfil`, e.id, 'agente', e.nombre, e.cargo, e.departamento, e.jefe, e.modelo, perfil);
    }
    if (!uno('SELECT 1 FROM rutinas')) {
      insertar('rutinas', { titulo: 'Prospección semanal', empleado_id: 'rafa', cada_dias: 7, proxima: hoy(), activa: 0,
        instrucciones: 'Buscá 8 comercios o pymes reales de Argentina que encajen con nuestro cliente ideal y tengan una necesidad visible en su comunicación. Cargá cada uno como prospecto con la fuente pública, lo que observaste y un primer mensaje a medida. No repitas prospectos ya cargados.' });
      insertar('rutinas', { titulo: 'Informe semanal de dirección', empleado_id: 'simon', cada_dias: 7, proxima: hoy(), activa: 0,
        instrucciones: 'Con los datos del archivo situacion.json, armá un informe de una página para el dueño: qué se entregó, qué está trabado, cómo vienen ventas y costos, y las tres decisiones de la semana.' });
    }
  });
}
