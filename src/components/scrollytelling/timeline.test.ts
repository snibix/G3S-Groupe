import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  blackout,
  calloutOpacity,
  carArrival,
  escortReveal,
  explodeAmount,
  formatHudClock,
  isIrView,
  ledGlow,
  nightAmount,
  worldReveal,
} from './timeline.ts';

const close = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `attendu ${expected}, obtenu ${actual}`);

test('la caméra se décompose puis se remonte', () => {
  close(explodeAmount(0), 0);
  close(explodeAmount(0.15), 1);
  close(explodeAmount(0.2), 1);
  close(explodeAmount(0.28), 0);
  close(explodeAmount(0.5), 0);
});

test('les étiquettes apparaissent pendant la vue éclatée', () => {
  close(calloutOpacity(0.1), 0);
  close(calloutOpacity(0.18), 1);
  close(calloutOpacity(0.25), 0);
});

test('la nuit tombe puis laisse place au crépuscule', () => {
  close(nightAmount(0.2), 0);
  close(nightAmount(0.32), 1);
  close(nightAmount(0.4), 1);
  close(nightAmount(0.5), 0.6);
  close(nightAmount(1), 0.6);
});

test('les LEDs infrarouges s’allument la nuit uniquement', () => {
  close(ledGlow(0.2), 0);
  close(ledGlow(0.4), 1);
  close(ledGlow(0.5), 0);
});

test('la vue infrarouge couvre la plage prévue', () => {
  assert.equal(isIrView(0.34), false);
  assert.equal(isIrView(0.36), true);
  assert.equal(isIrView(0.43), true);
  assert.equal(isIrView(0.44), false);
});

test('un fondu au noir encadre la vue infrarouge', () => {
  close(blackout(0.345), 1);
  close(blackout(0.435), 1);
  close(blackout(0.3), 0);
  close(blackout(0.39), 0);
});

test('la berline arrive', () => {
  close(carArrival(0.6), 0);
  close(carArrival(0.74), 1);
});

test("l'horloge du HUD défile avec le scroll", () => {
  assert.equal(formatHudClock(0.32), '02:14:37');
  assert.equal(formatHudClock(0.44), '02:15:49');
  assert.equal(formatHudClock(0), '02:14:37');
});

test('le monde reste dans le noir pendant la démo de la caméra', () => {
  close(worldReveal(0.2), 0);
  close(worldReveal(0.5), 1);
  close(worldReveal(1), 1);
});

test("le client et son agent apparaissent une fois la berline garée", () => {
  close(escortReveal(0.7), 0);
  close(escortReveal(0.8), 1);
});

const CURVES = [explodeAmount, calloutOpacity, nightAmount, ledGlow, blackout, carArrival, worldReveal, escortReveal];

test('les courbes ne dépendent que de la progression (scroll arrière exact)', () => {
  for (const curve of CURVES) {
    const first = curve(0.9);
    curve(0.1);
    assert.equal(curve(0.9), first);
  }
});

test('les courbes restent dans [0, 1], même hors plage', () => {
  for (const curve of CURVES) {
    for (const p of [-0.5, 0, 0.5, 1, 1.5]) {
      const v = curve(p);
      assert.ok(v >= 0 && v <= 1, `${curve.name}(${p}) = ${v}`);
    }
  }
});
