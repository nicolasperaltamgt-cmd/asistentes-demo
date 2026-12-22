import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { FINISHES, makeMaterial, type FinishId, type Kind } from './materials';

export type PartId = 'hopper' | 'doser' | 'film' | 'former' | 'sealer' | 'conveyor' | 'hmi' | 'cabinet' | 'frame';

export const PARTS: { id: PartId; name: string; role: string; detail: string }[] = [
  { id: 'hopper', name: 'Tolva de alimentación', role: 'Recibe el producto a granel',
    detail: 'Cono de acero con tapa abisagrada y visor. Alimenta por gravedad al dosificador.' },
  { id: 'doser', name: 'Dosificador a tornillo', role: 'Define cada porción',
    detail: 'Un sinfín helicoidal gira una cantidad controlada por ciclo y entrega la dosis al tubo formador.' },
  { id: 'film', name: 'Portabobina de film', role: 'Alimenta el envase',
    detail: 'Bobina, rodillos tensores y guiado del film hasta el cuello formador.' },
  { id: 'former', name: 'Tubo formador', role: 'Convierte el film en bolsa',
    detail: 'El cuello envuelve el film alrededor del tubo y lo prepara para el sellado vertical.' },
  { id: 'sealer', name: 'Mordazas de sellado', role: 'Sella y separa',
    detail: 'Dos mordazas accionadas por cilindros neumáticos cierran la bolsa y cortan entre envases.' },
  { id: 'conveyor', name: 'Cinta de salida', role: 'Retira el producto terminado',
    detail: 'Banda sobre rodillos con guías laterales y motorreductor propio.' },
  { id: 'hmi', name: 'Panel de operación', role: 'Control para el operador',
    detail: 'Pantalla articulada con estado del ciclo, parada de emergencia y baliza asociada.' },
  { id: 'cabinet', name: 'Gabinete eléctrico', role: 'Potencia y control',
    detail: 'Aloja la electrónica de la máquina, separada de la zona de producto.' },
  { id: 'frame', name: 'Estructura y carenado', role: 'Soporte y protección',
    detail: 'Bastidor, puertas vidriadas y patas regulables. Sostiene el conjunto y protege al operador.' },
];

const EXPLODE: Record<PartId, [number, number, number]> = {
  hopper: [0, 0.6, 0], doser: [-0.75, 0.55, 0.15], film: [-0.35, 0.15, -1.15], former: [0, 0.22, 0.75],
  sealer: [0.1, -0.05, 1.45], conveyor: [0.95, -0.05, 0.35], hmi: [1.05, 0.35, 0.55],
  cabinet: [-1.05, 0, -0.35], frame: [0, 0, 0],
};

const TUBE = new THREE.Vector3(0, 0, 0.2);

export class Nexus {
  group = new THREE.Group();
  parts = new Map<PartId, THREE.Group>();
  private mats = new Map<PartId, Map<Kind, THREE.MeshStandardMaterial>>();
  private explodeT = 0;
  private brand = 'INVISIBLE STUDIO';
  private accent = '#ff6500';
  private finish: FinishId = 'inox';
  private plate!: THREE.CanvasTexture;
  private screen!: THREE.CanvasTexture;
  private belt!: THREE.CanvasTexture;
  private auger!: THREE.Object3D;
  private jaws: THREE.Object3D[] = [];
  private rollers: THREE.Object3D[] = [];
  private roll!: THREE.Object3D;
  private grains!: THREE.InstancedMesh;
  private pouches: THREE.Mesh[] = [];
  private lamps: THREE.MeshStandardMaterial[] = [];
  private cycle = 0;
  private beltX = 0;

  constructor() {
    for (const { id } of PARTS) {
      const g = new THREE.Group();
      g.userData.part = id;
      this.parts.set(id, g);
      this.mats.set(id, new Map());
      this.group.add(g);
    }
    this.buildFrame();
    this.buildHopper();
    this.buildDoser();
    this.buildFilm();
    this.buildFormer();
    this.buildSealer();
    this.buildConveyor();
    this.buildHmi();
    this.buildCabinet();
    this.buildProcess();
    this.group.position.x = -0.35;
    this.drawBrand();
  }

  /* ---------- helpers ---------- */
  private m(part: PartId, kind: Kind) {
    const set = this.mats.get(part)!;
    if (!set.has(kind)) set.set(kind, makeMaterial(kind));
    return set.get(kind)!;
  }
  private add(part: PartId, geo: THREE.BufferGeometry, mat: THREE.Material | Kind, pos: [number, number, number], rot?: [number, number, number]) {
    const mesh = new THREE.Mesh(geo, typeof mat === 'string' ? this.m(part, mat) : mat);
    mesh.position.set(...pos);
    if (rot) mesh.rotation.set(...rot);
    const glass = typeof mat === 'string' && mat === 'glass';
    mesh.castShadow = !glass;
    mesh.receiveShadow = !glass;
    this.parts.get(part)!.add(mesh);
    return mesh;
  }
  private box(part: PartId, w: number, h: number, d: number, kind: Kind, pos: [number, number, number], r = 0.012) {
    return this.add(part, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), kind, pos);
  }
  private cyl(part: PartId, r: number, len: number, kind: Kind, pos: [number, number, number], axis: 'x' | 'y' | 'z' = 'y', seg = 32) {
    const rot: [number, number, number] = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0];
    return this.add(part, new THREE.CylinderGeometry(r, r, len, seg), kind, pos, rot);
  }
  private pipe(part: PartId, pts: [number, number, number][], r: number, kind: Kind) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return this.add(part, new THREE.TubeGeometry(curve, 40, r, 10), kind, [0, 0, 0]);
  }
  private bolts(part: PartId, points: [number, number, number][]) {
    const inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12), this.m(part, 'steel'), points.length);
    const d = new THREE.Object3D();
    d.rotation.x = Math.PI / 2;
    points.forEach((p, i) => { d.position.set(...p); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); });
    this.parts.get(part)!.add(inst);
  }
  private canvas(w: number, h: number) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  /* ---------- conjuntos ---------- */
  private buildFrame() {
    for (const x of [-0.68, 0.68]) for (const z of [-0.52, 0.52]) {
      this.box('frame', 0.08, 2.3, 0.08, 'body', [x, 1.27, z]);
      this.cyl('frame', 0.028, 0.1, 'steel', [x, 0.09, z]);
      this.cyl('frame', 0.085, 0.035, 'dark', [x, 0.02, z]);
    }
    for (const y of [0.18, 0.9, 2.42]) {
      for (const z of [-0.52, 0.52]) this.box('frame', 1.44, 0.08, 0.08, 'body', [0, y, z]);
      for (const x of [-0.68, 0.68]) this.box('frame', 0.08, 0.08, 1.04, 'body', [x, y, 0]);
    }
    this.box('frame', 1.3, 0.05, 0.36, 'body', [0, 2.45, -0.3]);
    this.box('frame', 1.28, 1.46, 0.025, 'body', [0, 1.67, -0.54]);
    this.box('frame', 0.025, 1.42, 0.98, 'glass', [-0.69, 1.67, 0]);
    this.box('frame', 0.62, 1.42, 0.018, 'glass', [-0.32, 1.67, 0.56]);
    this.box('frame', 0.022, 0.34, 0.03, 'dark', [-0.07, 1.65, 0.59]);
    this.box('frame', 1.44, 0.14, 0.05, 'dark', [0, 2.53, 0.53]);
    this.box('frame', 1.44, 0.012, 0.056, 'accent', [0, 2.455, 0.532]);
    this.plate = this.canvas(1024, 96);
    const plateMat = new THREE.MeshBasicMaterial({ map: this.plate, transparent: true, toneMapped: false });
    this.add('frame', new THREE.PlaneGeometry(1.28, 0.12), plateMat, [0, 2.532, 0.558]).castShadow = false;
    const pts: [number, number, number][] = [];
    for (const x of [-0.68, 0.68]) for (const y of [0.18, 0.9, 1.67, 2.42]) pts.push([x, y, 0.566]);
    this.bolts('frame', pts);
  }

  private buildHopper() {
    const profile = [[0.11, 0], [0.12, 0.06], [0.4, 0.42], [0.42, 0.45], [0.42, 0.64], [0.445, 0.645], [0.445, 0.665]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const shell = this.m('hopper', 'body');
    shell.side = THREE.DoubleSide;
    this.add('hopper', new THREE.LatheGeometry(profile, 64), shell, [TUBE.x, 2.62, TUBE.z]);
    this.add('hopper', new THREE.TorusGeometry(0.425, 0.016, 12, 64), 'accent', [TUBE.x, 3.07, TUBE.z], [Math.PI / 2, 0, 0]);
    this.cyl('hopper', 0.44, 0.03, 'steel', [TUBE.x, 3.3, TUBE.z]);
    this.cyl('hopper', 0.05, 0.05, 'dark', [TUBE.x, 3.34, TUBE.z]);
    this.cyl('hopper', 0.13, 0.08, 'dark', [TUBE.x, 2.6, TUBE.z]);
  }

  private buildDoser() {
    this.cyl('doser', 0.12, 0.5, 'glass', [TUBE.x, 2.3, TUBE.z]);
    for (const y of [2.04, 2.56]) this.cyl('doser', 0.14, 0.05, 'steel', [TUBE.x, y, TUBE.z]);
    const helix = new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => {
      const a = (i / 89) * Math.PI * 10;
      return new THREE.Vector3(Math.cos(a) * 0.078, -0.24 + (i / 89) * 0.48, Math.sin(a) * 0.078);
    }));
    const auger = new THREE.Group();
    auger.position.set(TUBE.x, 2.3, TUBE.z);
    const flight = new THREE.Mesh(new THREE.TubeGeometry(helix, 200, 0.018, 8), this.m('doser', 'steel'));
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 16), this.m('doser', 'dark'));
    auger.add(flight, shaft);
    this.auger = auger;
    this.parts.get('doser')!.add(auger);
    this.box('doser', 0.3, 0.2, 0.22, 'dark', [TUBE.x - 0.34, 2.5, TUBE.z], 0.03);
    for (let i = 0; i < 6; i++) this.box('doser', 0.012, 0.22, 0.24, 'dark', [TUBE.x - 0.45 + i * 0.038, 2.5, TUBE.z]);
    this.cyl('doser', 0.04, 0.22, 'accent', [TUBE.x - 0.16, 2.55, TUBE.z], 'x');
  }

  private buildFilm() {
    const roll = new THREE.Group();
    roll.position.set(0, 1.85, -0.3);
    const film = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.46, 48), this.m('film', 'film'));
    film.rotation.z = Math.PI / 2;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 24), this.m('film', 'dark'));
    core.rotation.z = Math.PI / 2;
    const mark = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.009, 8, 40), this.m('film', 'accent'));
    mark.rotation.y = Math.PI / 2;
    mark.position.x = 0.232;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.15, 0.022), this.m('film', 'dark'));
    tick.position.set(0.236, 0.07, 0);
    roll.add(film, core, mark, tick);
    this.roll = roll;
    this.parts.get('film')!.add(roll);
    this.cyl('film', 0.025, 0.86, 'steel', [0, 1.85, -0.3], 'x');
    for (const [y, z] of [[2.2, -0.34], [2.26, -0.08], [1.5, -0.14]]) {
      this.rollers.push(this.cyl('film', 0.035, 0.54, 'steel', [0, y, z], 'x', 20));
    }
    const path = [[1.85, -0.52], [2.2, -0.376], [2.295, -0.08], [2.05, 0.06]];
    for (let i = 0; i < path.length - 1; i++) {
      const [y1, z1] = path[i], [y2, z2] = path[i + 1];
      const len = Math.hypot(y2 - y1, z2 - z1);
      this.add('film', new THREE.PlaneGeometry(0.42, len), 'film', [0, (y1 + y2) / 2, (z1 + z2) / 2],
        [Math.atan2(z2 - z1, y2 - y1), 0, 0]);
    }
  }

  private buildFormer() {
    this.cyl('former', 0.095, 0.68, 'steel', [TUBE.x, 1.66, TUBE.z]);
    const collar = this.m('former', 'steel');
    collar.side = THREE.DoubleSide;
    this.add('former', new THREE.CylinderGeometry(0.22, 0.102, 0.2, 48, 1, true, Math.PI * 0.2, Math.PI * 1.6), collar, [TUBE.x, 1.94, TUBE.z]);
    this.add('former', new THREE.CylinderGeometry(0.104, 0.104, 0.5, 48, 1, true), 'film', [TUBE.x, 1.56, TUBE.z]);
    this.box('former', 0.5, 0.05, 0.08, 'dark', [TUBE.x, 1.83, -0.03]);
    this.box('former', 0.04, 0.5, 0.035, 'accent', [TUBE.x, 1.56, TUBE.z + 0.125]);
  }

  private buildSealer() {
    for (const side of [-1, 1]) {
      const jaw = new THREE.Group();
      const bar = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.1, 0.07, 2, 0.015), this.m('sealer', 'brass'));
      const back = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.14, 0.05, 2, 0.015), this.m('sealer', 'dark'));
      back.position.z = side * 0.055;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 16), this.m('sealer', 'steel'));
      rod.rotation.x = Math.PI / 2;
      rod.position.z = side * 0.17;
      bar.castShadow = back.castShadow = true;
      jaw.add(bar, back, rod);
      jaw.position.set(TUBE.x, 1.22, TUBE.z + side * 0.13);
      jaw.userData.side = side;
      this.jaws.push(jaw);
      this.parts.get('sealer')!.add(jaw);
      this.cyl('sealer', 0.05, 0.16, 'steel', [TUBE.x, 1.22, TUBE.z + side * 0.42], 'z');
      this.cyl('sealer', 0.056, 0.03, 'accent', [TUBE.x, 1.22, TUBE.z + side * 0.5], 'z');
      this.pipe('sealer', [[0.02, 1.27, TUBE.z + side * 0.48], [0.2, 1.4, TUBE.z + side * 0.5], [0.45, 1.3, TUBE.z + side * 0.2], [0.62, 0.95, -0.4]], 0.009, 'rubber');
    }
    for (const x of [-0.27, 0.27]) this.box('sealer', 0.04, 0.06, 0.82, 'dark', [x, 1.14, TUBE.z]);
  }

  private buildConveyor() {
    this.belt = this.canvas(512, 64);
    const g = (this.belt.image as HTMLCanvasElement).getContext('2d')!;
    g.fillStyle = '#121214';
    g.fillRect(0, 0, 512, 64);
    g.fillStyle = '#2b2b2f';
    for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 4, 64);
    this.belt.needsUpdate = true;
    this.belt.wrapS = THREE.RepeatWrapping;
    this.belt.repeat.x = 1.4;
    const z = TUBE.z, x0 = -0.35, x1 = 2.25, len = x1 - x0, cx = (x0 + x1) / 2;
    const beltMat = new THREE.MeshStandardMaterial({ map: this.belt, roughness: 0.75 });
    this.add('conveyor', new THREE.BoxGeometry(len, 0.02, 0.44), beltMat, [cx, 0.79, z]);
    this.box('conveyor', len, 0.02, 0.44, 'rubber', [cx, 0.68, z]);
    for (const s of [-1, 1]) {
      this.box('conveyor', len + 0.08, 0.14, 0.035, 'body', [cx, 0.74, z + s * 0.245]);
      this.box('conveyor', len + 0.08, 0.018, 0.04, 'accent', [cx, 0.69, z + s * 0.249]);
      this.cyl('conveyor', 0.014, len - 0.1, 'steel', [cx, 0.9, z + s * 0.21], 'x', 12);
      for (let x = x0 + 0.15; x < x1; x += 0.55) this.box('conveyor', 0.02, 0.1, 0.02, 'dark', [x, 0.855, z + s * 0.23]);
      for (const x of [1.05, 2.1]) {
        this.box('conveyor', 0.06, 0.66, 0.05, 'body', [x, 0.36, z + s * 0.23]);
        this.cyl('conveyor', 0.065, 0.03, 'dark', [x, 0.02, z + s * 0.23]);
      }
    }
    for (const x of [x0, x1]) this.rollers.push(this.cyl('conveyor', 0.065, 0.46, 'steel', [x, 0.735, z], 'z'));
    this.cyl('conveyor', 0.09, 0.22, 'dark', [x1, 0.72, z - 0.38], 'z');
    this.cyl('conveyor', 0.094, 0.03, 'accent', [x1, 0.72, z - 0.5], 'z');
  }

  private buildHmi() {
    this.pipe('hmi', [[0.7, 1.9, 0.54], [0.92, 1.9, 0.64], [0.98, 1.72, 0.7]], 0.028, 'steel');
    const head = new THREE.Group();
    head.position.set(1.0, 1.62, 0.73);
    head.rotation.y = -0.28;
    const shell = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.34, 0.08, 3, 0.03), this.m('hmi', 'dark'));
    shell.castShadow = true;
    this.screen = this.canvas(512, 320);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.245), new THREE.MeshBasicMaterial({ map: this.screen, toneMapped: false }));
    scr.position.set(0, 0.02, 0.042);
    const stop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.035, 24), new THREE.MeshStandardMaterial({ color: 0xc4121a, roughness: 0.3 }));
    stop.rotation.x = Math.PI / 2;
    stop.position.set(0.16, -0.135, 0.05);
    head.add(shell, scr, stop);
    this.parts.get('hmi')!.add(head);
    this.cyl('hmi', 0.018, 0.2, 'steel', [0.6, 2.7, -0.42]);
    [0xff2d20, 0xffa000, 0x22d36b].forEach((c, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15, roughness: 0.25 });
      this.lamps.push(mat);
      this.add('hmi', new THREE.CylinderGeometry(0.045, 0.045, 0.07, 24), mat, [0.6, 2.97 - i * 0.075, -0.42]);
    });
  }

  private buildCabinet() {
    this.box('cabinet', 0.56, 0.64, 0.94, 'body', [-0.36, 0.54, 0], 0.025);
    this.box('cabinet', 0.5, 0.56, 0.012, 'dark', [-0.36, 0.54, 0.477]);
    for (let i = 0; i < 7; i++) this.box('cabinet', 0.3, 0.014, 0.014, 'body', [-0.36, 0.36 + i * 0.036, 0.486]);
    this.box('cabinet', 0.02, 0.16, 0.025, 'accent', [-0.14, 0.66, 0.49]);
    this.cyl('cabinet', 0.028, 0.02, 'steel', [-0.53, 0.74, 0.485], 'z');
    this.pipe('cabinet', [[-0.1, 0.8, -0.35], [0.2, 0.55, -0.45], [0.55, 0.7, -0.45], [0.66, 1.5, -0.46]], 0.018, 'rubber');
    this.pipe('cabinet', [[-0.1, 0.7, -0.25], [0.25, 0.4, -0.35], [0.6, 0.55, -0.4], [0.64, 1.3, -0.42]], 0.012, 'rubber');
  }

  private buildProcess() {
    this.grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.016, 0),
      new THREE.MeshStandardMaterial({ color: 0xff8a33, emissive: 0xff5500, emissiveIntensity: 0.9 }), 90);
    this.grains.visible = false;
    this.grains.frustumCulled = false;
    this.parts.get('former')!.add(this.grains);
    const geo = new THREE.SphereGeometry(0.5, 24, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      // Esfera deformada en forma de almohadilla: bolsa sellada.
      const x = pos.getX(i) * 2, y = pos.getY(i) * 2, z = pos.getZ(i) * 2;
      const f = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.45);
      pos.setXYZ(i, f(x) * 0.11, y * 0.05 * (1 - 0.75 * x ** 4), f(z) * 0.14);
    }
    geo.computeVertexNormals();
    for (let i = 0; i < 6; i++) {
      const p = new THREE.Mesh(geo, this.m('conveyor', 'film'));
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.004, 0.09), this.m('conveyor', 'accent'));
      band.position.y = 0.049;
      p.add(band);
      p.castShadow = true;
      p.userData.x = -0.3 + i * 0.45;
      p.position.set(p.userData.x, 0.85, TUBE.z);
      this.pouches.push(p);
      this.parts.get('conveyor')!.add(p);
    }
  }

  /* ---------- API ---------- */
  setExplode(t: number) {
    this.explodeT = t;
    for (const [id, g] of this.parts) g.position.set(...EXPLODE[id]).multiplyScalar(t);
  }
  get explode() { return this.explodeT; }

  anchor(id: PartId, out = new THREE.Vector3()) {
    const local: Record<PartId, [number, number, number]> = {
      hopper: [0, 3.0, 0.62], doser: [-0.2, 2.35, 0.32], film: [0.25, 1.85, -0.3], former: [0, 1.75, 0.32],
      sealer: [0.22, 1.22, 0.4], conveyor: [1.55, 0.85, 0.45], hmi: [1.0, 1.65, 0.8],
      cabinet: [-0.55, 0.55, 0.5], frame: [-0.68, 2.0, 0.56],
    };
    out.set(...local[id]).add(this.parts.get(id)!.position);
    return this.group.localToWorld(out);
  }

  /** Atenúa todo salvo el componente elegido. */
  highlight(id: PartId | null) {
    for (const [pid, set] of this.mats) for (const [kind, mat] of set) {
      const dim = id !== null && pid !== id;
      const base = kind === 'glass' ? 0.14 : 1;
      const transparent = dim || kind === 'glass';
      if (mat.transparent !== transparent) { mat.transparent = transparent; mat.needsUpdate = true; }
      mat.opacity = dim ? (kind === 'glass' ? 0.04 : 0.13) : base;
      mat.depthWrite = !transparent;
      mat.emissive.set(id === pid && kind !== 'glass' ? 0xff6500 : 0x000000);
      mat.emissiveIntensity = 0.035;
    }
  }

  setFinish(id: FinishId) {
    this.finish = id;
    const f = FINISHES[id];
    for (const set of this.mats.values()) {
      const b = set.get('body');
      if (!b) continue;
      b.color.setHex(f.color);
      b.metalness = f.metalness;
      b.roughness = f.roughness;
    }
    this.drawScreen();
  }
  setAccent(hex: string) {
    this.accent = hex;
    for (const set of this.mats.values()) set.get('accent')?.color.set(hex);
    const g = this.grains.material as THREE.MeshStandardMaterial;
    g.color.set(hex);
    g.emissive.set(hex);
    this.drawBrand();
  }
  setBrand(name: string) {
    this.brand = name.trim().toUpperCase().slice(0, 22) || 'SU MARCA';
    this.drawBrand();
  }
  get state() { return { brand: this.brand, accent: this.accent, finish: this.finish }; }

  private drawBrand() {
    const c = this.plate.image as HTMLCanvasElement, g = c.getContext('2d')!;
    g.clearRect(0, 0, c.width, c.height);
    g.textBaseline = 'middle';
    g.fillStyle = '#f5f5f5';
    g.font = '600 52px "Inter Tight Variable", sans-serif';
    g.fillText(this.brand, 24, 50, 720);
    g.textAlign = 'right';
    g.fillStyle = this.accent;
    g.fillText('NEXUS X1', 1000, 50);
    g.textAlign = 'left';
    this.plate.needsUpdate = true;
    this.drawScreen();
  }
  private drawScreen(running = false, count = 0) {
    const c = this.screen.image as HTMLCanvasElement, g = c.getContext('2d')!;
    g.fillStyle = '#0b0c0e';
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = this.accent;
    g.fillRect(0, 0, 512, 8);
    g.fillStyle = '#f5f5f5';
    g.font = '600 40px "Inter Tight Variable", sans-serif';
    g.fillText('NEXUS X1', 28, 68);
    g.font = '24px "Inter Tight Variable", sans-serif';
    g.fillStyle = '#8a8d93';
    g.fillText(this.brand, 28, 104, 456);
    g.fillStyle = running ? '#22d36b' : '#ffa000';
    g.fillText(running ? 'CICLO ACTIVO' : 'EN ESPERA', 28, 160);
    g.fillStyle = '#f5f5f5';
    g.font = '96px "Instrument Serif", serif';
    g.fillText(String(count).padStart(4, '0'), 28, 260);
    g.font = '20px "Inter Tight Variable", sans-serif';
    g.fillStyle = '#8a8d93';
    g.fillText('ENVASES · SIMULACIÓN', 28, 298);
    this.screen.needsUpdate = true;
  }

  private count = 0;
  private wasRunning = false;
  update(dt: number, running: boolean, conveyor: boolean) {
    const t = performance.now() / 1000;
    this.lamps.forEach((l, i) => (l.emissiveIntensity = i === (running ? 2 : 1) ? 1.6 + Math.sin(t * 5) * 0.4 : 0.08));
    if (running !== this.wasRunning) { this.wasRunning = running; this.drawScreen(running, this.count); }
    this.grains.visible = running;
    if (running) {
      const prev = Math.floor(this.cycle);
      this.cycle += dt / 1.4;
      if (Math.floor(this.cycle) !== prev) this.drawScreen(true, ++this.count);
      this.auger.rotation.y += dt * 7;
      this.roll.rotation.x -= dt * 1.1;
      const d = new THREE.Object3D();
      for (let i = 0; i < this.grains.count; i++) {
        const k = (i / this.grains.count + t * 0.55) % 1;
        const a = i * 2.4, r = k < 0.35 ? 0.3 * (1 - k / 0.35) + 0.03 : 0.045;
        d.position.set(TUBE.x + Math.cos(a) * r, 3.05 - k * 1.85, TUBE.z + Math.sin(a) * r);
        d.rotation.set(a, t * 3, 0);
        d.updateMatrix();
        this.grains.setMatrixAt(i, d.matrix);
      }
      this.grains.instanceMatrix.needsUpdate = true;
    }
    const close = running ? Math.pow(Math.max(0, Math.sin((this.cycle % 1) * Math.PI * 2)), 0.5) : 0;
    for (const j of this.jaws) j.position.z = TUBE.z + j.userData.side * (0.17 - close * 0.13);
    if (conveyor || running) {
      this.beltX += dt * 0.32;
      this.belt.offset.x = -this.beltX * 0.54;
      for (const r of this.rollers) r.rotateY(dt * 4);
      for (const p of this.pouches) {
        p.userData.x += dt * 0.32;
        if (p.userData.x > 2.2) p.userData.x -= 2.7;
        p.position.x = p.userData.x;
        const s = Math.min(1, (p.userData.x + 0.45) * 4, (2.3 - p.userData.x) * 6);
        p.scale.setScalar(Math.max(0.001, s));
      }
    }
  }
}
