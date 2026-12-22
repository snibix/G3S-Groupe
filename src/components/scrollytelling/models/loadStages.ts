// Chargement des modèles par étapes successives, fichiers d'une même étape en parallèle
import { FATAL_FILES, MODEL_STAGES, modelUrl, type ModelFile } from './modelStages.ts';

export interface StageCallbacks<T> {
  // Modèle prêt : appelé dès son arrivée, sans attendre le reste de l'étape
  onModel(file: ModelFile, model: T): void;
  // Échec d'un modèle indispensable : le chargement s'arrête
  onFatal(file: ModelFile, error: unknown): void;
  // Libère un modèle arrivé après l'arrêt (démontage ou échec fatal)
  dispose(model: T): void;
}

export interface StageRun {
  cancel(): void;
  done: Promise<void>;
}

export function loadStages<T>(load: (url: string) => Promise<T>, callbacks: StageCallbacks<T>): StageRun {
  let stopped = false;

  // Échec d'un modèle (téléchargement ou intégration) : fatal pour les indispensables,
  // ignoré pour les autres (la séquence continue sans lui)
  const fail = (file: ModelFile, error: unknown) => {
    if (stopped || !FATAL_FILES.includes(file)) return;
    stopped = true;
    callbacks.onFatal(file, error);
  };

  const loadFile = async (file: ModelFile): Promise<void> => {
    let model: T;
    try {
      model = await load(modelUrl(file));
    } catch (error) {
      fail(file, error);
      return;
    }
    if (stopped) {
      callbacks.dispose(model);
      return;
    }
    try {
      callbacks.onModel(file, model);
    } catch (error) {
      callbacks.dispose(model);
      fail(file, error);
    }
  };

  const run = async (): Promise<void> => {
    for (const stage of MODEL_STAGES) {
      if (stopped) return;
      await Promise.all(stage.files.map(loadFile));
    }
  };

  return {
    cancel: () => {
      stopped = true;
    },
    done: run(),
  };
}
