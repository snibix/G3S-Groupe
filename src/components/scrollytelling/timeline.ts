// Chorégraphie de la séquence : chaque état visuel est une fonction pure de la progression
// du scroll (0 → 1). Aucun état accumulé : scroll arrière et sauts de chapitre restent exacts.
import { clamp01, smoothstep } from './progress.ts';

// Plage (progression) où l'image affichée est celle de la caméra de surveillance
export const IR_VIEW: readonly [number, number] = [0.345, 0.435];
// Niveau de nuit conservé après la démonstration infrarouge (crépuscule)
export const DUSK_LEVEL = 0.6;

// Demi-largeur du fondu au noir qui encadre l'entrée et la sortie de la vue infrarouge
const BLACKOUT_HALF_WIDTH = 0.012;
// Horloge du HUD : heure de départ et vitesse (secondes affichées par unité de progression)
const HUD_START_SECONDS = 2 * 3600 + 14 * 60 + 37;
const HUD_SECONDS_PER_PROGRESS = 600;
const HUD_RANGE: readonly [number, number] = [0.32, 0.44];

// Monte entre inStart et inEnd, puis redescend entre outStart et outEnd
const pulse = (p: number, inStart: number, inEnd: number, outStart: number, outEnd: number): number =>
  smoothstep(inStart, inEnd, p) * (1 - smoothstep(outStart, outEnd, p));

export const explodeAmount = (p: number): number => pulse(p, 0.08, 0.15, 0.22, 0.28);

export const calloutOpacity = (p: number): number => pulse(p, 0.13, 0.16, 0.2, 0.23);

export function nightAmount(p: number): number {
  if (p <= 0.44) return smoothstep(0.26, 0.32, p);
  return 1 - (1 - DUSK_LEVEL) * smoothstep(0.44, 0.5, p);
}

export const ledGlow = (p: number): number => pulse(p, 0.27, 0.31, 0.46, 0.5);

export const isIrView = (p: number): boolean => p >= IR_VIEW[0] && p < IR_VIEW[1];

export function blackout(p: number): number {
  const bump = (center: number) => 1 - smoothstep(0, BLACKOUT_HALF_WIDTH, Math.abs(p - center));
  return Math.max(bump(IR_VIEW[0]), bump(IR_VIEW[1]));
}

// La berline arrive pendant que la caméra rejoint le plan de l'escorte
export const carArrival = (p: number): number => smoothstep(0.65, 0.74, p);

export function formatHudClock(p: number): string {
  const [start, end] = HUD_RANGE;
  const elapsed = clamp01((p - start) / (end - start)) * (end - start);
  const total = HUD_START_SECONDS + Math.floor(elapsed * HUD_SECONDS_PER_PROGRESS + 1e-9);
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${pad(Math.floor(total / 3600) % 24)}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
}

// Éclairage du monde : noir pendant la démo produit de la caméra, révélé au recul
export const worldReveal = (p: number): number => smoothstep(0.3, 0.5, p);

// Le client et son agent de protection apparaissent quand la berline est garée
export const escortReveal = (p: number): number => smoothstep(0.74, 0.77, p);

// Plans du bâtiment [arrivée, départ] de la caméra (progression). Entre les deux, la caméra
// avance lentement ; le texte de chaque chapitre est calé sur son plan.
export const SHOTS = {
  building: [0.5, 0.5],
  entrance: [0.58, 0.65],
  escort: [0.75, 0.84],
  academy: [0.9, 1],
} as const satisfies Record<string, readonly [number, number]>;
