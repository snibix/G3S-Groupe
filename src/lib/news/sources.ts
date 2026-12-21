// Flux RSS agrégés par la page « Actualités ».

export const NEWS_SOURCE_IDS = ['certfr', 'zataz', 'lmi'] as const;
export type NewsSourceId = (typeof NEWS_SOURCE_IDS)[number];

export interface NewsSource {
  id: NewsSourceId;
  name: string;
  description: string;
  feedUrl: string;
  homepage: string;
  // Le CERT-FR ne publie que des dates (sans heure) : on n'affiche pas d'heure
  hasTime: boolean;
}

export const NEWS_SOURCES: Record<NewsSourceId, NewsSource> = {
  certfr: {
    id: 'certfr',
    name: 'CERT-FR',
    description: "Centre gouvernemental de veille, d'alerte et de réponse aux attaques informatiques",
    feedUrl: 'https://www.cert.ssi.gouv.fr/feed/',
    homepage: 'https://www.cert.ssi.gouv.fr/',
    hasTime: false,
  },
  zataz: {
    id: 'zataz',
    name: 'Zataz',
    description: 'Actualité de la cybercriminalité et des fuites de données',
    feedUrl: 'https://www.zataz.com/feed/',
    homepage: 'https://www.zataz.com/',
    hasTime: true,
  },
  lmi: {
    id: 'lmi',
    name: 'Le Monde Informatique',
    description: 'Rubrique cybersécurité et conformité',
    feedUrl: 'https://www.lemondeinformatique.fr/flux-rss/thematique/securite/rss.xml',
    homepage: 'https://www.lemondeinformatique.fr/cybersecurite-conformite/',
    hasTime: true,
  },
};

// Durée de mise en cache des flux et de la page (en secondes)
export const NEWS_REVALIDATE_SECONDS = 3600;
