import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createCameraPath } from './cameraPath.ts';
import { SHOTS } from './timeline.ts';
import { CLASSROOM_BACK_Z, CLASSROOM_CEILING_Y, CLASSROOM_FLOOR_Y, VITRINE, computeAnchors } from './scene/layout.ts';

const anchors = computeAnchors();
const path = createCameraPath(anchors);
const pos = new THREE.Vector3();
const target = new THREE.Vector3();

test("la caméra plonge tout contre l'objectif avant la vue infrarouge", () => {
  path.sample(0.345, pos, target);
  assert.ok(pos.distanceTo(anchors.lens) < 0.3, `distance ${pos.distanceTo(anchors.lens)}`);
});

test('le chemin reste défini sur toute la séquence', () => {
  for (let p = 0; p <= 1; p += 0.005) {
    path.sample(p, pos, target);
    assert.ok([pos.x, pos.y, pos.z, target.x, target.y, target.z].every(Number.isFinite), `p = ${p}`);
  }
});

test('la séquence se termine sur la salle de cours', () => {
  path.sample(1, pos, target);
  assert.ok(target.distanceTo(anchors.classroom) < 1e-6);
});

test("la caméra entre dans la salle de cours en traversant un carreau de la vitrine", () => {
  const prev = new THREE.Vector3();
  path.sample(SHOTS.academy[0], prev, target);
  assert.ok(prev.z > VITRINE.z, 'la caméra doit arriver devant la vitrine');
  let crossings = 0;
  for (let p = SHOTS.academy[0]; p <= 1; p += 0.001) {
    path.sample(p, pos, target);
    if (prev.z > VITRINE.z && pos.z <= VITRINE.z) {
      crossings++;
      const k = (prev.z - VITRINE.z) / (prev.z - pos.z);
      const hit = prev.clone().lerp(pos, k);
      const mullion = Math.round(hit.x / VITRINE.mullionSpacing) * VITRINE.mullionSpacing;
      assert.ok(Math.abs(hit.x - mullion) > 0.4, `passage contre un montant (x = ${hit.x.toFixed(2)})`);
      assert.ok(hit.y > VITRINE.bottom + 0.3 && hit.y < VITRINE.top - 0.3, `passage hors du vitrage (y = ${hit.y.toFixed(2)})`);
    }
    if (pos.z > VITRINE.z && crossings > 0) assert.fail(`la caméra ressort de la salle à ${p.toFixed(3)}`);
    prev.copy(pos);
  }
  assert.equal(crossings, 1);
});

test('la séquence se termine au fond de la classe, à hauteur d’homme', () => {
  path.sample(1, pos, target);
  assert.ok(pos.z > CLASSROOM_BACK_Z && pos.z < VITRINE.z, `z = ${pos.z.toFixed(2)}`);
  assert.ok(pos.y > CLASSROOM_FLOOR_Y + 1.2 && pos.y < CLASSROOM_CEILING_Y - 0.5, `y = ${pos.y.toFixed(2)}`);
  assert.ok(target.z < pos.z - 4, 'la caméra doit regarder vers le formateur');
});

// Relevés sur batiment.glb : volumes pleins du rez-de-chaussée et de l'étage (dalle comprise)
const BUILDING_VOLUMES = [
  { name: 'rez-de-chaussée', min: new THREE.Vector3(-6, 0, -4), max: new THREE.Vector3(6, 3.15, 4) },
  { name: 'étage', min: new THREE.Vector3(-6.25, 3.15, -4.25), max: new THREE.Vector3(6.25, 7, 5.1) },
];

test("hors de la salle de cours, la caméra ne traverse jamais les murs ni les dalles du bâtiment", () => {
  // Le bâtiment apparaît à 0,3 ; la vitrine de l'étage est franchie après le plan 04
  for (let p = 0.3; p <= SHOTS.academy[0]; p += 0.002) {
    path.sample(p, pos, target);
    for (const v of BUILDING_VOLUMES) {
      const inside = pos.x > v.min.x && pos.x < v.max.x && pos.y > v.min.y && pos.y < v.max.y && pos.z > v.min.z && pos.z < v.max.z;
      assert.ok(!inside, `p = ${p.toFixed(3)} dans ${v.name} (${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)})`);
    }
  }
});
