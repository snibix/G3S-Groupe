// Données des 4 chapitres du plan-séquence 3D (ordre = ordre du scroll)
import type { Range } from './progress.ts';

export type CalloutId = 'optics' | 'infrared' | 'ai';

// Étiquettes de la vue éclatée : argument commercial + pièce du modèle à laquelle elles sont reliées
export const CALLOUTS: readonly { id: CalloutId; label: string; part: string }[] = [
  { id: 'optics', label: 'Optique 4K', part: 'lentille' },
  { id: 'infrared', label: 'Vision nocturne infrarouge', part: 'led_ir' },
  { id: 'ai', label: 'Analyse IA embarquée', part: 'corps' },
];
export type ChapterId = 'electronique' | 'privee' | 'cpo' | 'formation';

export interface Chapter {
  id: ChapterId;
  number: string;
  eyebrow: string;
  headline: string;
  body: string;
  accent: string;
  badge?: string;
  href: string;
  // Plage de progression pendant laquelle le chapitre est affiché
  range: Range;
  // Progression (0 → 1) où le chapitre est cadré au mieux par la caméra
  focus: number;
  // Points forts lus par les lecteurs d'écran (à l'écran : étiquettes de la vue éclatée)
  features?: readonly string[];
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'electronique',
    number: '01',
    eyebrow: 'Sécurité Électronique',
    headline: 'Rien ne lui échappe.',
    body: 'Caméras Ajax 4K, analyse IA et télésurveillance 24/7.',
    accent: '#38bdf8',
    href: '/expertises#electronique',
    range: [0, 0.48],
    focus: 0,
    features: CALLOUTS.map((c) => c.label),
  },
  {
    id: 'privee',
    number: '02',
    eyebrow: 'Sécurité Privée',
    headline: 'Une présence qui dissuade.',
    body: "Agents qualifiés, contrôle d'accès et rondes de prévention.",
    accent: '#60a5fa',
    href: '/expertises#privee',
    range: [0.555, 0.68],
    focus: 0.615,
  },
  {
    id: 'cpo',
    number: '03',
    eyebrow: 'Protection Rapprochée',
    headline: "Au plus près de l'essentiel.",
    body: 'Escorte VIP et bodyguards formés aux standards internationaux.',
    accent: '#cbd5e1',
    badge: 'Prochainement',
    href: '/expertises#cpo',
    range: [0.73, 0.86],
    focus: 0.795,
  },
  {
    id: 'formation',
    number: '04',
    eyebrow: 'G3S Academy',
    headline: 'Former ceux qui protègent.',
    body: 'CQP APS, MAC, SST : formations certifiantes CNAPS.',
    accent: '#fbbf24',
    badge: 'Prochainement',
    href: '/expertises#formation',
    range: [0.88, 1],
    // Juste avant la fin : la séquence reste épinglée à l'arrivée
    focus: 0.97,
  },
];
