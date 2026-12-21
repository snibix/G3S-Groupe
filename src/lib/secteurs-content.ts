// Contenu éditorial de la page « Nos secteurs ».
// Chaque secteur est présenté comme une fiche de consignes de poste : risques puis dispositif.

export interface Sector {
  // Identifiant utilisé dans l'URL (/secteurs#id)
  id: string;
  name: string;
  examples: string;
  summary: string;
  risks: readonly string[];
  measures: readonly string[];
  // Libellé du bouton d'action, propre au secteur
  ctaLabel: string;
  image: {
    src: string;
    alt: string;
    // Cadrage de la photo dans la fiche
    position?: string;
  };
}

export interface ProcessStep {
  title: string;
  body: string;
}

export const SECTORS: readonly Sector[] = [
  {
    id: 'industrie',
    name: 'Industrie et logistique',
    examples: 'Usines, entrepôts, plateformes logistiques',
    summary:
      'Des sites étendus, ouverts aux camions jour et nuit, qui stockent des marchandises et du matériel de valeur.',
    risks: ['Intrusion sur le périmètre', 'Vol de marchandises et de matériel', 'Incendie', 'Sabotage'],
    measures: [
      'Gardiennage permanent et rondes de surveillance',
      "Contrôle d'accès des véhicules et du personnel",
      'Vidéoprotection périmétrique et intérieure',
      'Sécurité incendie assurée par des agents SSIAP',
    ],
    ctaLabel: 'Demander un audit de votre site industriel',
    image: {
      src: '/secteur/secu-industrie.jpg',
      alt: "Agent de sécurité devant la barrière d'entrée d'une plateforme logistique, camions à quai en arrière-plan",
    },
  },
  {
    id: 'tertiaire',
    name: 'Tertiaire et bureaux',
    examples: 'Sièges sociaux, immeubles de bureaux, coworkings',
    summary:
      "Des lieux de passage où la sécurité doit rester discrète : vos collaborateurs et vos visiteurs doivent d'abord se sentir accueillis.",
    risks: ['Accès non autorisés', 'Vol de matériel et de données', 'Flux de visiteurs et de livraisons'],
    measures: [
      "Agents d'accueil et de filtrage qualifiés",
      "Contrôle d'accès par badge",
      'Gestion des visiteurs et des livraisons',
      "Systèmes d'alarme et télésurveillance",
    ],
    ctaLabel: 'Demander un audit de vos bureaux',
    image: {
      src: '/secteur/bureau-secu.jpg',
      alt: "Agent de sécurité en costume, tablette en main, à l'accueil d'un immeuble de bureaux équipé de portiques",
      position: '45% center',
    },
  },
  {
    id: 'commerce',
    name: 'Commerce et grande distribution',
    examples: 'Grandes surfaces, centres commerciaux, boutiques',
    summary:
      "Un public nombreux, des horaires étendus et de la marchandise en libre accès : la dissuasion compte autant que l'intervention.",
    risks: ['Démarque inconnue', 'Incivilités et agressions', "Pics d'affluence", 'Parkings et zones de livraison'],
    measures: [
      'Agents de prévention des vols et de surveillance',
      'Vidéoprotection avec analyse intelligente',
      'Sécurisation des parkings et des zones de livraison',
      "Intervention rapide en cas d'incident",
    ],
    ctaLabel: 'Demander un audit de votre magasin',
    image: {
      src: '/secteur/supermarcher-securite.jpg',
      alt: "Agent de sécurité posté à l'entrée d'une grande surface, clients et caisses en arrière-plan",
      position: 'center 30%',
    },
  },
  {
    id: 'sante',
    name: 'Santé et établissements publics',
    examples: 'Hôpitaux, cliniques, administrations, écoles',
    summary:
      'Des environnements sensibles, ouverts au public, où la sécurité doit s’exercer avec tact auprès de personnes parfois vulnérables.',
    risks: ['Accès aux zones sensibles', "Situations d'agressivité", 'Urgences et évacuations', 'Incendie en ERP'],
    measures: [
      "Filtrage et contrôle d'accès aux zones sensibles",
      'Rondes de sécurité et gestion des urgences',
      "Gestion des situations d'agressivité",
      'Sécurité incendie conforme aux normes ERP',
    ],
    ctaLabel: 'Demander un audit de votre établissement',
    image: {
      src: '/secteur/secu-hopital.jpg',
      alt: "Agent de sécurité dans le hall d'accueil d'un hôpital, près des urgences et des consultations",
    },
  },
  {
    id: 'evenementiel',
    name: 'Événementiel et culture',
    examples: 'Salons, concerts, festivals, manifestations sportives',
    summary:
      "Un dispositif qui doit être dimensionné à l'avance, puis rester réactif quand des milliers de personnes arrivent en même temps.",
    risks: ['Mouvements de foule', "Objets interdits à l'entrée", 'Accès non contrôlés', 'Incidents entre participants'],
    measures: [
      'Étude de sûreté et plan de sécurité sur mesure',
      'Palpations de sécurité et contrôle des accès',
      'Gestion de la foule et des flux',
      'PC de sécurité mobile et coordination terrain',
    ],
    ctaLabel: 'Demander un audit pour votre événement',
    image: {
      src: '/secteur/secu-even.jpg',
      alt: "Agent de sécurité devant les barrières d'accès d'un salon, visiteurs en file d'attente",
    },
  },
  {
    id: 'residentiel',
    name: 'Résidentiel et haut de gamme',
    examples: 'Propriétés privées, résidences, boutiques de luxe',
    summary:
      'Une présence qui protège sans se faire remarquer, pour des propriétaires et des clients qui attendent une discrétion totale.',
    risks: ['Cambriolage', 'Intrusion sur la propriété', 'Atteinte à la vie privée'],
    measures: [
      'Gardiennage résidentiel',
      'Vidéosurveillance discrète et intégrée',
      'Alarme connectée et domotique de sécurité',
      'Accueil et filtrage des visiteurs',
    ],
    ctaLabel: 'Demander un audit de votre propriété',
    image: {
      src: '/secteur/secu-resident-luxe.jpg',
      alt: "Agent de sécurité devant le portail d'une propriété privée",
    },
  },
];

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    title: 'Visite et audit gratuit',
    body: 'Nous venons sur votre site pour repérer les accès, les points faibles et vos contraintes d’exploitation.',
  },
  {
    title: 'Proposition de dispositif',
    body: "Vous recevez une proposition écrite : nombre d'agents, horaires, équipements et consignes de poste.",
  },
  {
    title: 'Mise en place',
    body: 'Les agents sont formés à vos consignes avant leur prise de poste, et le dispositif démarre à la date convenue.',
  },
  {
    title: 'Suivi et ajustements',
    body: 'Rapports réguliers et points de suivi : le dispositif évolue avec votre activité.',
  },
];
