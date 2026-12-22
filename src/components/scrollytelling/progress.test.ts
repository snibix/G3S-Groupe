import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeChapterIndex, chapterOpacity, rangeFill, type Range } from './progress.ts';
import { CALLOUTS, CHAPTERS } from './chapters.ts';

const RANGES: readonly Range[] = [
  [0, 0.48],
  [0.555, 0.68],
  [0.73, 0.86],
  [0.88, 1],
];

const close = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `attendu ${expected}, obtenu ${actual}`);

test('opacité des chapitres selon leur plage de progression', () => {
  close(chapterOpacity(0, [0, 0.48], true, false), 1);
  close(chapterOpacity(0.48 + 0.16 * 0.15, [0.48, 0.64], false, false), 1);
  close(chapterOpacity(0.3, [0.48, 0.64], false, false), 0);
  close(chapterOpacity(1, [0.8, 1], false, true), 1);
});

test('chapitre actif selon les plages', () => {
  assert.equal(activeChapterIndex(0.3, RANGES), 0);
  assert.equal(activeChapterIndex(0.5, RANGES), 1);
  assert.equal(activeChapterIndex(0.7, RANGES), 2);
  assert.equal(activeChapterIndex(1, RANGES), 3);
  assert.equal(activeChapterIndex(-1, RANGES), 0);
});

test('remplissage du rail au milieu d’une plage', () => {
  close(rangeFill(0.56, [0.48, 0.64]), 0.5);
});

test('les chapitres couvrent la séquence avec les plages prévues', () => {
  assert.deepEqual(
    CHAPTERS.map((c) => c.range),
    RANGES
  );
  assert.deepEqual(
    CHAPTERS.map((c) => c.focus),
    [0, 0.615, 0.795, 0.97]
  );
  assert.deepEqual(CHAPTERS[0].features, CALLOUTS.map((c) => c.label));
  assert.deepEqual(
    CALLOUTS.map((c) => c.label),
    ['Optique 4K', 'Vision nocturne infrarouge', 'Analyse IA embarquée']
  );
});

test("chaque chapitre renvoie vers son pôle sur la page Expertises, quelle que soit la page d'accueil de la visite", () => {
  assert.deepEqual(
    CHAPTERS.map((c) => c.href),
    ['/expertises#electronique', '/expertises#privee', '/expertises#cpo', '/expertises#formation']
  );
});
