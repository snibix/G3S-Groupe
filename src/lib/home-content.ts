// Contenu éditorial de la page d'accueil.
import type { ContactSubject } from '@/lib/contact-schema';

export interface Service {
  id: string;
  name: string;
  body: string;
  href: string;
  image: { src: string; alt: string };
}

// Besoins proposés dans la demande express du hero
export const QUICK_NEEDS: readonly { value: ContactSubject; label: string }[] = [
  { value: 'gardiennage', label: 'Gardiennage' },
  { value: 'electronique', label: 'Vidéosurveillance, alarme' },
  { value: 'incendie', label: 'Sécurité incendie' },
  { value: 'protection', label: 'Protection rapprochée' },
  { value: 'audit', label: 'Audit de sécurité' },
];

export const SERVICES: readonly Service[] = [
  {
    id: 'privee',
    name: 'Sécurité privée',
    body: 'Gardiennage, accueil et filtrage, rondes de nuit, agents SSIAP pour la sécurité incendie.',
    href: '/expertises#privee',
    image: { src: '/securite-privé.jpg', alt: 'Agents de sécurité G3S devant un immeuble de bureaux' },
  },
  {
    id: 'electronique',
    name: 'Sécurité électronique',
    body: 'Vidéosurveillance, alarmes anti-intrusion et contrôle d’accès : installation et maintenance.',
    href: '/expertises#electronique',
    image: { src: '/img-ajax.jpg', alt: 'Caméra de vidéosurveillance installée par G3S' },
  },
  {
    id: 'cpo',
    name: 'Protection rapprochée',
    body: 'Accompagnement de dirigeants et de personnalités, déplacements et événements sensibles.',
    href: '/expertises#cpo',
    image: { src: '/secu-privé.jpg', alt: 'Deux agents de protection rapprochée à côté d’un véhicule' },
  },
  {
    id: 'formation',
    name: 'Formation',
    body: 'Notre centre de formation ouvre bientôt : CQP APS, SST et habilitations, conformes au CNAPS.',
    href: '/expertises#formation',
    image: { src: '/img-secu-formation.png', alt: 'Session de formation aux métiers de la sécurité' },
  },
  {
    id: 'numerique',
    name: 'Solutions numériques',
    body: 'Cybersécurité, plateformes de pilotage et analyse vidéo pour vos dispositifs de sécurité.',
    href: '/expertises#numerique',
    image: { src: '/solution-num.jpg', alt: 'Poste de supervision numérique' },
  },
];
