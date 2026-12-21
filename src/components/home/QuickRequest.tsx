'use client';

import { useState, type ReactNode } from 'react';
import ContactCTA from '@/components/ContactCTA';
import { CONTACT_SITES, type ContactSite, type ContactSubject } from '@/lib/contact-schema';
import { QUICK_NEEDS } from '@/lib/home-content';
import { PHONE } from '@/lib/contact';
import { SIGNAL_BUTTON } from '@/components/shared/styles';

interface StepProps {
  step: number;
  legend: string;
  children: ReactNode;
}

// Les étapes forment une vraie séquence : la numérotation guide le visiteur
function Step({ step, legend, children }: StepProps) {
  return (
    <fieldset className="border-t border-line pt-4">
      <legend className="float-left mb-3 flex w-full items-center gap-3 font-sans text-base font-semibold text-navy">
        <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white">
          {step}
        </span>
        {legend}
      </legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

interface ChipProps<T extends string> {
  name: string;
  value: T;
  label: string;
  checked: boolean;
  onSelect: (value: T) => void;
}

function Chip<T extends string>({ name, value, label, checked, onSelect }: ChipProps<T>) {
  return (
    <label className="cursor-pointer rounded-full border border-line bg-mist px-3.5 py-1.5 font-sans text-sm font-medium text-navy transition-colors hover:border-navy has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal has-[:focus-visible]:ring-offset-2">
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onSelect(value)} className="sr-only" />
      {label}
    </label>
  );
}

// Demande express : le visiteur choisit son site et son besoin, le formulaire s'ouvre pré-rempli
export function QuickRequest() {
  const [site, setSite] = useState<ContactSite>();
  const [need, setNeed] = useState<ContactSubject>();

  return (
    <section
      aria-labelledby="quick-request-title"
      className="rounded-lg border-t-4 border-signal bg-white p-6 text-navy shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] md:p-7"
    >
      <h2 id="quick-request-title" className="font-display text-3xl font-bold uppercase leading-none">
        Votre demande en 3 clics
      </h2>
      <p className="mt-2 font-sans text-sm text-muted">Réponse sous 24 h ouvrées, audit gratuit et sans engagement.</p>

      <div className="mt-5 flex flex-col gap-5">
        <Step step={1} legend="Votre site">
          {CONTACT_SITES.map((option) => (
            <Chip key={option.value} name="quick-site" {...option} checked={site === option.value} onSelect={setSite} />
          ))}
        </Step>

        <Step step={2} legend="Votre besoin">
          {QUICK_NEEDS.map((option) => (
            <Chip key={option.value} name="quick-need" {...option} checked={need === option.value} onSelect={setNeed} />
          ))}
        </Step>

        <div className="border-t border-line pt-4">
          <p className="mb-3 flex items-center gap-3 font-sans text-base font-semibold text-navy">
            <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white">
              3
            </span>
            Vos coordonnées
          </p>
          <ContactCTA
            label="Écrire ma demande"
            defaultSite={site}
            defaultSubject={need}
            className={`${SIGNAL_BUTTON} w-full focus-visible:ring-offset-white`}
          />
          <p className="mt-3 text-center font-sans text-sm text-muted">
            Une urgence ? Appelez le{' '}
            <a href={PHONE.href} className="font-semibold text-navy underline underline-offset-2 hover:text-signal-deep">
              {PHONE.display}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
