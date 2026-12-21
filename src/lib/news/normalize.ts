import { z } from 'zod';
import type { NewsSourceId } from './sources';

export type NewsKind = 'alert' | 'advisory' | 'article';

export interface NewsItem {
  id: string;
  sourceId: NewsSourceId;
  kind: NewsKind;
  title: string;
  url: string;
  publishedAt: string;
  excerpt: string;
  // Article mis à jour depuis sa première publication (préfixe « [MàJ] » du CERT-FR)
  updated: boolean;
}

const MAX_TITLE_LENGTH = 200;
const MAX_EXCERPT_LENGTH = 220;

// Les flux RSS sont des données externes non fiables : seuls les liens https et des textes bornés sont acceptés
const rawItemSchema = z.object({
  title: z.string().trim().min(1).max(500),
  link: z.url({ protocol: /^https$/ }),
  isoDate: z.iso.datetime({ offset: true }),
  contentSnippet: z.string().optional(),
});

const UPDATE_PREFIX = /^\[\s*m[aà]j\s*\]\s*/i;
// Date répétée en fin de titre par le CERT-FR : « … (19 novembre 2026) »
const TRAILING_DATE = /\s*\(\d{1,2}(?:er)?\s+[a-zéû]+\s+\d{4}\)\s*$/i;

function collapseWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

// Coupe proprement au dernier mot entier
function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).replace(/[\s,;:.]+$/, '')}…`;
}

function stripTags(text: string): string {
  return text.replace(/<[^>]*>/g, ' ');
}

function detectKind(sourceId: NewsSourceId, url: string): NewsKind {
  if (sourceId !== 'certfr') return 'article';
  if (url.includes('/alerte/')) return 'alert';
  if (url.includes('/avis/')) return 'advisory';
  return 'article';
}

// Valide et nettoie un élément brut de flux ; renvoie null s'il est invalide
export function normalizeItem(raw: unknown, sourceId: NewsSourceId): NewsItem | null {
  const parsed = rawItemSchema.safeParse(raw);
  if (!parsed.success) return null;

  const { title, link, isoDate, contentSnippet } = parsed.data;
  const updated = UPDATE_PREFIX.test(title);
  const cleanTitle = collapseWhitespace(title.replace(UPDATE_PREFIX, '').replace(TRAILING_DATE, ''));
  const cleanExcerpt = collapseWhitespace(stripTags(contentSnippet ?? ''))
    // Mention de mise à jour en tête (CERT-FR) : déjà signalée par le badge « Mis à jour »
    .replace(/^\[[^\]]*\]\s*/, '')
    // Mention automatique de WordPress en fin d'extrait (Zataz)
    .replace(/\s*(?:The post|Cet article)\b.*?\b(?:appeared first on|est apparu en premier sur)\b.*$/i, '');

  return {
    id: `${sourceId}:${link}`,
    sourceId,
    kind: detectKind(sourceId, link),
    title: truncate(cleanTitle, MAX_TITLE_LENGTH),
    url: link,
    publishedAt: new Date(isoDate).toISOString(),
    excerpt: truncate(cleanExcerpt, MAX_EXCERPT_LENGTH),
    updated,
  };
}
