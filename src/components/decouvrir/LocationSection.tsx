import { MapPin } from 'lucide-react';
import { DEPARTMENTS, HEADQUARTERS } from '@/lib/decouvrir-content';
import { CONTAINER } from '@/components/shared/styles';

const encodedQuery = encodeURIComponent(HEADQUARTERS.mapsQuery);
const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodedQuery}&z=14&output=embed`;
const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}`;

export function LocationSection() {
  return (
    <section aria-labelledby="location-title" className="bg-mist py-20 md:py-28">
      <div className={`${CONTAINER} grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-5">
          <h2 id="location-title" className="font-display text-4xl font-bold uppercase leading-[0.95] text-navy md:text-5xl">
            Basés à Forbach, présents dans tout le Grand Est
          </h2>

          <address className="mt-8 flex items-start gap-3 font-sans text-lg not-italic text-navy">
            <MapPin aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-signal-deep" strokeWidth={2} />
            <span>
              <span className="block font-semibold">Siège social</span>
              {HEADQUARTERS.street}, {HEADQUARTERS.postalCode} {HEADQUARTERS.city}
            </span>
          </address>
          <a
            href={DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block rounded font-sans text-base font-semibold text-navy underline decoration-signal decoration-2 underline-offset-4 hover:decoration-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2"
          >
            Calculer l&apos;itinéraire
            <span className="sr-only"> (ouvre Google Maps dans un nouvel onglet)</span>
          </a>

          <h3 className="mt-12 font-sans text-base font-semibold text-muted">Départements couverts</h3>
          <ul className="mt-3 border-t border-line">
            {DEPARTMENTS.map((department) => (
              <li key={department.code} className="flex items-baseline gap-5 border-b border-line py-4">
                <span className="w-10 font-display text-3xl font-bold tabular-nums text-navy">{department.code}</span>
                <span className="font-sans text-lg text-navy">{department.name}</span>
                {department.note && <span className="ml-auto font-sans text-sm text-muted">{department.note}</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-white lg:aspect-[5/6]">
            <iframe
              src={MAP_EMBED_URL}
              className="absolute inset-0 h-full w-full border-0 grayscale-[0.6]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Carte : siège social de G3S Groupe à Forbach"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
