import type { Metadata } from 'next';
import { DiscoverHero } from '@/components/decouvrir/DiscoverHero';
import { LogbookTimeline } from '@/components/decouvrir/LogbookTimeline';
import { MissionSection } from '@/components/decouvrir/MissionSection';
import { CommitmentsList } from '@/components/decouvrir/CommitmentsList';
import { AccreditationsStrip } from '@/components/decouvrir/AccreditationsStrip';
import { LocationSection } from '@/components/decouvrir/LocationSection';
import { DiscoverCTA } from '@/components/decouvrir/DiscoverCTA';

export const metadata: Metadata = {
  title: 'Découvrir G3S Groupe | Sécurité privée dans le Grand Est',
  description:
    "Histoire, mission, engagements et agréments de G3S Groupe, société de sécurité privée basée à Forbach et présente dans tout le Grand Est depuis 2023.",
};

export default function DecouvrirPage() {
  return (
    <main>
      <DiscoverHero />
      <LogbookTimeline />
      <MissionSection />
      <CommitmentsList />
      <AccreditationsStrip />
      <LocationSection />
      <DiscoverCTA />
    </main>
  );
}
