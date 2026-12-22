// Personnages : posés au sol, animation « Attente » jouée en boucle
import * as THREE from 'three';
import type { LoadedModel } from '../models/modelStages.ts';

const IDLE_CLIP = 'Attente';

export interface CharacterPlacement {
  position: THREE.Vector3;
  rotationY: number;
  // Hauteur du sol sous les pieds
  floorY: number;
}

export function attachCharacter(
  model: LoadedModel,
  placement: CharacterPlacement
): { group: THREE.Group; update(delta: number): void } {
  const group = model.scene;
  group.rotation.y = placement.rotationY;

  const mixer = new THREE.AnimationMixer(group);
  const idle = model.animations.find((c) => c.name === IDLE_CLIP);
  if (idle) mixer.clipAction(idle).play();
  // Première pose de l'animation avant de mesurer les pieds
  mixer.update(0);

  // Recalage : l'origine des modèles est au milieu du corps, on pose les pieds au sol
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  const lift = box.isEmpty() ? 0 : placement.floorY - box.min.y;
  group.position.set(placement.position.x, lift, placement.position.z);

  return {
    group,
    update(delta) {
      mixer.update(delta);
    },
  };
}
