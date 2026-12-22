// Berline : arrivée pilotée par le scroll, roues synchronisées sur la distance parcourue
import type * as THREE from 'three';
import type { LoadedModel } from '../models/modelStages.ts';
import { carArrival } from '../timeline.ts';
import { CAR_PARKED, CAR_ROTATION_Y, CAR_START_X } from './layout.ts';
import { createClipScrubber } from './modelUtils.ts';

const WHEEL_DIAMETER = 0.69;
// L'animation « Rouler » correspond à un tour de roue
const ROLL_CLIP = 'Rouler';

export function carTransform(progress: number): { x: number; wheelTurns: number } {
  const remaining = (CAR_START_X - CAR_PARKED.x) * (1 - carArrival(progress));
  const travelled = CAR_START_X - CAR_PARKED.x - remaining;
  return { x: CAR_PARKED.x + remaining, wheelTurns: travelled / (Math.PI * WHEEL_DIAMETER) };
}

export function attachVehicle(model: LoadedModel): { group: THREE.Group; update(progress: number): void } {
  const group = model.scene;
  group.rotation.y = CAR_ROTATION_Y;
  const clip = model.animations.find((c) => c.name === ROLL_CLIP);
  const scrub = clip ? createClipScrubber(group, clip) : null;
  return {
    group,
    update(progress) {
      const { x, wheelTurns } = carTransform(progress);
      group.position.set(x, CAR_PARKED.y, CAR_PARKED.z);
      if (clip && scrub) scrub((wheelTurns % 1) * clip.duration);
    },
  };
}
