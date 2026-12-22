// Caméra de surveillance : fixation sur le bâtiment, vue éclatée et LEDs infrarouges
import * as THREE from 'three';
import { CALLOUTS, type CalloutId } from '../chapters.ts';
import type { LoadedModel } from '../models/modelStages.ts';
import { explodeAmount, ledGlow } from '../timeline.ts';
import { EXPLODE_AXIS, explodeOffset } from './explode.ts';
import { CAMERA_MOUNT, CAMERA_SCALE, CAMERA_YAW } from './layout.ts';

const LED_MATERIAL = 'led_ir';
const LED_MAX_INTENSITY = 4;

interface ExplodingPart {
  node: THREE.Object3D;
  rest: THREE.Vector3;
  // Axe optique exprimé dans le repère du parent de la pièce
  axis: THREE.Vector3;
}

export interface SecurityCamera {
  group: THREE.Group;
  update(progress: number): void;
}

const isGlowMaterial = (m: THREE.Material): m is THREE.MeshStandardMaterial =>
  m instanceof THREE.MeshStandardMaterial && m.name === LED_MATERIAL;

export function attachSecurityCamera(
  model: LoadedModel,
  callouts: Record<CalloutId, THREE.Object3D>
): SecurityCamera {
  const group = model.scene;
  group.updateMatrixWorld(true);
  const rootInverse = group.matrixWorld.clone().invert();

  const parts: ExplodingPart[] = [];
  const leds: THREE.MeshStandardMaterial[] = [];
  group.traverse((node) => {
    if (node !== group && explodeOffset(node.name, 1) !== 0 && node.parent) {
      // Direction de l'axe optique ramenée dans le repère local du parent
      const parentFromRoot = rootInverse.clone().multiply(node.parent.matrixWorld);
      const toParent = new THREE.Matrix3().setFromMatrix4(parentFromRoot).invert();
      parts.push({ node, rest: node.position.clone(), axis: EXPLODE_AXIS.clone().applyMatrix3(toParent) });
    }
    if (node instanceof THREE.Mesh) {
      const list: THREE.Material[] = Array.isArray(node.material) ? node.material : [node.material];
      leds.push(...list.filter(isGlowMaterial));
    }
  });

  // Les étiquettes suivent leur pièce pendant la décomposition, accrochées à son centre visible
  // (l'origine d'une pièce exportée n'est pas forcément sur sa géométrie)
  for (const { id, part } of CALLOUTS) {
    const node = group.getObjectByName(part);
    if (!node) continue;
    const center = new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3());
    node.add(callouts[id]);
    callouts[id].position.copy(node.worldToLocal(center));
  }

  group.scale.setScalar(CAMERA_SCALE);
  group.position.copy(CAMERA_MOUNT);
  group.rotation.y = CAMERA_YAW;

  return {
    group,
    update(progress) {
      const amount = explodeAmount(progress);
      for (const { node, rest, axis } of parts) {
        node.position.copy(rest).addScaledVector(axis, explodeOffset(node.name, amount));
      }
      const glow = ledGlow(progress) * LED_MAX_INTENSITY;
      for (const led of leds) led.emissiveIntensity = glow;
    },
  };
}
