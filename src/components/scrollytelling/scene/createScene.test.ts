import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createSceneController } from './createScene.ts';
import type { LoadedModel } from '../models/modelStages.ts';

// Faux modèle de caméra : une seule pièce nommée « lentille »
function fakeCameraModel(): LoadedModel {
  const scene = new THREE.Group();
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial());
  lens.name = 'lentille';
  scene.add(lens);
  return { scene, animations: [] };
}

const lensWorld = (scene: THREE.Scene): THREE.Vector3 => {
  const lens = scene.getObjectByName('lentille');
  assert.ok(lens, 'lentille absente de la scène');
  scene.updateMatrixWorld(true);
  return lens.getWorldPosition(new THREE.Vector3());
};

test('la scène se met à jour sur toute la plage sans aucun modèle chargé', () => {
  const controller = createSceneController();
  for (let p = -0.2; p <= 1.2; p += 0.01) controller.update(p * 10, p);
  controller.dispose();
});

test('les points d’appui existent avant tout chargement', () => {
  const controller = createSceneController();
  assert.ok(controller.anchors.lens instanceof THREE.Vector3);
  assert.ok(controller.anchors.classroom instanceof THREE.Vector3);
  assert.ok(Number.isFinite(controller.anchors.device.length()));
  controller.dispose();
});

test('dispose peut être appelé deux fois', () => {
  const controller = createSceneController();
  controller.dispose();
  controller.dispose();
});

test('une caméra attachée tard se décompose selon la progression courante', () => {
  const controller = createSceneController();
  controller.update(0, 0.9);
  controller.attach('security-camera', fakeCameraModel());
  controller.update(0, 0);
  const rest = lensWorld(controller.scene);
  controller.update(0, 0.15);
  const exploded = lensWorld(controller.scene);
  assert.ok(rest.distanceTo(exploded) > 0.01, 'la lentille aurait dû avancer');
  controller.update(0, 0);
  assert.ok(lensWorld(controller.scene).distanceTo(rest) < 1e-6, 'la lentille doit revenir en place');
  controller.dispose();
});

// Faux bâtiment : un nœud « toit » (fermé au repos) et un clip « Ouverture » qui le soulève de 3 m
function fakeBuildingModel(): LoadedModel {
  const scene = new THREE.Group();
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 1), new THREE.MeshStandardMaterial());
  roof.name = 'toit';
  roof.position.y = 6;
  scene.add(roof);
  const track = new THREE.VectorKeyframeTrack('toit.position', [0, 3], [0, 6, 0, 0, 9, 0]);
  return { scene, animations: [new THREE.AnimationClip('Ouverture', 3, [track])] };
}

test('le bâtiment reste fermé pendant toute la séquence', () => {
  const controller = createSceneController();
  controller.attach('batiment', fakeBuildingModel());
  const roof = controller.scene.getObjectByName('toit');
  assert.ok(roof, 'toit absent');
  for (const p of [0, 0.5, 0.88, 0.95, 1]) {
    controller.update(0, p);
    assert.equal(roof.position.y, 6, `toit déplacé à ${p}`);
  }
  controller.dispose();
});

const fakeModel = (): LoadedModel => {
  const scene = new THREE.Group();
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));
  return { scene, animations: [] };
};

test('pendant la démo produit, seule la caméra est visible', () => {
  const controller = createSceneController();
  controller.attach('security-camera', fakeCameraModel());
  const building = fakeModel();
  controller.attach('batiment', building);
  controller.update(0, 0.1);
  assert.equal(building.scene.visible, false);
  controller.update(0, 0.6);
  assert.equal(building.scene.visible, true);
  controller.dispose();
});

test("le client et son agent n'apparaissent qu'à l'arrivée de la berline", () => {
  const controller = createSceneController();
  const client = fakeModel();
  controller.attach('client-costume', client);
  controller.update(0, 0.6);
  assert.equal(client.scene.visible, false);
  controller.update(0, 0.9);
  assert.equal(client.scene.visible, true);
  controller.update(0, 0.6);
  assert.equal(client.scene.visible, false);
  controller.dispose();
});

test("l'étiquette d'une pièce est accrochée au centre visible de la pièce", () => {
  const controller = createSceneController();
  const scene = new THREE.Group();
  // Pièce dont l'origine est loin de sa géométrie (cas des modèles exportés)
  const geometry = new THREE.BoxGeometry(0.1, 0.1, 0.1).translate(0.5, -0.4, 0.3);
  const lens = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
  lens.name = 'lentille';
  scene.add(lens);
  controller.attach('security-camera', { scene, animations: [] });
  controller.update(0, 0);
  controller.scene.updateMatrixWorld(true);
  const label = controller.overlayTargets.callouts.optics.getWorldPosition(new THREE.Vector3());
  const center = new THREE.Box3().setFromObject(lens).getCenter(new THREE.Vector3());
  assert.ok(label.distanceTo(center) < 1e-6, `écart ${label.distanceTo(center)}`);
  controller.dispose();
});

test("attach renvoie l'objet réellement ajouté à la scène, avec tous les maillages du modèle", () => {
  const controller = createSceneController();
  const scene = new THREE.Group();
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial());
  lens.name = 'lentille';
  scene.add(lens);
  const attached = controller.attach('security-camera', { scene, animations: [] });
  assert.ok(attached, 'objet attaché absent');
  const { root } = attached;
  assert.equal(root.parent, controller.scene);
  let meshes = 0;
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) meshes++;
  });
  assert.equal(meshes, 1);
  controller.dispose();
  assert.equal(controller.attach('batiment', fakeBuildingModel()), null, 'après libération, rien n’est attaché');
});

test("un modèle masqué à son arrivée n'a pas de fondu : ses matériaux sont déjà dans leur état final", async () => {
  const controller = createSceneController();
  controller.update(0, 0);
  const model = fakeBuildingModel();
  const roof = model.scene.getObjectByName('toit');
  assert.ok(roof instanceof THREE.Mesh);
  const material = roof.material;
  assert.ok(material instanceof THREE.MeshStandardMaterial);
  const attached = controller.attach('batiment', model);
  assert.ok(attached);
  assert.equal(attached.root.visible, false, 'le décor est masqué pendant la démo produit');
  assert.equal(material.transparent, false);
  assert.equal(material.opacity, 1);
  await attached.settled;
  controller.dispose();
});

test("un modèle visible à son arrivée n'est prêt qu'à la fin de son fondu", async () => {
  const controller = createSceneController();
  controller.update(0, 0);
  const attached = controller.attach('security-camera', fakeCameraModel());
  assert.ok(attached);
  let settled = false;
  void attached.settled.then(() => {
    settled = true;
  });
  await Promise.resolve();
  assert.equal(settled, false, 'encore en fondu');
  controller.update(5, 0);
  await attached.settled;
  controller.dispose();
});

test("sans fondu demandé (section hors écran), un modèle visible est prêt tout de suite", async () => {
  const controller = createSceneController();
  controller.update(0, 0);
  const model = fakeCameraModel();
  const materials: THREE.Material[] = [];
  model.scene.traverse((o) => {
    if (o instanceof THREE.Mesh) materials.push(o.material);
  });
  const attached = controller.attach('security-camera', model, { fade: false });
  assert.ok(attached);
  assert.ok(materials.length > 0 && materials.every((m) => !m.transparent && m.opacity === 1));
  await attached.settled;
  controller.dispose();
});
