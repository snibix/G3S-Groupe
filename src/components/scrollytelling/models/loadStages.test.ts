import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadStages } from './loadStages.ts';
import { MODEL_STAGES, modelUrl, type ModelFile } from './modelStages.ts';

interface FakeModel {
  url: string;
  disposed: boolean;
}

// Faux chargeur : chaque URL renvoie une promesse que le test résout ou rejette à la main
function createFakeLoader() {
  const pending = new Map<string, { resolve: (m: FakeModel) => void; reject: (e: Error) => void }>();
  const load = (url: string) =>
    new Promise<FakeModel>((resolve, reject) => {
      pending.set(url, { resolve, reject });
    });
  const settle = async (file: ModelFile, fail = false) => {
    // Laisse le temps à loadStages de lancer les requêtes de l'étape en cours
    for (let i = 0; i < 10 && !pending.has(modelUrl(file)); i++) await new Promise((r) => setTimeout(r, 0));
    const entry = pending.get(modelUrl(file));
    assert.ok(entry, `aucune requête pour ${file}`);
    if (fail) entry.reject(new Error(`404 ${file}`));
    else entry.resolve({ url: modelUrl(file), disposed: false });
  };
  return { load, settle, requested: () => [...pending.keys()] };
}

const ALL_FILES = MODEL_STAGES.flatMap((s) => s.files);

async function settleAll(loader: ReturnType<typeof createFakeLoader>, failing: ModelFile[] = []) {
  for (const file of ALL_FILES) await loader.settle(file, failing.includes(file));
}

test('les étapes se chargent dans l’ordre, caméra en premier', async () => {
  const loader = createFakeLoader();
  const received: ModelFile[] = [];
  const run = loadStages(loader.load, {
    onModel: (file) => received.push(file),
    onFatal: () => assert.fail('aucune erreur attendue'),
    dispose: () => undefined,
  });
  await settleAll(loader);
  await run.done;
  assert.equal(received[0], 'security-camera');
  const index = (f: ModelFile) => received.indexOf(f);
  assert.ok(index('batiment') < index('voiture-noire'));
  assert.ok(index('agent-securite') < index('client-costume'));
  assert.ok(index('agent-protection-rapprochee') < index('prof'));
  assert.equal(received.length, ALL_FILES.length);
});

test('un échec non bloquant (voiture) laisse charger le reste', async () => {
  const loader = createFakeLoader();
  const received: ModelFile[] = [];
  const run = loadStages(loader.load, {
    onModel: (file) => received.push(file),
    onFatal: () => assert.fail('la voiture ne doit pas être bloquante'),
    dispose: () => undefined,
  });
  await settleAll(loader, ['voiture-noire']);
  await run.done;
  assert.equal(received.length, ALL_FILES.length - 1);
  assert.ok(!received.includes('voiture-noire'));
  assert.ok(received.includes('eleves'));
});

test('un échec du bâtiment est fatal et arrête le chargement', async () => {
  const loader = createFakeLoader();
  const fatal: ModelFile[] = [];
  const run = loadStages(loader.load, {
    onModel: () => undefined,
    onFatal: (file) => fatal.push(file),
    dispose: () => undefined,
  });
  await loader.settle('security-camera');
  await loader.settle('batiment', true);
  await loader.settle('agent-securite');
  await run.done;
  assert.deepEqual(fatal, ['batiment']);
  assert.ok(!loader.requested().includes(modelUrl('voiture-noire')));
  assert.ok(!loader.requested().includes(modelUrl('eleves')));
});

test('après cancel, les modèles reçus sont libérés et jamais ajoutés', async () => {
  const loader = createFakeLoader();
  const received: ModelFile[] = [];
  const disposed: string[] = [];
  const run = loadStages(loader.load, {
    onModel: (file) => received.push(file),
    onFatal: () => assert.fail('aucune erreur attendue'),
    dispose: (model) => disposed.push(model.url),
  });
  await loader.settle('security-camera');
  await loader.settle('batiment');
  await loader.settle('agent-securite');
  await loader.settle('voiture-noire');
  run.cancel();
  await loader.settle('client-costume');
  await loader.settle('agent-protection-rapprochee');
  await run.done;
  assert.ok(!received.includes('client-costume'));
  assert.ok(!received.includes('agent-protection-rapprochee'));
  assert.ok(disposed.includes(modelUrl('client-costume')));
  assert.ok(disposed.includes(modelUrl('agent-protection-rapprochee')));
  assert.ok(!loader.requested().includes(modelUrl('prof')));
});

test("un modèle indispensable qui ne s'intègre pas dans la scène est traité comme un échec fatal", async () => {
  const loader = createFakeLoader();
  const fatal: ModelFile[] = [];
  const disposed: string[] = [];
  const run = loadStages(loader.load, {
    onModel: (file) => {
      if (file === 'security-camera') throw new Error('modèle corrompu');
    },
    onFatal: (file) => fatal.push(file),
    dispose: (model) => disposed.push(model.url),
  });
  await loader.settle('security-camera');
  await run.done;
  assert.deepEqual(fatal, ['security-camera']);
  assert.ok(disposed.includes(modelUrl('security-camera')));
  assert.ok(!loader.requested().includes(modelUrl('batiment')));
});

test("un modèle secondaire qui ne s'intègre pas est libéré sans bloquer la suite", async () => {
  const loader = createFakeLoader();
  const received: ModelFile[] = [];
  const disposed: string[] = [];
  const run = loadStages(loader.load, {
    onModel: (file) => {
      if (file === 'prof') throw new Error('modèle corrompu');
      received.push(file);
    },
    onFatal: () => assert.fail('le prof ne doit pas être bloquant'),
    dispose: (model) => disposed.push(model.url),
  });
  await settleAll(loader);
  await run.done;
  assert.ok(disposed.includes(modelUrl('prof')));
  assert.ok(received.includes('eleves'));
});
