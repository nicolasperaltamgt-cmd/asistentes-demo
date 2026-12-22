import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Nexus } from './three/nexus';
import { Stage, isSmall } from './three/stage';

gsap.registerPlugin(ScrollTrigger);

// Cuadros clave de la cámara: [posición, objetivo, despiece]
const KEYS: { p: [number, number, number]; t: [number, number, number]; e: number }[] = [
  { p: [4.3, 2.5, 6.2], t: [0, 1.55, 0], e: 0 },
  { p: [1.5, 1.85, 3.1], t: [-0.25, 1.65, 0.2], e: 0 },
  { p: [-5.4, 3.8, 8.0], t: [0.1, 1.85, 0], e: 1 },
  { p: [5.6, 2.1, 5.0], t: [0.3, 1.35, 0], e: 0 },
];

export function initHero() {
  const host = document.getElementById('hero-stage')!;
  const stage = new Stage(host);
  const machine = new Nexus();
  stage.scene.add(machine.group);
  const chapters = [...document.querySelectorAll<HTMLElement>('.chapter')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scroll = { p: 0 };
  let eased = 0;
  ScrollTrigger.create({
    trigger: '#inicio', start: 'top top', end: 'bottom bottom',
    onUpdate: (s) => (scroll.p = s.progress),
  });

  const pointer = new THREE.Vector2();
  addEventListener('pointermove', (e) => pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5), { passive: true });

  const pos = new THREE.Vector3(), tgt = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const smooth = (x: number) => x * x * (3 - 2 * x);
  let intro = reduce ? 1 : 0;
  gsap.to({ v: intro }, { v: 1, duration: 2.6, ease: 'power3.out', onUpdate() { intro = this.targets()[0].v; } });

  stage.onFrame = (dt) => {
    eased += (scroll.p - eased) * Math.min(1, dt * 6);
    const f = eased * (KEYS.length - 1);
    const i = Math.min(KEYS.length - 2, Math.floor(f));
    const k = smooth(f - i), from = KEYS[i], to = KEYS[i + 1];
    pos.copy(a.set(...from.p)).lerp(b.set(...to.p), k);
    tgt.copy(a.set(...from.t)).lerp(b.set(...to.t), k);
    machine.setExplode(from.e + (to.e - from.e) * k);
    const small = isSmall();
    const dist = stage.fit() * (1 + (1 - intro) * 0.7) * (small ? 0.96 : 1.08);
    pos.sub(tgt).multiplyScalar(dist).add(tgt);
    if (!reduce) { pos.x += pointer.x * 0.5; pos.y -= pointer.y * 0.3; }
    stage.camera.position.copy(pos);
    stage.camera.lookAt(tgt);
    const right = f < 0.5 || (f > 1.5 && f < 2.5);
    const sx = small ? 0 : right ? 0.19 : -0.19;
    const sy = small ? -0.17 : 0.02;
    stage.shift.x += (sx - stage.shift.x) * Math.min(1, dt * 3);
    stage.shift.y += (sy - stage.shift.y) * Math.min(1, dt * 3);
    stage.applyShift();
    machine.update(dt, eased > 0.82, true);
    const active = Math.round(f);
    chapters.forEach((c, n) => c.classList.toggle('on', n === active));
  };
}
