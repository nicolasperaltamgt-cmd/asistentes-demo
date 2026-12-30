// Arma la web y la presentación con los precios de paquetes.json. Correr con: npm run construir
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { producir } from '../servidor/produccion.js';

const R = join(dirname(fileURLToPath(import.meta.url)), '..'), P = JSON.parse(readFileSync(join(R, 'comercial', 'paquetes.json'), 'utf8'));
const $ = (n) => '$' + n.toLocaleString('es-AR'), li = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
mkdirSync(join(R, 'web', 'assets'), { recursive: true });
copyFileSync(join(R, 'marca', 'fuentes', 'archivo.woff2'), join(R, 'web', 'assets', 'archivo.woff2'));
for (const f of ['isotipo.svg', 'logo.svg', 'logo-claro.svg']) copyFileSync(join(R, 'marca', f), join(R, 'web', 'assets', f));

const precios = `<div class="lista">${P.abonos.map((a) => `<article${a.destacado ? ' class="des"' : ''}><h3>${a.nombre}</h3><p>${a.bajada}</p><p class="precio">${$(a.precio)}<small>${a.periodo}</small></p>${li(a.incluye)}<a class="b" href="#contacto" data-paquete="${a.nombre}">Quiero ${a.nombre}</a></article>`).join('')}</div>
<div class="extra"><div><h3>${P.entrada.nombre}</h3><p>${P.entrada.bajada}</p><p class="precio">${$(P.entrada.precio)}<small>${P.entrada.periodo} · ${P.entrada.incluye.at(-1).toLowerCase()}</small></p><a class="b v" style="justify-self:start" href="#contacto" data-paquete="${P.entrada.nombre}">Empezar por acá</a></div><div><h3>Trabajos puntuales</h3><table>${P.puntuales.map((x) => `<tr><td><b>${x.nombre}</b><br>${x.detalle}</td><td>${$(x.precio)}</td></tr>`).join('')}</table></div></div>`;
const piezas = existsSync(join(R, 'web', 'assets', 'trabajos')) ? readdirSync(join(R, 'web', 'assets', 'trabajos')).sort() : [];
const alt = existsSync(join(R, 'web', 'assets', 'trabajos', 'textos.json')) ? JSON.parse(readFileSync(join(R, 'web', 'assets', 'trabajos', 'textos.json'), 'utf8')) : {};
const imagenes = piezas.filter((f) => /\.(png|jpg|webp)$/.test(f)), video = piezas.find((f) => f.endsWith('.mp4'));
const trabajos = imagenes.length ? `<section class="banda trabajos" id="trabajos"><div class="in"><h2>Nuestro primer cliente somos nosotros</h2><p class="sub">Todavía no tenemos trabajos de clientes para mostrar, así que no inventamos ninguno. Estas piezas son de nuestra campaña de lanzamiento.</p><div class="muro">${video ? `<video class="alto" src="assets/trabajos/${video}" controls muted playsinline preload="metadata" aria-label="Reel de lanzamiento"></video>` : ''}${imagenes.map((f) => `<img loading="lazy" src="assets/trabajos/${f}" alt="${alt[f] || 'Pieza de la campaña de lanzamiento de Propaladora'}" width="1080" height="1350">`).join('')}</div></div></section>` : '';
const opciones = [P.entrada, ...P.abonos, ...P.puntuales].map((x) => `<option>${x.nombre}</option>`).join('') + '<option>No sé, orientame</option>';
let web = readFileSync(join(R, 'web', 'plantilla.html'), 'utf8');
for (const [k, v] of Object.entries({ TRABAJOS: trabajos, ACLARACION: P.aclaracion, PRECIOS: precios, OPCIONES: opciones })) web = web.replace(`<!--${k}-->`, () => v);
if (!trabajos) web = web.replace('<a href="#trabajos">Trabajos</a>', '');
writeFileSync(join(R, 'web', 'index.html'), web);

const D = join(R, 'comercial');
let pres = readFileSync(join(D, 'presentacion.plantilla.html'), 'utf8');
const muro = imagenes.length ? `<section class="azul"><h2 style="font-size:120px">Nuestro primer cliente somos nosotros</h2><div class="fila">${imagenes.slice(0, 5).map((f) => `<img src="../web/assets/trabajos/${f}">`).join('')}</div><p class="nota">Piezas de la campaña de lanzamiento de Propaladora. Todavía no tenemos trabajos de clientes para mostrar.</p></section>` : '';
pres = pres.replace('<!--TRABAJOS-->', () => muro).replace('<!--ABONOS-->', () => P.abonos.map((a) => `<div class="${a.destacado ? 'des' : ''}"><h3>${a.nombre}</h3><b>${$(a.precio)}</b><small>${a.periodo}</small>${li(a.incluye)}</div>`).join('')).replace('<!--PUNTUALES-->', () => P.puntuales.map((x) => `<tr><td><b>${x.nombre}</b><br>${x.detalle}<td>${$(x.precio)}</tr>`).join('')).replaceAll('{{ENTRADA}}', $(P.entrada.precio)).replace('{{ACLARACION}}', P.aclaracion);
writeFileSync(join(D, 'presentacion.html'), pres);
console.log(await producir('pdf', 'comercial/presentacion.html', '1920x1080', 'comercial/presentacion.pdf', R));
process.exit(0);
