import * as THREE from 'three';

// Palette « maquette d'architecte » : blanc cassé, gris, sol sombre + accents par chapitre
export interface SceneMaterials {
  clay: THREE.MeshStandardMaterial;
  clayGrey: THREE.MeshStandardMaterial;
  ground: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  graphite: THREE.MeshStandardMaterial;
  suit: THREE.MeshStandardMaterial;
  tinted: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  facadeGlass: THREE.MeshStandardMaterial;
  windowLit: THREE.MeshBasicMaterial;
  ceilingLight: THREE.MeshBasicMaterial;
  board: THREE.MeshBasicMaterial;
  tailLight: THREE.MeshBasicMaterial;
  scanCone: THREE.MeshBasicMaterial;
  accentCyan: THREE.MeshBasicMaterial;
  accentBlue: THREE.MeshBasicMaterial;
  accentPlatinum: THREE.MeshBasicMaterial;
  accentAmber: THREE.MeshStandardMaterial;
}

const standard = (color: number, roughness: number, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const basic = (color: number) => new THREE.MeshBasicMaterial({ color });

export function createMaterials(): SceneMaterials {
  return {
    clay: standard(0xe8ecf1, 0.85),
    clayGrey: standard(0x9aa5b4, 0.8),
    ground: standard(0x1a2235, 1),
    sidewalk: standard(0x2a3448, 0.95),
    graphite: standard(0x3a4456, 0.45, 0.3),
    suit: standard(0x1e2533, 0.6),
    tinted: standard(0x111827, 0.15, 0.4),
    glass: new THREE.MeshStandardMaterial({
      color: 0x9fc3e6,
      roughness: 0.1,
      metalness: 0.2,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
    // Matériau dédié à la baie vitrée de l'étage (son opacité est animée)
    facadeGlass: new THREE.MeshStandardMaterial({
      color: 0xbcd6ee,
      roughness: 0.05,
      metalness: 0.3,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    }),
    windowLit: basic(0xffd9a0),
    ceilingLight: basic(0xfff6e6),
    board: basic(0xfff1d0),
    tailLight: basic(0xef4444),
    scanCone: new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    accentCyan: basic(0x38bdf8),
    accentBlue: basic(0x60a5fa),
    accentPlatinum: basic(0xcbd5e1),
    accentAmber: standard(0xd9a441, 0.6),
  };
}
