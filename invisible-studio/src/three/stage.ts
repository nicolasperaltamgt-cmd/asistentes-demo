import * as THREE from 'three';

export const isSmall = () => window.matchMedia('(max-width: 820px)').matches;

/** Estudio fotográfico virtual: softboxes emisivos que se reflejan en los metales. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x2a2c30);
  const panel = (color: number, power: number, w: number, h: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(0xffffff, 4.2, 10, 5, [0, 7, 2]);
  panel(0xffffff, 3, 2.4, 9, [-7, 2, 3]);
  panel(0xdfe8ff, 2.6, 3.5, 8, [7, 2, -2]);
  panel(0xff6500, 1.6, 5, 0.6, [2, 0.4, -7]);
  panel(0xffffff, 1.5, 9, 5, [3, 2, 8]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.03).texture;
  pmrem.dispose();
  return tex;
}

export class Stage {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  onFrame: (dt: number) => void = () => {};
  /** Desplazamiento del encuadre como fracción del lienzo. */
  shift = { x: 0, y: 0 };
  private visible = false;
  private last = 0;

  constructor(public host: HTMLElement, opts: { floor?: boolean; shadows?: boolean } = {}) {
    const small = isSmall();
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = opts.shadows !== false;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(this.renderer.domElement);
    this.scene.environment = studioEnvironment(this.renderer);

    const key = new THREE.DirectionalLight(0xfff6ee, 2.4);
    key.position.set(3.5, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    const rim = new THREE.DirectionalLight(0xff6500, 0.9);
    const fill = new THREE.DirectionalLight(0xd6e2ff, 1.1);
    fill.position.set(-5, 3, 5);
    this.scene.add(fill);
    rim.position.set(-4, 2.5, -4);
    this.scene.add(key, rim);

    if (opts.floor !== false) {
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      const g = c.getContext('2d')!;
      const grd = g.createRadialGradient(256, 256, 0, 256, 256, 256);
      grd.addColorStop(0, 'rgba(120,112,104,0.22)');
      grd.addColorStop(1, 'rgba(8,8,8,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, 512, 512);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
      pool.rotation.x = -Math.PI / 2;
      pool.position.y = -0.004;
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.55 }));
      shadow.rotation.x = -Math.PI / 2;
      shadow.receiveShadow = true;
      this.scene.add(pool, shadow);
    }

    new ResizeObserver(() => this.resize()).observe(host);
    new IntersectionObserver(([e]) => (this.visible = e.isIntersecting), { rootMargin: '80px' }).observe(host);
    this.resize();
    this.renderer.setAnimationLoop((now) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      if (!this.visible || document.hidden) return;
      this.onFrame(dt);
      this.renderer.render(this.scene, this.camera);
    });
  }

  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.applyShift();
  }
  applyShift() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    this.camera.setViewOffset(w, h, -this.shift.x * w, -this.shift.y * h, w, h);
    this.camera.updateProjectionMatrix();
  }
  /** Multiplicador de distancia para que la máquina entre en pantallas angostas. */
  fit() { return Math.max(1, 1.15 / Math.max(this.camera.aspect, 0.42)); }
}
