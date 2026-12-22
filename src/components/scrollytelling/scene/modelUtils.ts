// Outils communs aux modèles importés : ombres, fondu d'apparition, libération mémoire
import * as THREE from 'three';

const FADE_SECONDS = 0.6;

const materialsOf = (mesh: THREE.Mesh): THREE.Material[] =>
  Array.isArray(mesh.material) ? mesh.material : [mesh.material];

// Exécute fn avec tout le sous-arbre (et ses parents) affiché et sans élimination hors champ
// (rendu de préchauffe), puis restaure l'état d'origine, même en cas d'erreur
export function withEverythingDrawn<T>(root: THREE.Object3D, fn: () => T): T {
  const saved: { obj: THREE.Object3D; visible: boolean; culled: boolean }[] = [];
  for (let ancestor = root.parent; ancestor; ancestor = ancestor.parent) {
    saved.push({ obj: ancestor, visible: ancestor.visible, culled: ancestor.frustumCulled });
    ancestor.visible = true;
  }
  root.traverse((obj) => {
    saved.push({ obj, visible: obj.visible, culled: obj.frustumCulled });
    obj.visible = true;
    obj.frustumCulled = false;
  });
  try {
    return fn();
  } finally {
    for (const { obj, visible, culled } of saved) {
      obj.visible = visible;
      obj.frustumCulled = culled;
    }
  }
}

// Ombres portées et reçues sur tous les maillages opaques
export function enableShadows(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const opaque = materialsOf(obj).every((m) => !m.transparent);
    obj.castShadow = opaque;
    obj.receiveShadow = true;
  });
}

interface FadingMaterial {
  material: THREE.Material;
  opacity: number;
  transparent: boolean;
}

export interface Fader {
  // Démarre le fondu d'un modèle qui vient d'arriver ; résolu une fois ses matériaux restaurés
  add(root: THREE.Object3D, now: number): Promise<void>;
  update(now: number): void;
}

// Fondu d'apparition (temps réel) : opacité 0 → valeur d'origine, puis matériaux restaurés
export function createFader(): Fader {
  const active: { start: number; materials: FadingMaterial[]; done: () => void }[] = [];

  return {
    add(root, now) {
      // Un matériau peut être partagé par plusieurs maillages : on ne mémorise son état d'origine qu'une fois
      const unique = new Set<THREE.Material>();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) materialsOf(obj).forEach((m) => unique.add(m));
      });
      const materials: FadingMaterial[] = [...unique].map((material) => {
        const saved = { material, opacity: material.opacity, transparent: material.transparent };
        material.transparent = true;
        material.opacity = 0;
        return saved;
      });
      return new Promise<void>((done) => active.push({ start: now, materials, done }));
    },
    update(now) {
      for (let i = active.length - 1; i >= 0; i--) {
        const { start, materials, done } = active[i];
        const t = Math.min(1, Math.max(0, (now - start) / FADE_SECONDS));
        for (const m of materials) {
          m.material.opacity = m.opacity * t;
          if (t === 1) m.material.transparent = m.transparent;
        }
        if (t === 1) {
          active.splice(i, 1);
          done();
        }
      }
    },
  };
}

// Libère géométries, matériaux et textures d'une arborescence
export function disposeObject(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      geometries.add(obj.geometry);
      materialsOf(obj).forEach((m) => materials.add(m));
    }
  });
  geometries.forEach((g) => g.dispose());
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) value.dispose();
    }
    material.dispose();
  }
}

// Applique la valeur d'une piste (position, rotation ou échelle) à son nœud
function createTrackSetter(root: THREE.Object3D, trackName: string): ((values: ArrayLike<number>) => void) | null {
  const { nodeName, propertyName } = THREE.PropertyBinding.parseTrackName(trackName);
  const node = nodeName ? THREE.PropertyBinding.findNode(root, nodeName) : root;
  if (!(node instanceof THREE.Object3D)) return null;
  switch (propertyName) {
    case 'position':
      return (values) => node.position.fromArray(Array.from(values));
    case 'quaternion':
      return (values) => node.quaternion.fromArray(Array.from(values));
    case 'scale':
      return (values) => node.scale.fromArray(Array.from(values));
    default:
      return null;
  }
}

// Pose un clip à un instant précis, sans lecteur d'animation : réversible et sans état,
// adapté aux animations pilotées par le scroll (toit, roues)
export function createClipScrubber(root: THREE.Object3D, clip: THREE.AnimationClip): (time: number) => void {
  const channels = clip.tracks.flatMap((track) => {
    const apply = createTrackSetter(root, track.name);
    // Interpolation linéaire (sphérique pour les pistes de rotation, gérée par three)
    return apply ? [{ interpolant: track.InterpolantFactoryMethodLinear(), apply }] : [];
  });
  return (time) => {
    const t = Math.min(Math.max(time, 0), clip.duration);
    for (const { interpolant, apply } of channels) apply(interpolant.evaluate(t));
  };
}

// Opacité d'un modèle pilotée par la progression : invisible à 0, matériaux d'origine à 1
export function createOpacityControl(root: THREE.Object3D): (opacity: number) => void {
  const unique = new Set<THREE.Material>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) materialsOf(obj).forEach((m) => unique.add(m));
  });
  const saved = [...unique].map((material) => ({ material, opacity: material.opacity, transparent: material.transparent }));
  return (opacity) => {
    root.visible = opacity > 0;
    const full = opacity >= 1;
    for (const s of saved) {
      s.material.transparent = full ? s.transparent : true;
      s.material.opacity = full ? s.opacity : s.opacity * opacity;
    }
  };
}
