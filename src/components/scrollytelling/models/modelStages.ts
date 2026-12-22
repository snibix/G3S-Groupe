// Modèles 3D de la séquence et ordre de chargement (fichiers servis depuis public/models)
import type * as THREE from 'three';

export type ModelFile =
  | 'security-camera'
  | 'batiment'
  | 'agent-securite'
  | 'voiture-noire'
  | 'client-costume'
  | 'agent-protection-rapprochee'
  | 'prof'
  | 'eleves';

export type StageId = 'camera' | 'building' | 'escort' | 'academy';

// Seule forme de modèle consommée par la scène (un GLTF y est assignable)
export interface LoadedModel {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}

// Étapes chargées l'une après l'autre, dans l'ordre d'apparition au scroll
export const MODEL_STAGES: readonly { id: StageId; files: readonly ModelFile[] }[] = [
  { id: 'camera', files: ['security-camera'] },
  { id: 'building', files: ['batiment', 'agent-securite'] },
  { id: 'escort', files: ['voiture-noire', 'client-costume', 'agent-protection-rapprochee'] },
  { id: 'academy', files: ['prof', 'eleves'] },
];

// Sans ces modèles la séquence n'a pas de sens : leur échec bascule en version statique
export const FATAL_FILES: readonly ModelFile[] = ['security-camera', 'batiment'];

export const modelUrl = (file: ModelFile): string => `/models/${file}.glb`;
