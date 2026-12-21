import Parser from 'rss-parser';
import { normalizeItem, type NewsItem } from './normalize';
import { NEWS_REVALIDATE_SECONDS, NEWS_SOURCE_IDS, NEWS_SOURCES, type NewsSourceId } from './sources';

// Élément prêt à afficher : dates déjà formatées côté serveur (fuseau de Paris), pour éviter tout écart à l'hydratation
export interface NewsEntry extends NewsItem {
  timeLabel: string | null;
  dateLabel: string;
}

export interface NewsDay {
  key: string;
  label: string;
  entries: NewsEntry[];
}

export interface NewsDigest {
  days: NewsDay[];
  alerts: NewsEntry[];
  counts: Record<NewsSourceId, number>;
  failedSources: NewsSourceId[];
  updatedAtLabel: string;
  total: number;
}

const TIME_ZONE = 'Europe/Paris';
const FETCH_TIMEOUT_MS = 8000;
const MAX_PER_SOURCE = 20;
const MAX_TOTAL = 40;
const MAX_ALERTS = 3;

const parser = new Parser();

const dayKeyFormat = new Intl.DateTimeFormat('fr-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const dayLabelFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' });
const dayLabelWithYearFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortDateFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, day: 'numeric', month: 'short' });
const timeFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' });
const yearFormat = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, year: 'numeric' });

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
// « 14:05 » devient « 14 h 05 », la notation typographique française
const frenchTime = (date: Date) => timeFormat.format(date).replace(':', ' h ');

async function fetchSource(sourceId: NewsSourceId): Promise<NewsItem[]> {
  const response = await fetch(NEWS_SOURCES[sourceId].feedUrl, {
    next: { revalidate: NEWS_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const feed = await parser.parseString(await response.text());
  return feed.items
    .map((item) => normalizeItem(item, sourceId))
    .filter((item): item is NewsItem => item !== null)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, MAX_PER_SOURCE);
}

function toEntry(item: NewsItem, currentYear: string): NewsEntry {
  const date = new Date(item.publishedAt);
  return {
    ...item,
    timeLabel: NEWS_SOURCES[item.sourceId].hasTime ? frenchTime(date) : null,
    dateLabel: yearFormat.format(date) === currentYear ? shortDateFormat.format(date) : dayLabelWithYearFormat.format(date),
  };
}

function groupByDay(entries: NewsEntry[], currentYear: string): NewsDay[] {
  const days = new Map<string, NewsDay>();
  for (const entry of entries) {
    const date = new Date(entry.publishedAt);
    const key = dayKeyFormat.format(date);
    let day = days.get(key);
    if (!day) {
      const format = yearFormat.format(date) === currentYear ? dayLabelFormat : dayLabelWithYearFormat;
      day = { key, label: capitalize(format.format(date)), entries: [] };
      days.set(key, day);
    }
    day.entries.push(entry);
  }
  return [...days.values()];
}

// Récupère, valide et regroupe les actualités. Un flux en panne n'empêche jamais l'affichage des autres.
export async function getNewsDigest(): Promise<NewsDigest> {
  const now = new Date();
  const currentYear = yearFormat.format(now);
  const results = await Promise.allSettled(NEWS_SOURCE_IDS.map(fetchSource));

  const failedSources = NEWS_SOURCE_IDS.filter((_, index) => results[index].status === 'rejected');
  const allItems = results
    .flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  // Les alertes sont extraites avant la coupe : une alerte ancienne mais active reste visible dans le bandeau
  const alerts = allItems
    .filter((item) => item.kind === 'alert')
    .slice(0, MAX_ALERTS)
    .map((item) => toEntry(item, currentYear));
  const entries = allItems.slice(0, MAX_TOTAL).map((item) => toEntry(item, currentYear));
  const counts = Object.fromEntries(
    NEWS_SOURCE_IDS.map((id) => [id, entries.filter((entry) => entry.sourceId === id).length]),
  ) as Record<NewsSourceId, number>;

  return {
    days: groupByDay(entries, currentYear),
    alerts,
    counts,
    failedSources,
    updatedAtLabel: `${shortDateFormat.format(now)} à ${frenchTime(now)}`,
    total: entries.length,
  };
}
