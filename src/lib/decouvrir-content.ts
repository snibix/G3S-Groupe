// Contenu éditorial de la page « Découvrir G3S ».
// Centralisé ici pour séparer les données de la présentation.

export interface KeyFact {
  value: string;
  label: string;
}

export interface LogbookEntry {
  id: string;
  date: string;
  // Version courte affichée en grand dans la colonne fixe
  shortDate?: string;
  title: string;
  body: string;
  planned?: boolean;
}

export interface CompanyValue {
  name: string;
  meaning: string;
}

export type CommitmentIcon = 'agents' | 'coordination' | 'privacy' | 'people' | 'technology' | 'compliance';

export interface Commitment {
  icon: CommitmentIcon;
  title: string;
  body: string;
}

export interface Accreditation {
  acronym: string;
  name: string;
  body: string;
}

export interface Department {
  code: string;
  name: string;
  note?: string;
}

export const KEY_FACTS: readonly KeyFact[] = [
  { value: '50+', label: "agents d'intervention" },
  { value: '290+', label: 'sites sécurisés' },
  { value: '6j/7', label: 'agents sur le terrain' },
];

export const LOGBOOK_ENTRIES: readonly LogbookEntry[] = [
  {
    id: 'creation',
    date: '2023',
    title: 'Création de G3S',
    body: 'Fondation de la société à Forbach, avec une première équipe opérationnelle de six salariés.',
  },
  {
    id: 'expansion',
    date: '2024 – 2025',
    shortDate: '2024–25',
    title: 'Expansion régionale',
    body: "Le chiffre d'affaires atteint 2 millions d'euros. G3S intervient dans tout le Grand Est et accompagne des clients à l'échelle nationale.",
  },
  {
    id: 'formation',
    date: '2026',
    title: 'Ouverture du centre de formation',
    body: "Notre propre centre de formation pour adultes forme les agents de demain et assure la montée en compétence continue des équipes en poste.",
  },
  {
    id: 'equipes',
    date: '2026',
    title: 'Une direction structurée',
    body: "Arrivée d'une équipe commerciale, d'un chef de groupe, d'une directrice d'exploitation et d'un informaticien pour accompagner la croissance.",
  },
  {
    id: 'cpo',
    date: '2027',
    title: 'Lancement de la protection rapprochée',
    body: 'Création d’une société dédiée à la protection rapprochée (CPO), pour étendre nos missions à la sécurité des personnes.',
    planned: true,
  },
];

export const MISSION_STATEMENT =
  'Protéger les biens, les personnes et les données de nos clients avec des dispositifs sur mesure, qui allient rigueur de terrain et technologie.';

export const VISION_STATEMENT =
  "Devenir la référence de la sécurité privée dans le Grand Est, reconnue pour la fiabilité de ses équipes et sa capacité à innover.";

export const COMPANY_VALUES: readonly CompanyValue[] = [
  { name: 'Intégrité', meaning: 'Des rapports exacts, même quand ils ne nous arrangent pas.' },
  { name: 'Réactivité', meaning: 'Une consigne qui évolue est relayée aux agents sans attendre.' },
  { name: 'Discrétion', meaning: 'Ce que nos agents voient sur site reste sur site.' },
  { name: 'Professionnalisme', meaning: 'Tenue, ponctualité, rapports : le détail fait la sécurité.' },
];

export const COMMITMENTS: readonly Commitment[] = [
  {
    icon: 'agents',
    title: 'Des agents qualifiés',
    body: 'Recrutement exigeant, carte professionnelle CNAPS pour chaque agent et formation continue dans notre propre centre.',
  },
  {
    icon: 'coordination',
    title: 'Une coordination sans interruption',
    body: 'Le PC de sécurité de notre partenaire 5 sur 5 Sécurité coordonne les interventions et relaie chaque alerte à nos équipes.',
  },
  {
    icon: 'privacy',
    title: 'Une confidentialité stricte',
    body: 'Chaque agent est tenu au secret professionnel. Plans, accès et consignes de nos clients ne sortent jamais du dispositif.',
  },
  {
    icon: 'people',
    title: 'Des équipes suivies',
    body: 'Accompagnement de carrière et encadrement de proximité : des agents qui restent sont des agents qui connaissent votre site.',
  },
  {
    icon: 'technology',
    title: 'La technologie au service du terrain',
    body: 'Vidéoprotection intelligente, objets connectés et outils numériques pour voir plus loin que la ronde.',
  },
  {
    icon: 'compliance',
    title: 'Un cadre légal respecté',
    body: 'Autorisation CNAPS, conformité RGPD et respect du Livre VI du Code de la sécurité intérieure.',
  },
];

export const ACCREDITATIONS: readonly Accreditation[] = [
  {
    acronym: 'CNAPS',
    name: "Autorisation d'exercer",
    body: 'Délivrée par le Conseil national des activités privées de sécurité. Chaque agent détient sa carte professionnelle.',
  },
  {
    acronym: 'SSIAP',
    name: 'Sécurité incendie',
    body: "Nos agents qualifiés assurent la prévention incendie et l'assistance aux personnes dans les établissements recevant du public.",
  },
  {
    acronym: 'CQP APS',
    name: 'Qualification métier',
    body: "Le certificat d'agent de prévention et de sécurité, socle de toutes nos missions de surveillance.",
  },
  {
    acronym: 'RGPD',
    name: 'Protection des données',
    body: 'Images de vidéoprotection et données clients traitées dans le respect du règlement européen.',
  },
];

export const HEADQUARTERS = {
  street: '2 Rue des Charrons',
  postalCode: '57600',
  city: 'Forbach',
  mapsQuery: '2 Rue des Charrons, 57600 Forbach',
} as const;

export const DEPARTMENTS: readonly Department[] = [
  { code: '57', name: 'Moselle', note: 'Siège social' },
  { code: '54', name: 'Meurthe-et-Moselle' },
  { code: '67', name: 'Bas-Rhin' },
  { code: '68', name: 'Haut-Rhin' },
];

export const PHONE = {
  display: '06 85 64 12 67',
  href: 'tel:+33685641267',
} as const;
