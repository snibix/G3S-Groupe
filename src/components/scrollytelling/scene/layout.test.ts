import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMERA_MOUNT, CAMERA_SCALE } from './layout.ts';

// Relevés sur batiment.glb : avancée de l'étage au-dessus de l'entrée (dessous de dalle)
const OVERHANG = { underside: 3.15, front: 5.1, back: 4.0, halfWidth: 6.25 };
// Relevés sur security-camera.glb : demi-emprise horizontale et dessus du socle (repère du modèle)
const CAMERA_HALF_SIZE = 1;
const CAMERA_TOP = 0.6;

test("la caméra de surveillance est fixée sous l'avancée de l'étage, socle contre le plafond", () => {
  const half = CAMERA_HALF_SIZE * CAMERA_SCALE;
  const top = CAMERA_MOUNT.y + CAMERA_TOP * CAMERA_SCALE;
  assert.ok(Math.abs(top - OVERHANG.underside) < 0.01, `socle à ${top.toFixed(3)} m`);
  assert.ok(CAMERA_MOUNT.z - half >= OVERHANG.back && CAMERA_MOUNT.z + half <= OVERHANG.front, `z ${CAMERA_MOUNT.z}`);
  assert.ok(Math.abs(CAMERA_MOUNT.x) + half <= OVERHANG.halfWidth, `x ${CAMERA_MOUNT.x}`);
});
