// Fonctions pures : progression du scroll (0 → 1) → état visuel de chaque chapitre

// Part du segment consacrée au fondu entrant / sortant
const FADE_RATIO = 0.15;

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

// Transition douce d'Hermite entre edge0 et edge1
export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

// Plage de progression [début, fin] occupée par un chapitre
export type Range = readonly [number, number];

// Position locale (0 → 1, non bornée) de la progression dans une plage
const localProgress = (progress: number, [start, end]: Range): number => (progress - start) / (end - start);

export function chapterOpacity(progress: number, range: Range, isFirst: boolean, isLast: boolean): number {
  const local = localProgress(clamp01(progress), range);
  // Le premier chapitre est déjà visible au départ, le dernier reste visible à la fin
  const fadeIn = isFirst ? (local >= 0 ? 1 : 0) : smoothstep(0, FADE_RATIO, local);
  const fadeOut = isLast ? (local <= 1 ? 1 : 0) : 1 - smoothstep(1 - FADE_RATIO, 1, local);
  return Math.min(fadeIn, fadeOut);
}

// Translation verticale en px : +40 en entrée de plage, -40 en sortie
// (le premier chapitre part de 0, le dernier s'arrête à 0)
export function chapterOffsetY(progress: number, range: Range, isFirst: boolean, isLast: boolean): number {
  const local = clamp01(localProgress(clamp01(progress), range));
  const start = isFirst ? 0 : 40;
  const end = isLast ? 0 : -40;
  return start + (end - start) * local;
}

export function activeChapterIndex(progress: number, ranges: readonly Range[]): number {
  const p = clamp01(progress);
  const index = ranges.findIndex(([, end], i) => p < end || i === ranges.length - 1);
  return Math.max(0, index);
}

// Remplissage (0 → 1) d'un segment du rail de progression
export const rangeFill = (progress: number, range: Range): number => clamp01(localProgress(progress, range));
