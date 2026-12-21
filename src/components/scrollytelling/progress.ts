// Fonctions pures : progression du scroll (0 → 1) → état visuel de chaque chapitre

// Part du segment consacrée au fondu entrant / sortant
const FADE_RATIO = 0.15;

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

// Transition douce d'Hermite entre edge0 et edge1
export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

// Position locale (0 → 1) de la progression dans le segment du chapitre
const localProgress = (progress: number, index: number, count: number): number =>
  progress * count - index;

export function chapterOpacity(progress: number, index: number, count: number): number {
  const local = localProgress(clamp01(progress), index, count);
  // Le premier chapitre est déjà visible au départ, le dernier reste visible à la fin
  const fadeIn = index === 0 ? 1 : smoothstep(0, FADE_RATIO, local);
  const fadeOut = index === count - 1 ? 1 : 1 - smoothstep(1 - FADE_RATIO, 1, local);
  return Math.min(fadeIn, fadeOut);
}

// Translation verticale en px : +40 en entrée de segment, -40 en sortie
// (le premier chapitre part de 0, le dernier s'arrête à 0)
export function chapterOffsetY(progress: number, index: number, count: number): number {
  const local = clamp01(localProgress(clamp01(progress), index, count));
  const start = index === 0 ? 0 : 40;
  const end = index === count - 1 ? 0 : -40;
  return start + (end - start) * local;
}

export function activeChapterIndex(progress: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor(clamp01(progress) * count)));
}
