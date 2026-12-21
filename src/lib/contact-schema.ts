import { z } from 'zod';

// Schéma partagé client / serveur du formulaire de contact.

export const CONTACT_SUBJECTS = [
  { value: 'gardiennage', label: 'Gardiennage et sécurité privée' },
  { value: 'electronique', label: 'Vidéosurveillance, alarme, contrôle d’accès' },
  { value: 'incendie', label: 'Sécurité incendie (SSIAP)' },
  { value: 'protection', label: 'Protection rapprochée' },
  { value: 'formation', label: 'Formation' },
  { value: 'audit', label: 'Audit de sécurité' },
  { value: 'autre', label: 'Autre demande' },
] as const;

export const CONTACT_SITES = [
  { value: 'bureaux', label: 'Bureaux' },
  { value: 'industrie', label: 'Industrie, entrepôt' },
  { value: 'commerce', label: 'Commerce' },
  { value: 'sante', label: 'Santé, public' },
  { value: 'evenement', label: 'Événement' },
  { value: 'residence', label: 'Résidence' },
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number]['value'];
export type ContactSite = (typeof CONTACT_SITES)[number]['value'];

const subjectValues = CONTACT_SUBJECTS.map((s) => s.value) as [ContactSubject, ...ContactSubject[]];
const siteValues = CONTACT_SITES.map((s) => s.value) as [ContactSite, ...ContactSite[]];

// Un champ vide envoyé par le formulaire est traité comme absent
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' || value === null ? undefined : value), schema.optional());

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Indiquez votre nom ou celui de votre société.')
    .max(120, 'Ce nom est trop long (120 caractères maximum).')
    .regex(/^[^\r\n]*$/, 'Le nom ne doit pas contenir de retour à la ligne.'),
  email: z
    .string()
    .trim()
    .min(1, 'Indiquez votre adresse email.')
    .max(200, 'Cette adresse email est trop longue.')
    .pipe(z.email('Cette adresse email n’est pas valide.')),
  phone: optional(
    z
      .string()
      .trim()
      .regex(/^[+\d][\d\s.-]{7,19}$/, 'Ce numéro de téléphone n’est pas valide.'),
  ),
  subject: z.enum(subjectValues, 'Choisissez l’objet de votre demande.'),
  site: optional(z.enum(siteValues)),
  message: z
    .string()
    .trim()
    .min(10, 'Décrivez votre besoin en quelques mots (10 caractères minimum).')
    .max(3000, 'Votre message est trop long (3 000 caractères maximum).'),
  // Champ piège invisible : un humain le laisse vide, un robot le remplit
  website: z.string().max(0).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;

export type ContactFormState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; message: string; fieldErrors?: Partial<Record<ContactField, string[]>> };

export function labelOf<T extends { value: string; label: string }>(list: readonly T[], value?: string): string | undefined {
  return list.find((item) => item.value === value)?.label;
}
