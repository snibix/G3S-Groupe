import { COMPANY_VALUES, MISSION_STATEMENT, VISION_STATEMENT } from '@/lib/decouvrir-content';
import { CONTAINER } from '@/components/shared/styles';

export function MissionSection() {
  return (
    <section aria-labelledby="mission-title" className="bg-mist py-20 md:py-28">
      <div className={CONTAINER}>
        <h2 id="mission-title" className="font-sans text-lg font-semibold text-muted">
          Notre mission
        </h2>
        <p className="mt-6 max-w-[30ch] font-display text-[clamp(2rem,4.6vw,3.75rem)] font-semibold leading-[1.05] text-navy text-balance">
          {MISSION_STATEMENT}
        </p>

        <div className="mt-16 grid grid-cols-1 gap-14 border-t border-line pt-12 md:mt-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h3 className="font-display text-2xl font-bold uppercase text-navy">Notre vision</h3>
            <p className="mt-4 max-w-[30rem] font-sans text-lg leading-relaxed text-muted">{VISION_STATEMENT}</p>
          </div>

          <div className="lg:col-span-8">
            <h3 className="font-display text-2xl font-bold uppercase text-navy">Nos valeurs</h3>
            <dl className="mt-4 grid grid-cols-1 gap-x-12 sm:grid-cols-2">
              {COMPANY_VALUES.map((value) => (
                <div key={value.name} className="border-b border-line py-5">
                  <dt className="font-display text-3xl font-semibold text-navy">{value.name}</dt>
                  <dd className="mt-1 font-sans text-base leading-relaxed text-muted">{value.meaning}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
