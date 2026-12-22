import type { Metadata } from 'next';
import { HomeHero } from '@/components/home/HomeHero';
import { ServicesIndex } from '@/components/home/ServicesIndex';
import SecurityScrollytelling from '@/components/scrollytelling/SecurityScrollytelling';
import { SectorsStrip } from '@/components/home/SectorsStrip';
import { ProcessSteps } from '@/components/secteurs/ProcessSteps';
import { ClosingCTA } from '@/components/shared/ClosingCTA';

export const metadata: Metadata = {
  title: 'G3S Groupe | Sécurité privée, gardiennage et vidéosurveillance dans le Grand Est',
  description:
    'Gardiennage, sécurité incendie, vidéosurveillance et protection rapprochée à Forbach et dans tout le Grand Est. Audit gratuit, réponse sous 24 h.',
};

export default function Home() {
  return (
    <main>
      <HomeHero />
      {/* Métiers : visite 3D sur ordinateur, liste illustrée sur mobile (et en cas d'échec de la 3D) */}
      <SecurityScrollytelling fallback={<ServicesIndex />} skipTo="#secteurs" />
      <SectorsStrip />
      <ProcessSteps />
      <ClosingCTA
        title="Parlons de votre site"
        body="Décrivez-nous vos locaux et vos horaires : nous venons faire l'audit gratuitement et vous envoyons une proposition écrite."
      />
    </main>
  );
}
