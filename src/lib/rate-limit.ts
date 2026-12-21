// Utilisé uniquement côté serveur (Server Action d'envoi de contact).
// Limiteur à fenêtre glissante, en mémoire du serveur.
// Limite : la mémoire n'est pas partagée entre les instances serverless ;
// à compléter par la protection du fournisseur d'hébergement (ex. Vercel Firewall).

const hits = new Map<string, number[]>();
const MAX_KEYS = 5000;

export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);

  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }

  // Évite une croissance illimitée de la mémoire
  if (hits.size >= MAX_KEYS && !hits.has(key)) {
    const oldestKey = hits.keys().next().value;
    if (oldestKey !== undefined) hits.delete(oldestKey);
  }

  recent.push(now);
  hits.set(key, recent);
  return false;
}
