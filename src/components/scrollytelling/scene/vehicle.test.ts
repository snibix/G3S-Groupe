import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carTransform } from './vehicle.ts';
import { CAR_PARKED, CAR_START_X } from './layout.ts';

test('la berline part de la droite et finit garée', () => {
  assert.equal(carTransform(0.6).x, CAR_START_X);
  assert.ok(Math.abs(carTransform(0.74).x - CAR_PARKED.x) < 1e-9);
  assert.deepEqual(carTransform(1), carTransform(0.8));
});

test('les roues tournent selon la distance parcourue', () => {
  assert.equal(carTransform(0.64).wheelTurns, 0);
  const mid = carTransform(0.69).wheelTurns;
  const end = carTransform(0.74).wheelTurns;
  assert.ok(mid > 0 && end > mid);
  const distance = CAR_START_X - CAR_PARKED.x;
  assert.ok(Math.abs(end - distance / (Math.PI * 0.69)) < 1e-9);
});

// Relevés sur batiment.glb et voiture-noire.glb (mètres)
// Bornes lumineuses du parvis : centres en x et z, rayon de 0,06 m
const BOLLARDS = [0.2, 3.8].flatMap((x) => [7.0, 8.8].map((z) => ({ x, z })));
const BOLLARD_RADIUS = 0.06;
// Berline tournée vers -X : longueur 5,12 m le long de x, largeur 2,24 m (rétroviseurs) le long de z
const CAR_HALF_LENGTH = 2.56;
const CAR_HALF_WIDTH = 1.12;
// Marge visible entre la carrosserie et une borne
const CLEARANCE = 0.3;

test("la berline ne frôle aucune borne lumineuse du parvis, pendant l'arrivée comme garée", () => {
  for (let p = 0.6; p <= 0.8; p += 0.002) {
    const { x } = carTransform(p);
    for (const b of BOLLARDS) {
      const overlapsX = Math.abs(b.x - x) < CAR_HALF_LENGTH + BOLLARD_RADIUS + CLEARANCE;
      const overlapsZ = Math.abs(b.z - CAR_PARKED.z) < CAR_HALF_WIDTH + BOLLARD_RADIUS + CLEARANCE;
      assert.ok(!(overlapsX && overlapsZ), `p = ${p.toFixed(3)}, borne (${b.x}, ${b.z})`);
    }
  }
});
