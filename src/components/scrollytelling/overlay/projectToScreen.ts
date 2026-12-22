// Projection d'un objet 3D en coordonnées écran (pixels) pour positionner les surcouches HTML
import * as THREE from 'three';

export interface ScreenPoint {
  x: number;
  y: number;
  visible: boolean;
}

const world = new THREE.Vector3();
const view = new THREE.Vector3();

export function projectToScreen(
  obj: THREE.Object3D,
  camera: THREE.Camera,
  width: number,
  height: number,
  out: ScreenPoint
): void {
  obj.getWorldPosition(world);
  // Devant la caméra uniquement (z négatif dans le repère de la caméra)
  view.copy(world).applyMatrix4(camera.matrixWorldInverse);
  world.project(camera);
  out.x = ((world.x + 1) / 2) * width;
  out.y = ((1 - world.y) / 2) * height;
  out.visible = view.z < 0 && Math.abs(world.x) <= 1.1 && Math.abs(world.y) <= 1.1;
}
