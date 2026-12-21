import type { Metadata } from 'next';
import { SectorsHero } from '@/components/secteurs/SectorsHero';
import { SectorSelector } from '@/components/secteurs/SectorSelector';
import { ProcessSteps } from '@/components/secteurs/ProcessSteps';
import { ClosingCTA } from '@/components/shared/ClosingCTA';

export const metadata: Metadata = {
  title: 'Nos secteurs | G3S Groupe, sécurité privée dans le Grand Est',
  description:
    'Industrie, bureaux, commerce, santé, événementiel, résidentiel : les risques de chaque type de site et le dispositif de sécurité que G3S Groupe met en place.',
};

export default function SecteursPage() {
  return (
    <main>
      <SectorsHero />
      <SectorSelector />
      <ProcessSteps />
      <ClosingCTA
        title="Votre site n'entre dans aucune case ?"
        body="Nous intervenons dans bien d'autres environnements. Décrivez-nous votre site : nous venons l'auditer gratuitement et vous proposons un dispositif adapté."
      />
    </main>
  );
}
