import { Phone } from 'lucide-react';
import ContactCTA from '@/components/ContactCTA';
import { PHONE } from '@/lib/contact';
import { CONTAINER, GHOST_DARK_BUTTON, SIGNAL_BUTTON } from '@/components/shared/styles';

interface ClosingCTAProps {
  title: string;
  body: string;
  ctaLabel?: string;
}

// Bandeau d'appel à l'action de fin de page : formulaire de contact + téléphone
export function ClosingCTA({ title, body, ctaLabel = 'Demander un audit gratuit' }: ClosingCTAProps) {
  return (
    <section aria-labelledby="cta-title" className="border-t-4 border-signal bg-night py-20 text-white md:py-24">
      <div className={`${CONTAINER} grid grid-cols-1 items-end gap-10 lg:grid-cols-12`}>
        <div className="lg:col-span-7">
          <h2 id="cta-title" className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold uppercase leading-[0.95]">
            {title}
          </h2>
          <p className="mt-6 max-w-[34rem] font-sans text-lg leading-relaxed text-mist/80">{body}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
          <ContactCTA label={ctaLabel} className={SIGNAL_BUTTON} />
          <a href={PHONE.href} className={GHOST_DARK_BUTTON}>
            <Phone aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
            {PHONE.display}
          </a>
        </div>
      </div>
    </section>
  );
}
