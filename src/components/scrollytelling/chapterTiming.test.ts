import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createCameraPath } from './cameraPath.ts';
import { CHAPTERS } from './chapters.ts';
import { chapterOpacity } from './progress.ts';
import { SHOTS } from './timeline.ts';
import { computeAnchors } from './scene/layout.ts';

const path = createCameraPath(computeAnchors());
const cameraAt = (p: number): THREE.Vector3 => {
  const pos = new THREE.Vector3();
  path.sample(p, pos, new THREE.Vector3());
  return pos;
};

// Chapitres 02 → 04 : plan quitté juste avant, plan du chapitre, arrivée sur le plan suivant
const PLANS = [
  { index: 1, from: SHOTS.building[1], shot: SHOTS.entrance, next: SHOTS.escort[0] },
  { index: 2, from: SHOTS.entrance[1], shot: SHOTS.escort, next: SHOTS.academy[0] },
  { index: 3, from: SHOTS.escort[1], shot: SHOTS.academy, next: null },
];
// Part maximale d'un trajet de caméra pendant laquelle un texte peut être visible hors de son plan
const MAX_TRAVEL_SHARE = 0.25;
const share = (a: number, b: number, total: number) => `${Math.round((a / b) * 100)} % (total ${total})`;

test("le texte d'un chapitre n'apparaît qu'une fois la caméra presque arrivée sur son plan", () => {
  for (const { index, from, shot } of PLANS) {
    const [start] = CHAPTERS[index].range;
    const travel = cameraAt(from).distanceTo(cameraAt(shot[0]));
    const remaining = cameraAt(start).distanceTo(cameraAt(shot[0]));
    assert.ok(remaining <= MAX_TRAVEL_SHARE * travel, `chapitre ${index + 1} : reste ${share(remaining, travel, travel)}`);
  }
});

test('le texte disparaît peu après que la caméra a quitté le plan', () => {
  for (const { index, shot, next } of PLANS) {
    if (next === null) continue;
    const [, end] = CHAPTERS[index].range;
    const travel = cameraAt(shot[1]).distanceTo(cameraAt(next));
    const gone = cameraAt(end).distanceTo(cameraAt(shot[1]));
    assert.ok(gone <= MAX_TRAVEL_SHARE * travel, `chapitre ${index + 1} : déjà ${share(gone, travel, travel)}`);
  }
});

test('le texte reste entièrement visible pendant tout le plan, cible du rail comprise', () => {
  for (const { index, shot } of PLANS) {
    const { range, focus } = CHAPTERS[index];
    const isLast = index === CHAPTERS.length - 1;
    for (let p = shot[0]; p <= shot[1] + 1e-9; p += 0.005) {
      assert.equal(chapterOpacity(p, range, false, isLast), 1, `chapitre ${index + 1} à ${p.toFixed(3)}`);
    }
    assert.ok(focus >= shot[0] && focus <= shot[1], `cible du chapitre ${index + 1} hors du plan`);
  }
});

test("la caméra marque une pause sur les plans de l'entrée et de l'escorte", () => {
  for (const shot of [SHOTS.entrance, SHOTS.escort]) {
    const origin = cameraAt(shot[0]);
    for (let p = shot[0]; p <= shot[1]; p += 0.005) {
      assert.ok(cameraAt(p).distanceTo(origin) < 1, `déplacement ${cameraAt(p).distanceTo(origin).toFixed(2)} m à ${p.toFixed(3)}`);
    }
  }
});
