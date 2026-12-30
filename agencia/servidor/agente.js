// Ejecuta a un empleado virtual: una corrida real de Claude Code, encerrada en la carpeta de su tarea.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ } from './base.js';

const PRODUCCION = join(RAIZ, 'servidor', 'produccion.js');

export function permisosDe(herramientas) {
  const disponibles = new Set(['Read', 'Glob', 'Grep']), permitidas = [];
  if (herramientas.includes('escribir')) for (const h of ['Write', 'Edit']) disponibles.add(h);
  if (herramientas.includes('buscar')) for (const h of ['WebSearch', 'WebFetch']) { disponibles.add(h); permitidas.push(h); }
  if (herramientas.includes('producir')) { disponibles.add('Bash'); permitidas.push(`Bash(node "${PRODUCCION}" *)`, `Bash(node ${PRODUCCION} *)`); }
  return { disponibles: [...disponibles], permitidas };
}

const describir = (u) => {
  const i = u.input || {}, corto = (t) => String(t || '').split(/[\\/]/).slice(-2).join('/');
  switch (u.name) {
    case 'WebSearch': return `Busca en la web: ${i.query}`;
    case 'WebFetch': return `Lee ${i.url}`;
    case 'Write': return `Escribe ${corto(i.file_path)}`;
    case 'Edit': return `Corrige ${corto(i.file_path)}`;
    case 'Read': return `Revisa ${corto(i.file_path)}`;
    case 'Bash': return /produccion\.js"? (\w+)/.test(i.command || '') ? `Exporta ${RegExp.$1 === 'reel' ? 'un video' : RegExp.$1 === 'cuadros' ? 'cuadros del video' : 'una imagen'}` : 'Ejecuta un comando';
    default: return null;
  }
};

const vivos = new Map();
export const detener = (tareaId) => vivos.get(tareaId)?.kill('SIGTERM');
export const detenerTodos = () => { for (const p of vivos.values()) p.kill('SIGTERM'); };

export function ejecutar({ tareaId, carpeta, sistema, pedido, esquema, herramientas, modelo, minutos, alActuar }) {
  const { disponibles, permitidas } = permisosDe(herramientas);
  const args = ['-p', '--output-format', 'stream-json', '--verbose', '--json-schema', JSON.stringify(esquema), '--system-prompt', sistema,
    '--tools', disponibles.join(','), '--permission-mode', 'acceptEdits', '--permission-prompts', 'none', '--strict-mcp-config', '--setting-sources', '',
    '--no-session-persistence', '--disable-slash-commands', '--model', modelo || 'sonnet'];
  if (permitidas.length) args.push('--allowedTools', ...permitidas);
  return new Promise((ok) => {
    const t0 = Date.now();
    let resto = '', stderr = '', final = null, vencio = false;
    const p = spawn(process.env.PROPALADORA_CLAUDE || 'claude', args, { cwd: carpeta, stdio: ['pipe', 'pipe', 'pipe'] });
    vivos.set(tareaId, p);
    const reloj = setTimeout(() => { vencio = true; p.kill('SIGTERM'); setTimeout(() => p.kill('SIGKILL'), 5000).unref(); }, minutos * 60000);
    const linea = (l) => {
      let m; try { m = JSON.parse(l); } catch { return; }
      if (m.type === 'assistant') for (const b of m.message?.content || []) if (b.type === 'tool_use') { const d = describir(b); if (d) alActuar(d); }
      if (m.type === 'result') final = m;
    };
    p.stdout.setEncoding('utf8');
    p.stdout.on('data', (d) => { resto += d; const l = resto.split('\n'); resto = l.pop(); l.forEach(linea); });
    p.stderr.on('data', (d) => { stderr = (stderr + d).slice(-2000); });
    p.stdin.on('error', () => {});
    const terminar = (error) => {
      clearTimeout(reloj); vivos.delete(tareaId);
      if (resto) linea(resto);
      const u = final?.usage || {};
      const consumo = { usd: final?.total_cost_usd || 0, segundos: (Date.now() - t0) / 1000,
        tokens: (u.input_tokens || 0) + (u.output_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0) };
      if (final && !final.is_error && final.structured_output) return ok({ salida: final.structured_output, consumo });
      const texto = error || (vencio ? `Superó los ${minutos} minutos` : final?.result || final?.errors?.join('; ') || stderr.trim() || 'La corrida terminó sin resultado');
      const estado = final?.api_error_status;
      const motivo = vencio ? 'tiempo' : estado === 429 || /(usage|session|weekly|rate) limit|hit your limit/i.test(texto) ? 'limite'
        : estado === 401 || /not logged in|\/login|invalid api key|ENOENT/i.test(texto) ? 'acceso' : 'otro';
      ok({ error: texto.slice(0, 1500), motivo, consumo });
    };
    p.on('error', (e) => terminar(e.code === 'ENOENT' ? 'ENOENT: no se encontró el comando claude. Instalá Claude Code e iniciá sesión.' : e.message));
    p.on('close', () => terminar());
    p.stdin.end(pedido);
  });
}
