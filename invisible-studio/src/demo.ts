import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import { Nexus, PARTS, type PartId } from './three/nexus';
import { FINISHES, type FinishId } from './three/materials';
import { Stage, isSmall } from './three/stage';

const ACCENTS = [['#ff6500', 'Naranja eléctrico'], ['#1f6feb', 'Azul'], ['#12a36b', 'Verde'], ['#d3202b', 'Rojo'], ['#f2c200', 'Amarillo'], ['#8b8f98', 'Gris']];

const TOUR: { p: [number, number, number]; t: [number, number, number]; part: PartId | null; explode: number; run: boolean; title: string; text: string }[] = [
  { p: [4.8, 2.6, 6.2], t: [0.2, 1.6, 0], part: null, explode: 0, run: false, title: 'NEXUS X1', text: 'Envasadora vertical. Modelo conceptual demostrativo.' },
  { p: [1.6, 3.9, 3.4], t: [-0.3, 2.85, 0.2], part: 'hopper', explode: 0, run: true, title: 'Alimentación', text: 'El producto ingresa por la tolva superior.' },
  { p: [1.3, 2.6, 2.6], t: [-0.35, 2.25, 0.2], part: 'doser', explode: 0, run: true, title: 'Dosificación', text: 'El tornillo sinfín entrega la porción de cada envase.' },
  { p: [1.7, 1.5, 2.8], t: [-0.3, 1.35, 0.2], part: 'sealer', explode: 0, run: true, title: 'Sellado', text: 'Las mordazas cierran y separan cada bolsa.' },
  { p: [4.2, 2.0, 3.4], t: [0.9, 0.9, 0.2], part: 'conveyor', explode: 0, run: true, title: 'Salida', text: 'La cinta retira el producto terminado.' },
  { p: [-6, 4.1, 8.6], t: [0.1, 1.9, 0], part: null, explode: 1, run: false, title: 'Cada componente, visible', text: 'Explicá el equipo sin desarmarlo ni trasladarlo.' },
];

export function initDemo() {
  const root = document.getElementById('demo-app')!;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const host = $('.viewport');
  const stage = new Stage(host);
  const machine = new Nexus();
  stage.scene.add(machine.group);
  const canvas = stage.renderer.domElement;
  canvas.setAttribute('aria-label', 'Modelo 3D interactivo de la envasadora NEXUS X1');

  const HOME = { p: new THREE.Vector3(4.6, 2.7, 6.0), t: new THREE.Vector3(0.2, 1.55, 0) };
  const controls = new OrbitControls(stage.camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minDistance = 2;
  controls.maxDistance = 22;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.target.copy(HOME.t);
  const placeHome = () => {
    stage.camera.position.copy(HOME.p).sub(HOME.t).multiplyScalar(stage.fit()).add(HOME.t);
    controls.target.copy(HOME.t);
  };
  placeHome();

  /* Interacción: no secuestrar el scroll hasta que el visitante decida explorar. */
  const coarse = matchMedia('(pointer: coarse)').matches;
  const gate = $('.gate');
  const engage = (on: boolean) => {
    controls.enableZoom = on;
    controls.enabled = on || !coarse;
    canvas.style.touchAction = on || !coarse ? 'none' : 'pan-y';
    root.classList.toggle('engaged', on);
  };
  engage(false);
  gate.addEventListener('click', () => engage(true));
  $('[data-act=release]').addEventListener('click', () => engage(false));
  canvas.addEventListener('pointerdown', () => { if (!coarse) engage(true); });
  root.addEventListener('pointerleave', () => { if (!coarse && !isFull()) engage(false); });

  const state = { explode: false, run: false, belt: true, spin: false, tour: false };
  let selected: PartId | null = null;

  const moveCamera = (p: THREE.Vector3, t: THREE.Vector3, duration = 1.4) => {
    gsap.killTweensOf([stage.camera.position, controls.target]);
    gsap.to(stage.camera.position, { x: p.x, y: p.y, z: p.z, duration, ease: 'power3.inOut' });
    gsap.to(controls.target, { x: t.x, y: t.y, z: t.z, duration, ease: 'power3.inOut' });
  };
  const explodeProxy = { v: 0 };
  const setExplode = (v: number) => gsap.to(explodeProxy, { v, duration: 1.6, ease: 'power3.inOut', overwrite: true, onUpdate: () => machine.setExplode(explodeProxy.v) });

  const press = (act: string, on: boolean) => $(`[data-act=${act}]`).setAttribute('aria-pressed', String(on));
  const sync = () => { press('explode', state.explode); press('run', state.run); press('belt', state.belt); press('spin', state.spin); };

  /* Lista de componentes y marcadores */
  const list = $('.parts ol'), markers = $('.markers'), info = $('.info');
  const dots = new Map<PartId, HTMLButtonElement>();
  PARTS.forEach((part, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-part="${part.id}"><span>${String(i + 1).padStart(2, '0')}</span>${part.name}</button>`;
    list.appendChild(li);
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'marker';
    dot.textContent = String(i + 1);
    dot.setAttribute('aria-label', part.name);
    dot.addEventListener('click', () => select(part.id));
    markers.appendChild(dot);
    dots.set(part.id, dot);
  });
  list.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b) select(b.dataset.part as PartId);
  });

  function select(id: PartId | null, move = true) {
    selected = id;
    machine.highlight(id);
    list.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.part === id));
    dots.forEach((d, k) => d.classList.toggle('on', k === id));
    info.hidden = !id;
    if (!id) return;
    const part = PARTS.find((p) => p.id === id)!;
    info.querySelector('small')!.textContent = part.role;
    info.querySelector('h3')!.textContent = part.name;
    info.querySelector('p')!.textContent = part.detail;
    if (!move) return;
    state.spin = false;
    sync();
    const t = machine.anchor(id);
    const dir = stage.camera.position.clone().sub(controls.target).normalize();
    if (id === 'film') dir.set(0.8, 0.35, -0.5).normalize();
    else dir.set(dir.x * 0.6 + 0.25, 0.3, Math.abs(dir.z) * 0.5 + 0.6).normalize();
    moveCamera(t.clone().addScaledVector(dir, 3.6 * Math.min(stage.fit(), 1.7)), t);
  }
  info.querySelector('button')!.addEventListener('click', () => { select(null); moveCamera(HOME.p.clone().sub(HOME.t).multiplyScalar(stage.fit()).add(HOME.t), HOME.t); });

  /* Selección directa sobre el modelo */
  const ray = new THREE.Raycaster(), down = new THREE.Vector2();
  canvas.addEventListener('pointerdown', (e) => down.set(e.clientX, e.clientY));
  canvas.addEventListener('pointerup', (e) => {
    if (state.tour || down.distanceTo(new THREE.Vector2(e.clientX, e.clientY)) > 6) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), stage.camera);
    const hit = ray.intersectObject(machine.group, true).find((h) => {
      const m = (h.object as THREE.Mesh).material as THREE.Material;
      return !(m.transparent && m.opacity < 0.5);
    });
    let o: THREE.Object3D | null = hit?.object ?? null;
    while (o && !o.userData.part) o = o.parent;
    if (o) select(o.userData.part);
  });

  const zoom = (factor: number) => {
    const off = stage.camera.position.clone().sub(controls.target);
    off.setLength(THREE.MathUtils.clamp(off.length() * factor, controls.minDistance, controls.maxDistance));
    moveCamera(controls.target.clone().add(off), controls.target.clone(), 0.45);
  };

  /* Pantalla completa con respaldo para navegadores que no la permiten (iPhone) */
  const isFull = () => !!document.fullscreenElement || root.classList.contains('pseudo-full');
  const setFull = async (on: boolean) => {
    if (on) {
      try {
        if (!root.requestFullscreen) throw new Error('no disponible');
        await root.requestFullscreen();
      } catch {
        root.classList.add('pseudo-full');
        document.documentElement.classList.add('locked');
      }
      engage(true);
    } else {
      if (document.fullscreenElement) await document.exitFullscreen();
      root.classList.remove('pseudo-full');
      document.documentElement.classList.remove('locked');
      engage(false);
    }
    press('full', on);
  };
  document.addEventListener('fullscreenchange', () => {
    press('full', isFull());
    if (!isFull() && state.tour) stopTour();
  });

  /* Modo presentación */
  const caption = $('.caption');
  let timer = 0, step = 0;
  const showStep = () => {
    const s = TOUR[step % TOUR.length];
    const t = new THREE.Vector3(...s.t);
    const k = s.part ? Math.min(stage.fit(), 1.6) : stage.fit();
    moveCamera(new THREE.Vector3(...s.p).sub(t).multiplyScalar(k).add(t), t, 2.4);
    select(s.part, false);
    info.hidden = true;
    setExplode(s.explode);
    state.run = s.run;
    state.explode = s.explode > 0;
    sync();
    caption.classList.remove('on');
    void caption.offsetWidth;
    caption.querySelector('h3')!.textContent = s.title;
    caption.querySelector('p')!.textContent = s.text;
    caption.querySelector('small')!.textContent = `${(step % TOUR.length) + 1} / ${TOUR.length} · ${machine.state.brand}`;
    caption.classList.add('on');
    step++;
    timer = window.setTimeout(showStep, 6500);
  };
  const startTour = async () => {
    state.tour = true;
    state.spin = false;
    step = 0;
    root.classList.add('touring');
    await setFull(true);
    controls.enabled = false;
    showStep();
  };
  function stopTour() {
    if (!state.tour) return;
    state.tour = false;
    clearTimeout(timer);
    root.classList.remove('touring');
    select(null);
    reset();
    if (isFull()) void setFull(false); else engage(false);
  }
  const reset = () => {
    select(null);
    Object.assign(state, { explode: false, run: false, belt: true, spin: false });
    setExplode(0);
    sync();
    moveCamera(HOME.p.clone().sub(HOME.t).multiplyScalar(stage.fit()).add(HOME.t), HOME.t);
  };

  const actions: Record<string, () => void> = {
    explode: () => { state.explode = !state.explode; setExplode(state.explode ? 1 : 0); sync(); if (state.explode) { select(null); const t = new THREE.Vector3(0.1, 1.9, 0); moveCamera(new THREE.Vector3(6.4, 4.1, 8.8).sub(t).multiplyScalar(stage.fit()).add(t), t); } },
    run: () => { state.run = !state.run; sync(); $('.flow').hidden = !state.run; },
    belt: () => { state.belt = !state.belt; sync(); },
    spin: () => { state.spin = !state.spin; sync(); },
    'zoom-in': () => zoom(0.75),
    'zoom-out': () => zoom(1.33),
    reset: () => { reset(); $('.flow').hidden = true; },
    brand: () => { const p = $('.custom'); p.hidden = !p.hidden; press('brand', !p.hidden); },
    tour: () => void startTour(),
    full: () => void setFull(!isFull()),
    'tour-exit': stopTour,
  };
  root.querySelectorAll<HTMLButtonElement>('[data-act]').forEach((b) => b.addEventListener('click', () => actions[b.dataset.act!]?.()));
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (state.tour) stopTour();
    else if (root.classList.contains('pseudo-full')) void setFull(false);
  });

  /* Personalización */
  const finishes = $('.finishes'), accents = $('.accents');
  (Object.keys(FINISHES) as FinishId[]).forEach((id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<i style="background:#${FINISHES[id].color.toString(16).padStart(6, '0')}"></i>${FINISHES[id].label}`;
    b.setAttribute('aria-pressed', String(id === 'inox'));
    b.addEventListener('click', () => {
      machine.setFinish(id);
      finishes.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    finishes.appendChild(b);
  });
  ACCENTS.forEach(([hex, name], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.background = hex;
    b.setAttribute('aria-label', name);
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', () => {
      machine.setAccent(hex);
      accents.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    accents.appendChild(b);
  });
  $<HTMLInputElement>('#brand-name').addEventListener('input', (e) => machine.setBrand((e.target as HTMLInputElement).value));
  document.fonts.ready.then(() => machine.setBrand(machine.state.brand));
  sync();

  const v = new THREE.Vector3();
  stage.onFrame = (dt) => {
    // En celular, subir el encuadre cuando un panel tapa la parte inferior.
    const panel = isSmall() && (!info.hidden || !$('.custom').hidden);
    stage.shift.y += ((panel ? -0.2 : 0) - stage.shift.y) * Math.min(1, dt * 5);
    stage.applyShift();
    if (state.spin) stage.camera.position.sub(controls.target).applyAxisAngle(THREE.Object3D.DEFAULT_UP, dt * 0.35).add(controls.target);
    controls.update();
    if (!controls.enabled) stage.camera.lookAt(controls.target);
    machine.update(dt, state.run, state.belt);
    const w = host.clientWidth, h = host.clientHeight;
    for (const [id, dot] of dots) {
      machine.anchor(id, v).project(stage.camera);
      const off = v.z > 1 || Math.abs(v.x) > 0.97 || Math.abs(v.y) > 0.95;
      dot.style.display = off || state.tour ? 'none' : '';
      dot.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%,-50%)`;
    }
  };
}
