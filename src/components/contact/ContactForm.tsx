'use client';

import { startTransition, useActionState, useId, useState, type FormEvent, type ReactNode } from 'react';
import { z } from 'zod';
import { CircleCheck, LoaderCircle, Send } from 'lucide-react';
import {
  CONTACT_SITES,
  CONTACT_SUBJECTS,
  contactSchema,
  type ContactField,
  type ContactFormState,
  type ContactSite,
  type ContactSubject,
} from '@/lib/contact-schema';
import { sendContact } from '@/lib/send-contact';
import { PHONE } from '@/lib/contact';

export interface ContactFormProps {
  defaultSubject?: ContactSubject;
  defaultSite?: ContactSite;
}

type FieldErrors = Partial<Record<ContactField, string[]>>;

const INPUT =
  'w-full rounded-md border border-line bg-mist px-3 py-2.5 font-sans text-base text-navy placeholder:text-muted/70 transition-colors focus:border-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-signal/40 aria-[invalid=true]:border-signal-deep';

const INITIAL_STATE: ContactFormState = { status: 'idle' };

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

function Field({ id, label, required, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-sans text-sm font-semibold text-navy">
        {label}
        {required ? <span className="text-signal-deep"> *</span> : <span className="font-normal text-muted"> (facultatif)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="font-sans text-sm text-signal-deep">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm({ defaultSubject, defaultSite }: ContactFormProps) {
  const [state, formAction, pending] = useActionState(sendContact, INITIAL_STATE);
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const uid = useId();

  const errors: FieldErrors = clientErrors ?? (state.status === 'error' ? (state.fieldErrors ?? {}) : {});
  const fieldId = (name: ContactField) => `${uid}-${name}`;
  const errorProps = (name: ContactField) =>
    errors[name]?.[0] ? { 'aria-invalid': true, 'aria-describedby': `${fieldId(name)}-error` } : {};

  // Validation côté client avant l'appel serveur ; l'envoi manuel évite la remise à zéro du formulaire
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = contactSchema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      setClientErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setClientErrors(null);
    startTransition(() => formAction(formData));
  };

  if (state.status === 'success') {
    return (
      <div role="status" className="flex flex-col items-center py-8 text-center">
        <CircleCheck aria-hidden="true" className="mb-4 h-14 w-14 text-navy" strokeWidth={1.5} />
        <p className="font-display text-2xl font-bold uppercase text-navy">Demande envoyée</p>
        <p className="mt-2 max-w-sm font-sans text-muted">
          Nous vous répondons sous 24 h ouvrées. Pour une urgence, appelez le{' '}
          <a href={PHONE.href} className="font-semibold text-navy underline underline-offset-2">
            {PHONE.display}
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Field id={fieldId('name')} label="Nom ou société" required error={errors.name?.[0]}>
          <input id={fieldId('name')} name="name" type="text" autoComplete="organization" className={INPUT} {...errorProps('name')} />
        </Field>
        <Field id={fieldId('email')} label="Email" required error={errors.email?.[0]}>
          <input id={fieldId('email')} name="email" type="email" autoComplete="email" className={INPUT} {...errorProps('email')} />
        </Field>
        <Field id={fieldId('phone')} label="Téléphone" error={errors.phone?.[0]}>
          <input id={fieldId('phone')} name="phone" type="tel" autoComplete="tel" className={INPUT} {...errorProps('phone')} />
        </Field>
        <Field id={fieldId('site')} label="Type de site" error={errors.site?.[0]}>
          <select id={fieldId('site')} name="site" defaultValue={defaultSite ?? ''} className={INPUT}>
            <option value="">Non précisé</option>
            {CONTACT_SITES.map((site) => (
              <option key={site.value} value={site.value}>{site.label}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field id={fieldId('subject')} label="Objet" required error={errors.subject?.[0]}>
        <select id={fieldId('subject')} name="subject" defaultValue={defaultSubject ?? ''} className={INPUT} {...errorProps('subject')}>
          <option value="" disabled>Choisissez un objet</option>
          {CONTACT_SUBJECTS.map((subject) => (
            <option key={subject.value} value={subject.value}>{subject.label}</option>
          ))}
        </select>
      </Field>

      <Field id={fieldId('message')} label="Votre besoin" required error={errors.message?.[0]}>
        <textarea
          id={fieldId('message')}
          name="message"
          rows={4}
          placeholder="Adresse du site, horaires à couvrir, date de démarrage souhaitée…"
          className={`${INPUT} resize-y`}
          {...errorProps('message')}
        />
      </Field>

      {/* Champ piège pour les robots, invisible et ignoré par les lecteurs d'écran */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={fieldId('website')}>Ne pas remplir</label>
        <input id={fieldId('website')} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      {state.status === 'error' && !clientErrors && (
        <p role="alert" className="rounded-md border-l-4 border-signal-deep bg-signal/10 px-4 py-3 font-sans text-sm text-navy">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-signal-deep px-6 py-3.5 font-sans text-base font-semibold text-white transition-colors hover:bg-[#A8420F] focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? (
          <LoaderCircle aria-hidden="true" className="h-[18px] w-[18px] animate-spin motion-reduce:animate-none" />
        ) : (
          <Send aria-hidden="true" className="h-[18px] w-[18px]" />
        )}
        {pending ? 'Envoi en cours…' : 'Envoyer ma demande'}
      </button>
      <p className="font-sans text-xs leading-relaxed text-muted">
        Vos coordonnées servent uniquement à répondre à votre demande.{' '}
        <a href="/politique-confidentialite" className="underline underline-offset-2 hover:text-navy">
          Politique de confidentialité
        </a>
      </p>
    </form>
  );
}
