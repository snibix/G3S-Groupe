import { ACCREDITATIONS } from '@/lib/decouvrir-content';
import { CONTAINER } from '@/components/shared/styles';

export function AccreditationsStrip() {
  return (
    <section aria-labelledby="accreditations-title" className="bg-navy py-20 text-white md:py-24">
      <div className={CONTAINER}>
        <h2 id="accreditations-title" className="font-display text-4xl font-bold uppercase md:text-5xl">
          Agréments et qualifications
        </h2>
        <p className="mt-4 max-w-[36rem] font-sans text-lg leading-relaxed text-mist/75">
          Le cadre qui nous autorise à exercer, et ce qu&apos;il garantit concrètement sur vos sites.
        </p>

        <dl className="mt-14 grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-white/10">
          {ACCREDITATIONS.map((item) => (
            <div key={item.acronym} className="border-t border-white/15 pt-6 lg:border-t-0 lg:px-8 lg:pt-0 lg:first:pl-0 lg:last:pr-0">
              <dt>
                <span className="block font-display text-5xl font-bold leading-none">{item.acronym}</span>
                <span className="mt-3 block font-sans text-base font-semibold text-sky">{item.name}</span>
              </dt>
              <dd className="mt-3 font-sans text-base leading-relaxed text-mist/75">{item.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
