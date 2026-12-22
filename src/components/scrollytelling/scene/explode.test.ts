import { test } from 'node:test';
import assert from 'node:assert/strict';
import { explodeOffset } from './explode.ts';

test("les pièces avant s'écartent d'autant plus qu'elles sont devant", () => {
  assert.ok(explodeOffset('lentille', 1) > explodeOffset('vitre', 1));
  assert.ok(explodeOffset('vitre', 1) > explodeOffset('facade', 1));
  assert.ok(explodeOffset('facade', 1) > 0);
});

test('les pièces de fixation reculent dans le sens opposé', () => {
  assert.ok(explodeOffset('platine', 1) < 0);
});

test("l'écartement est proportionnel à la décomposition", () => {
  assert.equal(explodeOffset('lentille', 0), 0);
  assert.ok(Math.abs(explodeOffset('lentille', 0.5) - 0.85) < 1e-9);
});

test('une pièce inconnue ne bouge pas', () => {
  assert.equal(explodeOffset('inconnu', 1), 0);
});
