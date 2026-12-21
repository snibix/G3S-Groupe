import * as THREE from 'three';
import type { SceneMaterials } from './materials';

// Dimensions du bâtiment (centré en 0,0,0, façade côté +z)
export const BUILDING = {
  width: 6,
  depth: 4,
  groundHeight: 2.2,
  upperFloorY: 2.3,
  upperHeight: 2.2,
  frontZ: 2,
} as const;

export interface BuiltBuilding {
  group: THREE.Group;
  facadeGlass: THREE.Mesh;
}

export function buildBuilding(mats: SceneMaterials): BuiltBuilding {
  const group = new THREE.Group();
  const { width, depth, groundHeight, upperFloorY, upperHeight, frontZ } = BUILDING;
  const roofY = upperFloorY + upperHeight;

  // Rez-de-chaussée plein (on n'y entre jamais)
  const ground = new THREE.Mesh(new THREE.BoxGeometry(width, groundHeight, depth), mats.clay);
  ground.position.y = groundHeight / 2;
  group.add(ground);

  // Socle sombre
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.12, depth + 0.04), mats.graphite);
  plinth.position.y = 0.06;
  group.add(plinth);

  // Hall d'entrée éclairé + porte vitrée
  const lobby = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), mats.windowLit);
  lobby.position.set(0, 0.95, frontZ + 0.005);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 0.04), mats.glass);
  door.position.set(0, 0.95, frontZ + 0.03);
  group.add(lobby, door);

  // Fenêtres du rez-de-chaussée (bandes lumineuses)
  const windowGeo = new THREE.PlaneGeometry(1.3, 0.8);
  for (const x of [-2, 2]) {
    const win = new THREE.Mesh(windowGeo, mats.windowLit);
    win.position.set(x, 1.25, frontZ + 0.005);
    group.add(win);
  }

  // Auvent en porte-à-faux au-dessus de l'entrée
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.2), mats.clay);
  canopy.position.set(0, 2.0, frontZ + 0.6);
  group.add(canopy);

  // Dalle entre les deux niveaux
  const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.2, depth + 0.2), mats.clayGrey);
  slab.position.y = groundHeight + 0.0;
  group.add(slab);

  // Murs de l'étage (arrière + côtés) ; la façade avant est vitrée
  const wallY = upperFloorY + upperHeight / 2;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, upperHeight, 0.15), mats.clay);
  backWall.position.set(0, wallY, -depth / 2 + 0.075);
  const sideGeo = new THREE.BoxGeometry(0.15, upperHeight, depth);
  const leftWall = new THREE.Mesh(sideGeo, mats.clay);
  leftWall.position.set(-width / 2 + 0.075, wallY, 0);
  const rightWall = new THREE.Mesh(sideGeo, mats.clay);
  rightWall.position.set(width / 2 - 0.075, wallY, 0);
  group.add(backWall, leftWall, rightWall);

  // Toiture
  const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.25, depth + 0.2), mats.clay);
  roof.position.y = roofY + 0.125;
  group.add(roof);

  // Filet lumineux en rive de toiture
  const roofLine = new THREE.Mesh(new THREE.BoxGeometry(width + 0.22, 0.03, 0.03), mats.accentCyan);
  roofLine.position.set(0, roofY + 0.02, depth / 2 + 0.11);
  group.add(roofLine);

  // Baie vitrée de l'étage
  const facadeGlass = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.3, upperHeight, 0.04),
    mats.facadeGlass
  );
  facadeGlass.position.set(0, wallY, frontZ - 0.02);
  facadeGlass.renderOrder = 2;
  group.add(facadeGlass);

  // Meneaux (pas au centre : la caméra traverse la baie en x = 0)
  const mullionGeo = new THREE.BoxGeometry(0.05, upperHeight, 0.06);
  for (const x of [-1.5, 1.5]) {
    const mullion = new THREE.Mesh(mullionGeo, mats.graphite);
    mullion.position.set(x, wallY, frontZ);
    group.add(mullion);
  }

  return { group, facadeGlass };
}
