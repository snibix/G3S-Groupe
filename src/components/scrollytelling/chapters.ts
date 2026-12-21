// Données des 4 chapitres du plan-séquence 3D (ordre = ordre du scroll)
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
  // Progression (0 → 1) où le chapitre est cadré au mieux par la caméra
  focus: number;
}

export const CHAPTERS: readonly Chapter[] = [
  {
    id: 'electronique',
    number: '01',
    eyebrow: 'Sécurité Électronique',
    headline: 'Rien ne lui échappe.',
    body: 'Caméras Ajax 4K, analyse IA et télésurveillance 24/7.',
    accent: '#38bdf8',
    href: '#electronique',
    focus: 0,
  },
  {
    id: 'privee',
    number: '02',
    eyebrow: 'Sécurité Privée',
    headline: 'Une présence qui dissuade.',
    body: "Agents qualifiés, contrôle d'accès et rondes de prévention.",
    accent: '#60a5fa',
    href: '#privee',
    focus: 0.36,
  },
  {
    id: 'cpo',
    number: '03',
    eyebrow: 'Protection Rapprochée',
    headline: "Au plus près de l'essentiel.",
    body: 'Escorte VIP et bodyguards formés aux standards internationaux.',
    accent: '#cbd5e1',
    badge: 'Prochainement',
    href: '#cpo',
    focus: 0.6,
  },
  {
    id: 'formation',
    number: '04',
    eyebrow: 'G3S Academy',
    headline: 'Former ceux qui protègent.',
    body: 'CQP APS, MAC, SST : formations certifiantes CNAPS.',
    accent: '#fbbf24',
    badge: 'Prochainement',
    href: '#formation',
    focus: 1,
  },
];
