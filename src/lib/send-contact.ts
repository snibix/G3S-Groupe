'use server';

import { headers } from 'next/headers';
import { Resend } from 'resend';
import { z } from 'zod';
import { CONTACT_EMAILS } from '@/lib/contact';
import {
  CONTACT_SITES,
  CONTACT_SUBJECTS,
  contactSchema,
  labelOf,
  type ContactFormState,
  type ContactInput,
} from '@/lib/contact-schema';
import { isRateLimited } from '@/lib/rate-limit';

// 3 demandes par tranche de 10 minutes et par adresse IP
const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 10 * 60 * 1000;

const GENERIC_ERROR =
  'Votre demande n’a pas pu être envoyée. Réessayez dans quelques minutes ou appelez-nous au 06 85 64 12 67.';

async function getClientIp(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwarded || headerList.get('x-real-ip') || 'unknown';
  // Valide l'en-tête avant de s'en servir comme clé
  return z.union([z.ipv4(), z.ipv6()]).safeParse(ip).success ? ip : 'unknown';
}

function getRecipients(): string[] {
  const fromEnv = process.env.CONTACT_TO_EMAILS?.split(',')
    .map((email) => email.trim())
    .filter((email) => z.email().safeParse(email).success);
  return fromEnv && fromEnv.length > 0 ? fromEnv : [...CONTACT_EMAILS];
}

// Email en texte brut : aucune donnée du visiteur n'est interprétée comme du HTML
function buildEmailText(input: ContactInput): string {
  return [
    'Nouvelle demande reçue depuis le site g3s.',
    '',
    `Nom / société : ${input.name}`,
    `Email : ${input.email}`,
    `Téléphone : ${input.phone ?? 'non renseigné'}`,
    `Objet : ${labelOf(CONTACT_SUBJECTS, input.subject)}`,
    `Type de site : ${labelOf(CONTACT_SITES, input.site) ?? 'non renseigné'}`,
    '',
    'Message :',
    input.message,
    '',
    'Répondez directement à cet email pour écrire au visiteur.',
  ].join('\n');
}

export async function sendContact(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    subject: formData.get('subject'),
    site: formData.get('site'),
    message: formData.get('message'),
    website: formData.get('website') ?? undefined,
  });

  if (!parsed.success) {
    // Robot détecté par le champ piège : on simule un succès sans rien envoyer
    if (parsed.error.issues.some((issue) => issue.path[0] === 'website')) {
      return { status: 'success' };
    }
    return {
      status: 'error',
      message: 'Certains champs sont à corriger.',
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  if (isRateLimited(await getClientIp(), RATE_LIMIT, RATE_WINDOW_MS)) {
    return {
      status: 'error',
      message: 'Vous avez déjà envoyé plusieurs demandes. Réessayez dans 10 minutes ou appelez-nous au 06 85 64 12 67.',
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error('[contact] RESEND_API_KEY ou CONTACT_FROM_EMAIL manquant');
    return { status: 'error', message: GENERIC_ERROR };
  }

  const input = parsed.data;
  const { error } = await new Resend(apiKey).emails.send({
    from,
    to: getRecipients(),
    replyTo: input.email,
    subject: `Demande site : ${labelOf(CONTACT_SUBJECTS, input.subject)} (${input.name})`,
    text: buildEmailText(input),
  });

  if (error) {
    // Pas de donnée personnelle dans les logs, seulement le type d'erreur
    console.error('[contact] Échec Resend :', error.name);
    return { status: 'error', message: GENERIC_ERROR };
  }

  return { status: 'success' };
}
