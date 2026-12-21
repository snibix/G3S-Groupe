import Image from 'next/image';
import { Check } from 'lucide-react';
import ContactCTA from '@/components/ContactCTA';
import { SIGNAL_BUTTON } from '@/components/shared/styles';
import type { Sector } from '@/lib/secteurs-content';

// Fiche de consignes d'un secteur : photo, risques, dispositif, action
export function SectorSheet({ sector }: { sector: Sector }) {
  return (
    <article className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line md:aspect-auto md:min-h-full">
        <Image
          src={sector.image.src}
          alt={sector.image.alt}
          fill
          sizes="(max-width: 768px) 100vw, 30vw"
          className="object-cover"
          style={{ objectPosition: sector.image.position ?? 'center' }}
        />
      </div>

      <div>
        <h3 className="font-display text-3xl font-bold uppercase leading-none text-navy md:text-4xl">{sector.name}</h3>
        <p className="mt-4 max-w-[36rem] font-sans text-lg leading-relaxed text-muted">{sector.summary}</p>

        <div className="mt-8 space-y-7 border-t border-line pt-6">
          <div>
            <h4 className="font-sans text-base font-semibold text-navy">Les risques</h4>
            {/* Libellés courts : ils s'enchaînent sur une ligne et passent à la ligne d'eux-mêmes */}
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {sector.risks.map((risk) => (
                <li key={risk} className="flex items-center gap-2.5 font-sans text-base text-muted">
                  <span aria-hidden="true" className="h-2 w-2 shrink-0 rotate-45 bg-signal" />
                  {risk}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-sans text-base font-semibold text-navy">Notre dispositif</h4>
            <ul className="mt-3 space-y-2.5">
              {sector.measures.map((measure) => (
                <li key={measure} className="flex items-start gap-3 font-sans text-base text-navy">
                  <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-navy" strokeWidth={2} />
                  {measure}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10">
          <ContactCTA label={sector.ctaLabel} className={`${SIGNAL_BUTTON} focus-visible:ring-offset-white`} />
        </div>
      </div>
    </article>
  );
}
