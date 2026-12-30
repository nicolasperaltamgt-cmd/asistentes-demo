#!/usr/bin/env node
// Taller de producción: convierte HTML en piezas finales.
//   node produccion.js imagen pieza.html 1080x1350 entrega/pieza.png
//   node produccion.js reel reel.html 1080x1920 entrega/reel.mp4        (usa window.DURACION y window.fotograma(t))
//   node produccion.js cuadros reel.html 1080x1920 cuadros.png          (hoja de contacto para revisar el video)
//   node produccion.js pdf documento.html 1920x1080 entrega/documento.pdf
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { join, resolve, relative, dirname, extname, isAbsolute } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const MARCA = join(dirname(fileURLToPath(import.meta.url)), '..', 'marca');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function navegador() {
  const c = [process.env.PROPALADORA_CHROME, '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  const r = c.find((x) => existsSync(x));
  if (!r) throw new Error('No encontré Chrome ni Edge. Instalá uno o definí PROPALADORA_CHROME con la ruta.');
  return r;
}
const dentro = (base, ruta) => { const r = relative(base, resolve(base, ruta)); return !r.startsWith('..') && !isAbsolute(r); };

function servir(base) {
  return new Promise((ok) => {
    const s = createServer((q, r) => {
      const ruta = decodeURIComponent(new URL(q.url, 'http://x').pathname);
      const [raiz, rel] = ruta.startsWith('/_marca/') ? [MARCA, ruta.slice(8)] : [base, ruta.slice(1)];
      const f = resolve(raiz, rel);
      if (!dentro(raiz, rel) || !existsSync(f) || !dentro(realpathSync(raiz), realpathSync(f))) { r.writeHead(404).end(); return; }
      try { r.writeHead(200, { 'content-type': TIPOS[extname(f).toLowerCase()] || 'application/octet-stream' }).end(readFileSync(f)); } catch { r.end(); }
    }).listen(0, '127.0.0.1', () => ok(s));
  });
}

async function abrir(ancho, alto) {
  const perfil = mkdtempSync(join(tmpdir(), 'propaladora-'));
  const p = spawn(navegador(), ['--headless=new', '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${perfil}`,
    // Sin acceso a internet, salvo Google Fonts: una pieza no puede enviar datos afuera.
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE fonts.googleapis.com, EXCLUDE fonts.gstatic.com',
    ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, HTTPS_PROXY: '', HTTP_PROXY: '', https_proxy: '', http_proxy: '' } });
  const url = await new Promise((ok, mal) => {
    let t = ''; const r = setTimeout(() => mal(new Error('El navegador no arrancó')), 20000);
    p.stderr.on('data', (d) => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) { clearTimeout(r); ok(m[0]); } });
    p.on('error', mal);
  });
  const ws = new WebSocket(url); await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
  let n = 0; const esperan = new Map(), errores = []; let cargo = () => {};
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const e = esperan.get(m.id); esperan.delete(m.id); m.error ? e.mal(new Error(m.error.message)) : e.ok(m.result); }
    else if (m.method === 'Page.loadEventFired') cargo();
    else if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  };
  let sesion;
  const cdp = (method, params = {}) => new Promise((ok, mal) => { const id = ++n; esperan.set(id, { ok, mal }); ws.send(JSON.stringify({ id, method, params, sessionId: sesion })); });
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  sesion = (await cdp('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: 1, mobile: false });
  const evaluar = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  return {
    cdp, evaluar, errores,
    async ir(u) { const l = new Promise((r) => { cargo = r; }); await cdp('Page.navigate', { url: u }); await Promise.race([l, espera(15000)]); await Promise.race([evaluar('document.fonts.ready.then(()=>1)'), espera(5000)]); await espera(150); },
    foto: async (formato = 'png') => Buffer.from((await cdp('Page.captureScreenshot', formato === 'jpeg' ? { format: 'jpeg', quality: 93 } : { format: 'png' })).data, 'base64'),
    cerrar: async () => { ws.close(); const fin = new Promise((r) => p.once('close', r)); p.kill('SIGKILL'); await fin; rmSync(perfil, { recursive: true, force: true, maxRetries: 3 }); },
  };
}

export async function producir(modo, html, medida, salida, base = process.cwd()) {
  const m = /^(\d{2,4})x(\d{2,4})$/.exec(medida || '');
  if (!['imagen', 'reel', 'cuadros', 'pdf'].includes(modo) || !m || !html || !salida) throw new Error('Uso: produccion.js imagen|reel|cuadros|pdf archivo.html ANCHOxALTO salida');
  if (!dentro(base, html) || !dentro(base, salida)) throw new Error('Los archivos tienen que estar dentro de la carpeta de la tarea');
  if (!existsSync(resolve(base, html))) throw new Error(`No existe ${html}`);
  const ext = { imagen: '.png', reel: '.mp4', cuadros: '.png', pdf: '.pdf' }[modo];
  if (extname(salida) !== ext) throw new Error(`La salida de "${modo}" tiene que terminar en ${ext}`);
  const [ancho, alto] = [+m[1], +m[2]], destino = resolve(base, salida);
  mkdirSync(dirname(destino), { recursive: true });
  const s = await servir(base); let nav;
  try {
    nav = await abrir(ancho, alto);
    await nav.ir(`http://127.0.0.1:${s.address().port}/${relative(base, resolve(base, html)).split(/[\\/]/).map(encodeURIComponent).join('/')}`);
    let nota = '';
    if (modo === 'imagen') {
      const d = await nav.evaluar('[document.documentElement.scrollWidth,document.documentElement.scrollHeight]');
      if (d[0] > ancho || d[1] > alto) nota = ` · ATENCIÓN: el contenido mide ${d[0]}x${d[1]} y se corta en ${ancho}x${alto}`;
      writeFileSync(destino, await nav.foto());
    } else if (modo === 'pdf') {
      const { data } = await nav.cdp('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, paperWidth: ancho / 96, paperHeight: alto / 96, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
      writeFileSync(destino, Buffer.from(data, 'base64'));
    } else {
      const dur = await nav.evaluar('typeof window.fotograma==="function" ? Number(window.DURACION) : 0');
      if (!(dur > 0 && dur <= 60)) throw new Error('El HTML debe definir window.DURACION (segundos, hasta 60) y window.fotograma(t)');
      if (modo === 'cuadros') {
        const fotos = [];
        for (let i = 0; i < 8; i++) { await nav.evaluar(`(async()=>{await window.fotograma(${(dur * (i + 0.5)) / 8})})()`); fotos.push((await nav.foto('jpeg')).toString('base64')); }
        const w = 400, h = Math.round((w * alto) / ancho);
        await nav.cdp('Emulation.setDeviceMetricsOverride', { width: w * 4, height: h * 2, deviceScaleFactor: 1, mobile: false });
        await nav.evaluar(`document.open();document.write(${JSON.stringify(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,${w}px)">${fotos.map((f) => `<img width=${w} height=${h} src="data:image/jpeg;base64,${f}">`).join('')}`)});document.close();Promise.all([...document.images].map(i=>i.decode())).then(()=>1)`);
        writeFileSync(destino, await nav.foto());
      } else {
        const fps = 30, total = Math.round(dur * fps);
        const ff = spawn(process.env.PROPALADORA_FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-vf', 'scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart', destino], { stdio: ['pipe', 'ignore', 'pipe'] });
        let err = '', roto = false; ff.stderr.on('data', (d) => { err += d; }); ff.stdin.on('error', () => { roto = true; });
        const fin = new Promise((ok, mal) => { ff.on('error', (e) => { roto = true; mal(e.code === 'ENOENT' ? new Error('Falta ffmpeg. Instalalo para exportar videos.') : e); }); ff.on('close', (c) => (c ? mal(new Error(err || `ffmpeg terminó con código ${c}`)) : ok())); });
        fin.catch(() => {});
        for (let i = 0; i < total && !roto; i++) { await nav.evaluar(`(async()=>{await window.fotograma(${i / fps})})()`); const f = await nav.foto('jpeg'); if (!roto && !ff.stdin.write(f)) await Promise.race([new Promise((r) => ff.stdin.once('drain', r)), fin.catch(() => {})]); }
        ff.stdin.end(); await fin;
        nota = ` · ${dur} s a ${fps} fps, sin sonido`;
      }
    }
    if (nav.errores.length) nota += ` · Errores en la página: ${[...new Set(nav.errores)].slice(0, 3).join(' | ')}`;
    return `Listo: ${salida} (${ancho}x${alto})${nota}`;
  } finally { await nav?.cerrar(); s.close(); s.closeAllConnections(); }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const [, , modo, html, medida, salida] = process.argv;
  producir(modo, html, medida, salida).then((t) => { console.log(t); process.exit(0); }, (e) => { console.error(`Error: ${e.message}`); process.exit(1); });
}
