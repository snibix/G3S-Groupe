import { Cpu, Lock, Radio, Scale, ShieldCheck, Users, type LucideIcon } from 'lucide-react';
import { COMMITMENTS, type CommitmentIcon } from '@/lib/decouvrir-content';
import { CONTAINER } from '@/components/shared/styles';

const ICONS: Record<CommitmentIcon, LucideIcon> = {
  agents: ShieldCheck,
  coordination: Radio,
  privacy: Lock,
  people: Users,
  technology: Cpu,
  compliance: Scale,
};

export function CommitmentsList() {
  return (
    <section aria-labelledby="commitments-title" className="bg-white py-20 md:py-28">
      <div className={`${CONTAINER} grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-4">
          <h2 id="commitments-title" className="font-display text-4xl font-bold uppercase text-navy md:text-5xl">
            Nos engagements
          </h2>
          <p className="mt-4 max-w-[26rem] font-sans text-lg leading-relaxed text-muted">
            Ce que vous pouvez attendre de nous, sur chaque site et pour chaque mission.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:col-span-8">
          {COMMITMENTS.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.title} className="border-t border-line py-8">
                <Icon aria-hidden="true" className="h-6 w-6 text-navy" strokeWidth={1.5} />
                <h3 className="mt-4 font-display text-2xl font-bold text-navy">{item.title}</h3>
                <p className="mt-2 font-sans text-base leading-relaxed text-muted">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
