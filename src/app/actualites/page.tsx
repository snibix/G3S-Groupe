import type { Metadata } from 'next';
import { getNewsDigest } from '@/lib/news/get-news';
import { NewsHero } from '@/components/actualites/NewsHero';
import { AlertsBanner } from '@/components/actualites/AlertsBanner';
import { NewsFeed } from '@/components/actualites/NewsFeed';
import { DigitalPoleNote } from '@/components/actualites/DigitalPoleNote';
import { ClosingCTA } from '@/components/shared/ClosingCTA';

// Page régénérée au plus une fois par heure (même durée que NEWS_REVALIDATE_SECONDS)
export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Veille cybersécurité | G3S Groupe',
  description:
    "Alertes du CERT-FR et actualité des menaces informatiques, mises à jour chaque heure : la veille cybersécurité de G3S Groupe.",
};

export default async function ActualitesPage() {
  const digest = await getNewsDigest();

  return (
    <main>
      <NewsHero updatedAtLabel={digest.updatedAtLabel} />
      <AlertsBanner alerts={digest.alerts} />
      <NewsFeed days={digest.days} counts={digest.counts} failedSources={digest.failedSources} total={digest.total} />
      <DigitalPoleNote />
      <ClosingCTA
        title="Faites le point sur votre sécurité"
        body="Sites, personnes ou systèmes d'information : nous auditons gratuitement votre dispositif et vous proposons des mesures adaptées."
      />
    </main>
  );
}
