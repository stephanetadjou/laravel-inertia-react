import { API_URL } from '@/lib/api';

/* Recherche en langage courant : la phrase devient des filtres et une réponse. */

export type AskFilters = { univers: string | null; q: string; ville: string | null; quand: string | null; prix: number | null; type: string | null };
export type AskResult = { message: string; advice?: string | null; filters: AskFilters; ai: boolean };

export async function askSearch(text: string): Promise<AskResult | null> {
  const r = await fetch(`${API_URL}/api/public/v1/marketplace/ask?q=${encodeURIComponent(text)}`, { headers: { Accept: 'application/json' } }).catch(() => null);
  return r && r.ok ? r.json() : null;
}

type Hours = Record<string, { open: string; close: string } | null>;

/** Ouvert au moment voulu (now, evening, sat, sun) d'après les horaires de la semaine. */
export function openAt(hours: Hours | null | undefined, when: string): boolean {
  if (!hours) return false;
  const now = new Date();
  const today = now.getDay() === 0 ? 7 : now.getDay();
  const h = (d: number) => hours[d] ?? hours[String(d)] ?? null;
  if (when === 'sat') return !!h(6);
  if (when === 'sun') return !!h(7);
  const slot = h(today);
  if (!slot) return false;
  const time = when === 'evening' ? '18:30' : `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return slot.open <= time && time < slot.close;
}
