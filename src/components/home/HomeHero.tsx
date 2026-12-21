import Image from 'next/image';
import { Phone } from 'lucide-react';
import { KEY_FACTS } from '@/lib/decouvrir-content';
import { PHONE } from '@/lib/contact';
import { CONTAINER, GHOST_DARK_BUTTON } from '@/components/shared/styles';
import { QuickRequest } from '@/components/home/QuickRequest';

export function HomeHero() {
  return (
    <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-night text-white">
      <Image
        src="/secteur/resident-secu.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[78%_center]"
      />
      {/* Voile : texte lisible à gauche, agent visible à droite sur grand écran */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-night/85 lg:bg-transparent lg:bg-gradient-to-r lg:from-night lg:via-night/90 lg:to-night/40" />

      <div className={`${CONTAINER} grid grid-cols-1 items-center gap-12 pb-14 pt-28 md:pt-32 lg:grid-cols-12 lg:gap-10 lg:pb-24`}>
        <div className="animate-rise lg:col-span-7">
          <p className="mb-6 font-sans text-base text-sky">G3S Groupe, sécurité privée à Forbach</p>
          <h1
            id="home-title"
            className="font-display text-[clamp(2.75rem,6vw,5.25rem)] font-bold uppercase leading-[0.9] tracking-[-0.01em] text-balance"
          >
            Votre site gardé jour et nuit, partout dans le Grand Est
          </h1>
          <p className="mt-6 max-w-[34rem] font-sans text-lg leading-relaxed text-mist/85">
            Agents qualifiés, vidéosurveillance et sécurité incendie : nous protégeons bureaux, entrepôts,
            commerces et événements, avec un responsable joignable qui connaît votre site.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={PHONE.href} className={GHOST_DARK_BUTTON}>
              <Phone aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
              Appeler le {PHONE.display}
            </a>
          </div>
        </div>

        <div className="animate-rise [--rise-delay:180ms] lg:col-span-5">
          <QuickRequest />
        </div>
      </div>

      {/* Chiffres clés et partenaire de télésurveillance */}
      <div className="border-t border-white/10 bg-night/95">
        <dl className={`${CONTAINER} grid grid-cols-2 md:grid-cols-4`}>
          {KEY_FACTS.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-1 border-white/10 py-6 md:border-r md:px-6 md:first:pl-0">
              <dt className="order-2 font-sans text-sm text-sky">{fact.label}</dt>
              <dd className="order-1 font-display text-4xl font-bold tabular-nums md:text-5xl">{fact.value}</dd>
            </div>
          ))}
          <div className="grid grid-cols-[auto_1fr] content-center gap-x-3 py-6 md:px-6">
            <Image src="/5sur5.jpeg" alt="" width={48} height={48} className="row-span-2 h-12 w-12 self-center rounded bg-white object-contain p-1" />
            <dt className="font-sans text-sm text-sky">PC de sécurité partenaire</dt>
            <dd className="font-sans font-semibold">5 sur 5 Sécurité, 24 h/24</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
