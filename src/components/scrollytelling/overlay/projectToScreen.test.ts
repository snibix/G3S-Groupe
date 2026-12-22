import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { projectToScreen } from './projectToScreen.ts';

function makeCamera(): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(50, 800 / 600, 0.1, 100);
  camera.position.set(0, 0, 5);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  return camera;
}

test('un objet au point visé se projette au centre de l’écran', () => {
  const out = { x: 0, y: 0, visible: false };
  projectToScreen(new THREE.Object3D(), makeCamera(), 800, 600, out);
  assert.ok(Math.abs(out.x - 400) < 1e-6);
  assert.ok(Math.abs(out.y - 300) < 1e-6);
  assert.equal(out.visible, true);
});

test('un objet derrière la caméra est masqué', () => {
  const behind = new THREE.Object3D();
  behind.position.set(0, 0, 10);
  behind.updateMatrixWorld(true);
  const out = { x: 0, y: 0, visible: true };
  projectToScreen(behind, makeCamera(), 800, 600, out);
  assert.equal(out.visible, false);
});
