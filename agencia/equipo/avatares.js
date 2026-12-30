// Genera los retratos del equipo como SVG. Correr con: npm run avatares
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const destino = join(dirname(fileURLToPath(import.meta.url)), 'avatares');
mkdirSync(destino, { recursive: true });

const ROSA = '#FF2E7E', AMARILLO = '#FFD60A', AZUL = '#2A3CFF', TINTA = '#15122E', BLANCO = '#FFFFFF', CELESTE = '#9ED8FF', NARANJA = '#FF7A1A';

const pelos = {
  melena: (c) => [`<path d="M70 118C60 50 180 50 170 118L174 158C160 168 152 150 152 120L88 120C88 150 80 168 66 158Z" fill="${c}"/>`,
    `<path d="M80 104C80 62 160 58 162 106C146 100 130 90 122 76C116 92 98 102 80 104Z" fill="${c}"/>`],
  corto: (c) => ['', `<path d="M78 106C70 48 108 46 128 50C166 50 168 84 162 108C158 96 154 90 150 84C126 90 104 84 92 80C86 88 82 96 78 106Z" fill="${c}"/>`],
  rodete: (c) => [`<circle cx="120" cy="44" r="21" fill="${c}"/>`, `<path d="M79 106C74 52 166 52 161 106C152 82 138 74 120 74C102 74 88 82 79 106Z" fill="${c}"/>`],
  rulos: (c) => [`<g fill="${c}"><circle cx="82" cy="84" r="22"/><circle cx="100" cy="62" r="23"/><circle cx="128" cy="56" r="24"/><circle cx="154" cy="72" r="22"/><circle cx="164" cy="98" r="18"/><circle cx="75" cy="108" r="17"/></g>`,
    `<g fill="${c}"><circle cx="96" cy="76" r="14"/><circle cx="118" cy="70" r="15"/><circle cx="142" cy="76" r="14"/></g>`],
  largo: (c) => [`<path d="M72 110C62 44 178 44 168 110L182 208L146 208L146 120L94 120L94 208L58 208Z" fill="${c}"/>`,
    `<path d="M80 108C78 70 100 60 120 62C140 60 162 70 160 108C154 88 140 78 120 72C100 78 86 88 80 108Z" fill="${c}"/>`],
  gorra: (c) => ['', `<path d="M76 92C76 46 164 46 164 92Z" fill="${c}"/><path d="M112 92L186 92C188 82 172 78 160 80Z" fill="${TINTA}"/>`],
  calvo: () => ['', ''],
  jopo: (c) => ['', `<path d="M80 102C74 78 82 62 96 58C104 36 156 34 168 60C160 62 160 66 162 74C164 84 162 94 160 102C156 90 152 84 148 80C126 82 106 78 94 78C86 84 82 92 80 102Z" fill="${c}"/>`],
  flequillo: (c) => [`<path d="M70 112C62 46 178 46 170 112L172 150C158 158 150 142 150 116L90 116C90 142 82 158 68 150Z" fill="${c}"/>`,
    `<path d="M79 102C76 56 164 56 161 102C148 94 92 94 79 102Z" fill="${c}"/>`],
  trenza: (c) => [`<g fill="${c}"><circle cx="164" cy="130" r="13"/><circle cx="169" cy="150" r="12"/><circle cx="172" cy="169" r="11"/><circle cx="174" cy="186" r="9"/></g>`,
    `<path d="M79 108C72 50 168 50 163 112L164 128C154 118 158 92 142 80C124 92 96 90 88 86C84 92 81 100 79 108Z" fill="${c}"/>`],
};
const extras = {
  anteojos: `<g fill="none" stroke="${TINTA}" stroke-width="4"><circle cx="104" cy="110" r="13"/><circle cx="136" cy="110" r="13"/><path d="M117 109Q120 106 123 109"/></g>`,
  anteojosRosa: `<g fill="${ROSA}" fill-opacity=".25" stroke="${ROSA}" stroke-width="5"><rect x="89" y="98" width="28" height="22" rx="6"/><rect x="123" y="98" width="28" height="22" rx="6"/></g><path d="M117 107H123" stroke="${ROSA}" stroke-width="5"/>`,
  auriculares: `<path d="M76 108C70 42 170 42 164 108" fill="none" stroke="${TINTA}" stroke-width="8"/><rect x="66" y="98" width="17" height="32" rx="8" fill="${ROSA}"/><rect x="157" y="98" width="17" height="32" rx="8" fill="${ROSA}"/>`,
  aros: `<circle cx="80" cy="130" r="7" fill="${AMARILLO}"/><circle cx="160" cy="130" r="7" fill="${AMARILLO}"/>`,
  lapiz: `<path d="M150 88L190 66" stroke="${AMARILLO}" stroke-width="8"/><path d="M188 67L198 61" stroke="${TINTA}" stroke-width="8"/>`,
  corbata: `<path d="M113 190L127 190L124 202L132 240L108 240L116 202Z" fill="${ROSA}"/>`,
};
const barba = (c) => `<path d="M81 112C82 170 158 170 159 112C154 126 146 130 136 129C126 124 114 124 104 129C94 130 86 126 81 112Z" fill="${c}"/>`;

const equipo = {
  vera: { fondo: ROSA, piel: '#E9B48F', sombra: '#D0956F', pelo: ['melena', '#D9DCE6'], ropa: TINTA, extra: ['aros'] },
  ciro: { fondo: AMARILLO, piel: '#D99C74', sombra: '#BB7D57', pelo: ['rulos', '#2A1A16'], ropa: AZUL, barba: '#2A1A16', extra: ['anteojos'] },
  ines: { fondo: AZUL, piel: '#F5CBAE', sombra: '#DDA988', pelo: ['flequillo', '#1C1830'], ropa: AMARILLO, extra: ['lapiz'] },
  teo: { fondo: NARANJA, piel: '#B87750', sombra: '#965A38', pelo: ['jopo', '#17121C'], ropa: BLANCO, extra: ['auriculares'] },
  olivia: { fondo: CELESTE, piel: '#F3C3A0', sombra: '#D79E79', pelo: ['rodete', '#C4431F'], ropa: ROSA, extra: ['anteojos'] },
  juana: { fondo: AMARILLO, piel: '#9A5F3E', sombra: '#7C492D', pelo: ['trenza', '#1A1220'], ropa: ROSA, extra: ['aros'] },
  dante: { fondo: TINTA, piel: '#EDBE9C', sombra: '#CF9A76', pelo: ['corto', '#8C5A2E'], ropa: CELESTE, extra: ['corbata'] },
  mora: { fondo: CELESTE, piel: '#D8A27B', sombra: '#B9825D', pelo: ['largo', '#3B2430'], ropa: AZUL, extra: ['anteojosRosa'] },
  rafa: { fondo: ROSA, piel: '#C98A60', sombra: '#A96C45', pelo: ['calvo', ''], ropa: AMARILLO, barba: '#3A241B', extra: [] },
  clara: { fondo: AZUL, piel: '#EDB994', sombra: '#CF966F', pelo: ['melena', '#E6A327'], ropa: BLANCO, extra: [] },
  simon: { fondo: NARANJA, piel: '#F2C7A8', sombra: '#D5A280', pelo: ['gorra', AZUL], ropa: TINTA, extra: ['anteojos'] },
  greta: { fondo: AMARILLO, piel: '#EFC1A2', sombra: '#D29B79', pelo: ['rodete', '#8E90A3'], ropa: TINTA, extra: ['anteojosRosa', 'aros'] },
};

for (const [id, a] of Object.entries(equipo)) {
  const [atras, adelante] = pelos[a.pelo[0]](a.pelo[1]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="${a.fondo}"/>${atras}` +
    `<path d="M34 240C36 200 66 186 102 180L138 180C174 186 204 200 206 240Z" fill="${a.ropa}"/>` +
    `<path d="M102 140H138V180C132 196 108 196 102 180Z" fill="${a.piel}"/><path d="M102 150C112 164 128 164 138 150V164C126 174 112 172 102 162Z" fill="${a.sombra}"/>` +
    `<circle cx="80" cy="114" r="8" fill="${a.piel}"/><circle cx="160" cy="114" r="8" fill="${a.sombra}"/>` +
    `<path d="M80 104C78 58 162 58 160 104C162 142 144 162 120 162C96 162 78 142 80 104Z" fill="${a.piel}"/>` +
    `<path d="M146 72C158 80 161 92 160 104C162 142 144 162 120 162C148 152 152 112 146 72Z" fill="${a.sombra}"/>` +
    (a.barba ? barba(a.barba) : '') + adelante +
    `<g fill="${TINTA}"><circle cx="104" cy="111" r="4.5"/><circle cx="136" cy="111" r="4.5"/></g>` +
    `<g fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"><path d="M97 98Q104 93 111 97"/><path d="M129 97Q136 93 143 98"/></g>` +
    `<path d="M120 112L117 126L123 126" fill="none" stroke="${a.sombra}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M109 139Q120 148 131 139" fill="none" stroke="${a.barba ? BLANCO : '#8E2B3A'}" stroke-width="4.5" stroke-linecap="round"/>` +
    a.extra.map((e) => extras[e]).join('') + '</svg>';
  writeFileSync(join(destino, `${id}.svg`), svg);
}
console.log(`${Object.keys(equipo).length} avatares en ${destino}`);
