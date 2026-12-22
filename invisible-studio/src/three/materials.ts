import * as THREE from 'three';

export type Kind = 'body' | 'steel' | 'dark' | 'accent' | 'glass' | 'rubber' | 'film' | 'brass';

export const FINISHES = {
  inox: { label: 'Acero inoxidable', color: 0xc9cbce, metalness: 1, roughness: 0.3 },
  grafito: { label: 'Grafito mate', color: 0x3a3c40, metalness: 0.75, roughness: 0.42 },
  sanitario: { label: 'Blanco sanitario', color: 0xeceae5, metalness: 0.15, roughness: 0.34 },
  titanio: { label: 'Titanio cálido', color: 0x9a8f83, metalness: 1, roughness: 0.36 },
} as const;
export type FinishId = keyof typeof FINISHES;

let brushed: THREE.CanvasTexture | null = null;
function brushedMap() {
  if (brushed) return brushed;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#d8d8d8';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const v = 185 + Math.random() * 70;
    g.fillStyle = `rgba(${v},${v},${v},0.55)`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 30 + Math.random() * 90, 1);
  }
  brushed = new THREE.CanvasTexture(c);
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  return brushed;
}

export function makeMaterial(kind: Kind): THREE.MeshStandardMaterial {
  switch (kind) {
    case 'body':
      return new THREE.MeshStandardMaterial({ ...pick(FINISHES.inox), roughnessMap: brushedMap() });
    case 'steel':
      return new THREE.MeshStandardMaterial({ color: 0xe4e6e9, metalness: 1, roughness: 0.16 });
    case 'dark':
      return new THREE.MeshStandardMaterial({ color: 0x1b1c1f, metalness: 0.8, roughness: 0.38 });
    case 'accent':
      return new THREE.MeshStandardMaterial({ color: 0xff6500, metalness: 0.35, roughness: 0.32 });
    case 'glass':
      return new THREE.MeshPhysicalMaterial({
        color: 0xbfd0d8, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.14,
        clearcoat: 1, depthWrite: false, side: THREE.DoubleSide,
      });
    case 'rubber':
      return new THREE.MeshStandardMaterial({ color: 0x101011, metalness: 0, roughness: 0.82 });
    case 'film':
      return new THREE.MeshStandardMaterial({ color: 0xf1ece2, metalness: 0.3, roughness: 0.25, side: THREE.DoubleSide });
    case 'brass':
      return new THREE.MeshStandardMaterial({ color: 0xc49a4a, metalness: 1, roughness: 0.28 });
  }
}
const pick = (f: { color: number; metalness: number; roughness: number }) => ({
  color: f.color, metalness: f.metalness, roughness: f.roughness,
});
