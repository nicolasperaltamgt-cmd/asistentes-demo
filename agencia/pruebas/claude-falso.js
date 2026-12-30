#!/usr/bin/env node
// Reemplaza a Claude Code en las pruebas: mismas entradas y salidas, sin gastar uso.
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
let p = ''; process.stdin.on('data', (d) => { p += d; }).on('end', () => {
  const listo = (structured_output) => console.log(JSON.stringify({ type: 'result', is_error: false, structured_output, total_cost_usd: 0.01, usage: { input_tokens: 10, output_tokens: 5 } }));
  if (existsSync(join(process.env.PROPALADORA_DATOS, 'limite'))) { console.log(JSON.stringify({ type: 'result', is_error: true, api_error_status: 429, result: "You've hit your limit", usage: {} })); return; }
  console.log(JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Write', input: { file_path: '/x/entrega/a.md' } }] } }));
  if (p.includes('Armá el plan y repartilo')) return listo({ objetivo: 'Vender', resumen: 'Plan', faltantes: ['Horarios'], memoria: [], tareas: [
    { clave: 'a', titulo: 'Investigar', instrucciones: 'x', asignado: p.includes('PLAN_MALO') && !p.includes('Correcciones pedidas') ? 'nadie' : 'mora', depende_de: [], para_cliente: false },
    { clave: 'b', titulo: 'Textos', instrucciones: 'CON_ERROR', asignado: 'olivia', depende_de: ['a'], para_cliente: true }] });
  if (p.includes('control de calidad\n') && p.includes('SIN_INSUMO')) return listo({ aprobado: false, puntaje: 5, veredicto: 'Falta un archivo', correcciones: ['Cargar el archivo'], bloqueado: true });
  if (p.includes('control de calidad\n')) { const mal = p.includes('CON_ERROR') && p.includes('Ronda 1'); return listo({ aprobado: !mal, puntaje: mal ? 4 : 9, veredicto: 'ok', correcciones: mal ? ['Arreglar título'] : [], bloqueado: false }); }
  if (p.includes('Mensaje que tenés que responder')) return listo({ respuesta: 'Dale', memoria: [], tareas: [{ titulo: 'Pedido por chat', instrucciones: 'y', asignado: 'mora', para_cliente: false }] });
  if (p.includes('cierre del proyecto')) return listo({ resumen: 'Todo listo', proximos_pasos: ['Llamar'], memoria: [] });
  writeFileSync('entrega/a.md', `${p.includes('Investigar” (') ? 'con insumo' : 'sin insumo'} ${p.includes('Arreglar título') ? 'corregido' : ''}`);
  listo({ resumen: 'Hecho', memoria: ['Aprendí algo'], ...(p.includes('TODO_JUNTO') ? {
    campanas: [{ nombre: 'K', plataforma: 'Meta', objetivo: 'o', publico: 'p', presupuesto_ars: 1000, dias: 7 }],
    calendario: [{ fecha: '2027-01-05', red: 'Instagram', formato: 'post', titulo: 't', texto: 'x' }],
    prospectos: [{ nombre: 'Bazar', rubro: 'r', zona: 'z', fuente: 'https://x', observacion: 'o', mensaje: 'm' }],
    solicitudes: [{ tipo: 'gasto', titulo: 'Caro', detalle: '', monto_ars: 50000 }, { tipo: 'gasto', titulo: 'Dominio', detalle: '', monto_ars: 8500 }] } : {}) });
});
