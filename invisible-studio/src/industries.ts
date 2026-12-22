import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Stage } from './three/stage';
import { Nexus } from './three/nexus';

const metal = () => new THREE.MeshStandardMaterial({ color: 0x8d9096, metalness: 0.95, roughness: 0.34 });
const dark = () => new THREE.MeshStandardMaterial({ color: 0x222327, metalness: 0.7, roughness: 0.45 });
const hot = () => new THREE.MeshStandardMaterial({ color: 0xff6500, metalness: 0.3, roughness: 0.35 });
const M = { metal: metal(), dark: dark(), hot: hot() };
type K = keyof typeof M;
type V = [number, number, number];

class Kit {
  g = new THREE.Group();
  add(geo: THREE.BufferGeometry, k: K, p: V, r: V = [0, 0, 0]) {
    const m = new THREE.Mesh(geo, M[k]);
    m.position.set(...p);
    m.rotation.set(...r);
    m.castShadow = m.receiveShadow = true;
    this.g.add(m);
    return m;
  }
  box(w: number, h: number, d: number, k: K, p: V, r: V = [0, 0, 0], rad = 0.04) {
    return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(rad, w / 2.2, h / 2.2, d / 2.2)), k, p, r);
  }
  cyl(rt: number, rb: number, h: number, k: K, p: V, r: V = [0, 0, 0], seg = 40) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), k, p, r);
  }
  torus(R: number, t: number, k: K, p: V, r: V = [0, 0, 0], arc = Math.PI * 2) {
    return this.add(new THREE.TorusGeometry(R, t, 16, 64, arc), k, p, r);
  }
  /** Barra entre dos puntos. */
  beam(a: V, b: V, r: number, k: K) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    const m = this.cyl(r, r, d.length(), k, [0, 0, 0], [0, 0, 0], 16);
    m.position.copy(A).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  }
}

const H = Math.PI / 2;
function agro() {
  const k = new Kit();
  for (const z of [-0.85, 0.85]) {
    for (const [x, R] of [[-0.75, 0.72], [1.1, 0.42]]) {
      k.torus(R - 0.14, 0.15, 'dark', [x, R, z]);
      k.cyl(R * 0.45, R * 0.45, 0.14, 'hot', [x, R, z], [H, 0, 0]);
      k.cyl(R * 0.14, R * 0.14, 0.26, 'metal', [x, R, z], [H, 0, 0]);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        k.box(0.09, 0.05, 0.32, 'dark', [x + Math.cos(a) * R, R + Math.sin(a) * R, z], [0, 0, a + H]);
      }
    }
    k.torus(0.84, 0.06, 'metal', [-0.75, 0.72, z], [0, 0, 0.2], Math.PI * 0.75);
  }
  k.box(2.4, 0.3, 0.7, 'dark', [0.15, 0.7, 0]);
  k.box(1.15, 0.55, 0.8, 'hot', [0.85, 1.1, 0], [0, 0, 0], 0.14);
  for (let i = 0; i < 7; i++) k.box(0.03, 0.34, 0.83, 'dark', [0.7 + i * 0.1, 1.08, 0]);
  for (const x of [-0.95, 0.05]) for (const z of [-0.5, 0.5]) k.beam([x, 0.85, z], [x * 0.9, 2.15, z * 0.85], 0.035, 'metal');
  k.box(1.15, 0.09, 1.05, 'hot', [-0.42, 2.2, 0]);
  k.box(0.4, 0.14, 0.45, 'dark', [-0.6, 1.2, 0]);
  k.torus(0.17, 0.025, 'dark', [-0.12, 1.45, 0], [0.9, H, 0]);
  k.cyl(0.05, 0.05, 1.0, 'metal', [0.45, 1.75, 0.3]);
  return k.g;
}
function robot() {
  const k = new Kit();
  k.cyl(0.75, 0.85, 0.18, 'dark', [0, 0.09, 0]);
  k.cyl(0.42, 0.5, 0.4, 'hot', [0, 0.38, 0]);
  const j: V[] = [[0, 0.75, 0], [-0.55, 1.9, 0], [0.55, 2.55, 0], [1.2, 1.95, 0]];
  j.forEach((p, i) => { k.cyl(0.24 - i * 0.035, 0.24 - i * 0.035, 0.55 - i * 0.07, 'metal', p, [H, 0, 0]); k.cyl(0.1, 0.1, 0.6 - i * 0.07, 'dark', p, [H, 0, 0]); });
  for (let i = 0; i < 3; i++) k.beam(j[i], j[i + 1], 0.16 - i * 0.035, i === 2 ? 'metal' : 'hot');
  k.cyl(0.14, 0.14, 0.12, 'dark', [1.2, 1.74, 0]);
  for (const z of [-0.11, 0.11]) k.box(0.07, 0.32, 0.05, 'metal', [1.2, 1.52, z]);
  k.box(0.36, 0.36, 0.36, 'metal', [1.2, 0.18, 0]);
  return k.g;
}
function nautic() {
  const k = new Kit();
  const N = 40, M2 = 24, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = -2 + t * 4;
    const beam = 0.82 * (t < 0.55 ? 0.82 + 0.33 * t : Math.cos(((t - 0.55) / 0.45) * H) ** 0.7);
    const keel = 0.35 + Math.max(0, t - 0.7) ** 2 * 6;
    for (let j = 0; j <= M2; j++) {
      const a = Math.PI * (j / M2);
      pos.push(x, 1.15 + t * t * 0.18 - Math.sin(a) ** 0.8 * Math.max(0, 1.15 - keel), Math.cos(a) * beam);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) {
    const a = i * (M2 + 1) + j, b = a + M2 + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const hull = new THREE.BufferGeometry();
  hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  hull.setIndex(idx);
  hull.computeVertexNormals();
  const skin = k.add(hull, 'metal', [0, 0, 0]);
  skin.material = new THREE.MeshStandardMaterial({ color: 0xdedfe2, metalness: 0.5, roughness: 0.22, side: THREE.DoubleSide });
  k.box(2.6, 0.06, 1.25, 'dark', [-0.6, 1.14, 0]);
  k.box(1.4, 0.34, 0.9, 'metal', [-0.45, 1.33, 0], [0, 0, 0], 0.15);
  k.box(1.1, 0.14, 0.93, 'dark', [-0.35, 1.38, 0], [0, 0, 0], 0.06);
  k.box(0.9, 0.06, 0.8, 'hot', [-0.65, 1.56, 0]);
  k.beam([-1.0, 1.55, 0], [-1.35, 2.3, 0], 0.03, 'metal');
  k.box(3.2, 0.07, 1.68, 'hot', [-0.4, 0.84, 0], [0, 0, 0], 0.03).scale.set(1, 1, 0.9);
  for (const z of [-0.4, 0.4]) k.box(0.3, 0.5, 0.22, 'dark', [-2.1, 0.8, z]);
  return k.g;
}
function medical() {
  const k = new Kit();
  k.torus(0.95, 0.34, 'metal', [0, 1.45, 0]);
  k.torus(0.62, 0.035, 'hot', [0, 1.45, 0.3]);
  k.torus(0.62, 0.06, 'dark', [0, 1.45, 0.14]);
  k.box(1.6, 0.42, 0.75, 'metal', [0, 0.21, 0], [0, 0, 0], 0.1);
  k.box(0.6, 0.11, 2.6, 'dark', [0, 1.05, 0.85]);
  k.box(0.52, 0.1, 2.2, 'metal', [0, 1.15, 0.95]);
  k.box(0.45, 1.0, 0.55, 'metal', [0, 0.5, 1.75], [0, 0, 0], 0.08);
  k.box(0.3, 0.2, 0.05, 'dark', [0.82, 1.85, 0.36]);
  return k.g;
}
function modular() {
  const k = new Kit();
  const unit = (ox: number, oy: number, oz: number, glass: boolean) => {
    const w = 1.7, h = 0.95, d = 1.05;
    for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) k.box(0.07, h, 0.07, 'hot', [ox + x, oy + h / 2, oz + z]);
    for (const y of [0, h]) {
      for (const z of [-d / 2, d / 2]) k.box(w + 0.07, 0.07, 0.07, 'hot', [ox, oy + y, oz + z]);
      for (const x of [-w / 2, w / 2]) k.box(0.07, 0.07, d, 'hot', [ox + x, oy + y, oz]);
    }
    k.box(w, 0.05, d, 'dark', [ox, oy + 0.03, oz]);
    k.box(w, h, 0.05, 'metal', [ox, oy + h / 2, oz - d / 2]);
    if (glass) for (let i = 0; i < 4; i++) k.box(0.03, h, 0.03, 'metal', [ox - w / 2 + 0.34 * (i + 1), oy + h / 2, oz + d / 2]);
    else k.box(0.7, h, 0.05, 'metal', [ox - 0.45, oy + h / 2, oz + d / 2]);
  };
  unit(-0.55, 0.05, 0, false);
  unit(0.55, 1.08, 0, true);
  unit(-0.55, 2.11, 0, true);
  return k.g;
}
function gastro() {
  const k = new Kit();
  k.box(1.7, 1.9, 1.15, 'metal', [0, 1.25, 0], [0, 0, 0], 0.08);
  k.box(1.2, 1.55, 0.05, 'dark', [-0.18, 1.25, 0.58]);
  for (let i = 0; i < 6; i++) k.box(1.02, 0.025, 0.04, i % 2 ? 'metal' : 'hot', [-0.18, 0.7 + i * 0.22, 0.61]);
  k.beam([0.36, 0.7, 0.68], [0.36, 1.8, 0.68], 0.028, 'metal');
  k.box(0.28, 0.5, 0.04, 'dark', [0.64, 1.72, 0.58]);
  for (let i = 0; i < 3; i++) k.cyl(0.055, 0.055, 0.06, 'hot', [0.64, 1.3 - i * 0.2, 0.6], [H, 0, 0]);
  for (const x of [-0.7, 0.7]) for (const z of [-0.45, 0.45]) k.cyl(0.06, 0.06, 0.3, 'dark', [x, 0.15, z]);
  k.box(1.4, 0.16, 0.9, 'dark', [0, 2.28, 0]);
  k.cyl(0.18, 0.18, 0.3, 'metal', [0.3, 2.5, -0.1]);
  return k.g;
}
function energy() {
  const k = new Kit();
  k.cyl(0.07, 0.16, 2.7, 'metal', [0, 1.35, 0]);
  k.box(0.6, 0.26, 0.28, 'metal', [-0.08, 2.78, 0], [0, 0, 0], 0.12);
  const rotor = new THREE.Group();
  rotor.position.set(0.3, 2.78, 0);
  rotor.name = 'rotor';
  const blade = new THREE.Shape();
  blade.moveTo(-0.05, 0.1);
  blade.quadraticCurveTo(-0.22, 0.45, -0.035, 1.55);
  blade.quadraticCurveTo(0.09, 0.7, 0.07, 0.1);
  const geo = new THREE.ExtrudeGeometry(blade, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 });
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(geo, M.metal);
    b.rotation.order = 'XYZ';
    const arm = new THREE.Group();
    b.rotation.y = H;
    arm.rotation.x = (i * Math.PI * 2) / 3;
    arm.add(b);
    rotor.add(arm);
  }
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), M.hot);
  rotor.add(hub);
  k.g.add(rotor);
  for (let i = 0; i < 3; i++) {
    k.box(0.9, 0.04, 0.55, 'dark', [-0.9, 0.42, -0.9 + i * 0.9], [0, 0, -0.5]);
    k.box(0.9, 0.012, 0.012, 'hot', [-0.9, 0.45, -0.9 + i * 0.9], [0, 0, -0.5]);
    k.beam([-0.9, 0, -0.9 + i * 0.9], [-0.9, 0.42, -0.9 + i * 0.9], 0.03, 'metal');
  }
  return k.g;
}

export const INDUSTRIES = [
  { name: 'Maquinaria industrial', value: 'El comprador recorre el equipo completo y entiende cada etapa antes de la visita a planta. Tu vendedor lo muestra desde una notebook.' },
  { name: 'Maquinaria agrícola', value: 'Presentá implementos y configuraciones fuera de temporada o lejos del campo, sin camión ni carretón.' },
  { name: 'Robótica', value: 'Alcance, ejes y herramientas se explican mejor girando el brazo que con una ficha técnica.' },
  { name: 'Náutica', value: 'El cliente elige terminaciones y ve la distribución de cubierta antes de que el casco salga del astillero.' },
  { name: 'Equipamiento médico', value: 'Mostrá componentes y modo de uso a quienes deciden la compra, sin ocupar una sala ni trasladar equipos sensibles.' },
  { name: 'Construcción modular', value: 'Las combinaciones de módulos se visualizan antes de fabricar, con la misma referencia para cliente y taller.' },
  { name: 'Equipamiento gastronómico', value: 'Capacidad, accesos y limpieza a la vista para distribuidores y cadenas que compran a distancia.' },
  { name: 'Energía', value: 'Instalaciones de gran escala, presentadas en una reunión: conjunto, partes y relación entre ellas.' },
];

export function initIndustries() {
  const host = document.getElementById('ind-stage')!;
  const stage = new Stage(host);
  const nexus = () => { const n = new Nexus(); n.group.position.set(0, 0, 0); const g = new THREE.Group(); g.add(n.group); return g; };
  const builders = [nexus, agro, robot, nautic, medical, modular, gastro, energy];
  const cache: THREE.Group[] = [];
  let current: THREE.Group | null = null;
  let grow = 0;

  const list = document.getElementById('ind-list')!;
  const text = document.getElementById('ind-text')!;
  const show = (i: number) => {
    if (current) stage.scene.remove(current);
    current = cache[i] ??= (() => {
      const model = builders[i]();
      const box = new THREE.Box3().setFromObject(model);
      const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
      const wrap = new THREE.Group();
      const scale = 3 / Math.max(s.x, s.y, s.z);
      model.scale.multiplyScalar(scale);
      model.position.set(-c.x * scale, -box.min.y * scale, -c.z * scale);
      wrap.add(model);
      return wrap;
    })();
    current.rotation.y = -0.7;
    stage.scene.add(current);
    grow = 0;
    text.textContent = INDUSTRIES[i].value;
    list.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-selected', String(n === i)));
  };
  INDUSTRIES.forEach((ind, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.role = 'tab';
    b.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span>${ind.name}`;
    b.addEventListener('click', () => show(i));
    list.appendChild(b);
  });
  show(0);

  stage.onFrame = (dt) => {
    if (!current) return;
    grow = Math.min(1, grow + dt * 1.6);
    const e = 1 - (1 - grow) ** 3;
    current.scale.setScalar(0.85 + e * 0.15);
    current.rotation.y += dt * (0.22 + (1 - e) * 2);
    current.getObjectByName('rotor')?.rotateX(dt * 1.1);
    const d = 8.2 * stage.fit();
    stage.camera.position.set(0, 1.4 + d * 0.2, d);
    stage.camera.lookAt(0, 1.35, 0);
  };
}
