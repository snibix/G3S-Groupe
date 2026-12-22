import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createFader, withEverythingDrawn } from './modelUtils.ts';

test('le fondu restaure un matériau partagé par plusieurs maillages', () => {
  const shared = new THREE.MeshStandardMaterial({ opacity: 1, transparent: false });
  const root = new THREE.Group();
  root.add(new THREE.Mesh(new THREE.BoxGeometry(), shared), new THREE.Mesh(new THREE.BoxGeometry(), shared));

  const fader = createFader();
  fader.add(root, 0);
  fader.update(0.3);
  assert.ok(shared.opacity > 0 && shared.opacity < 1, `opacité en cours de fondu : ${shared.opacity}`);
  fader.update(5);
  assert.equal(shared.opacity, 1);
  assert.equal(shared.transparent, false);
});

test("le fondu signale la fin de l'apparition, matériaux restaurés", async () => {
  const material = new THREE.MeshStandardMaterial({ opacity: 1, transparent: false });
  const fader = createFader();
  let finished = false;
  const done = fader.add(new THREE.Mesh(new THREE.BoxGeometry(), material), 0).then(() => {
    finished = true;
    assert.equal(material.transparent, false, 'matériau restauré avant le signal');
  });
  fader.update(0.3);
  await Promise.resolve();
  assert.equal(finished, false);
  fader.update(5);
  await done;
  assert.equal(finished, true);
});

test('le fondu conserve la transparence d’origine des vitres', () => {
  const glass = new THREE.MeshStandardMaterial({ opacity: 0.1, transparent: true });
  const root = new THREE.Mesh(new THREE.BoxGeometry(), glass);
  const fader = createFader();
  fader.add(root, 0);
  fader.update(5);
  assert.ok(Math.abs(glass.opacity - 0.1) < 1e-9);
  assert.equal(glass.transparent, true);
});

test("pendant le rendu de préchauffe, tout est affiché et dessiné, puis l'état d'origine revient", () => {
  const root = new THREE.Group();
  const hidden = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
  hidden.visible = false;
  const shown = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
  root.visible = false;
  root.add(hidden, shown);
  // Parent masqué (ex. escorte invisible) : il doit être affiché lui aussi, sinon rien n'est dessiné
  const parent = new THREE.Group();
  parent.visible = false;
  parent.add(root);
  let seen: boolean[] = [];
  withEverythingDrawn(root, () => {
    root.traverse((o) => seen.push(o.visible && !o.frustumCulled));
    assert.ok(parent.visible, 'le parent doit être affiché pendant le rendu');
  });
  assert.deepEqual(seen, [true, true, true]);
  assert.deepEqual([parent.visible, root.visible, hidden.visible, shown.visible], [false, false, false, true]);
  assert.ok(shown.frustumCulled && hidden.frustumCulled);
  seen = [];
  assert.throws(() => withEverythingDrawn(root, () => { throw new Error('rendu impossible'); }));
  assert.deepEqual([root.visible, hidden.visible], [false, false], "l'état revient même en cas d'erreur");
});
