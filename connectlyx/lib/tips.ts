/*
 * Conseils Belyah (GET /api/public/v1/marketplace/tips) : signés Belyah ou par
 * un pro, classés par univers, métier et thème. Lus au build pour les pages
 * /conseils/ (lisibles par Google) et à la demande par Zuri.
 */
import { API_URL, sectorCover } from '@/lib/api';

export interface Tip {
  id: number;
  slug: string;
  univers: string;
  trade: string;
  trade_label: string;
  theme: string;
  theme_label: string;
  title: string;
  summary: string;
  steps: { title: string; text: string }[];
  image_url: string | null;
  reading_minutes: number;
  published_at: string | null;
  views: number;
  author: { name: string; slug: string; logo_url: string | null; cover_url?: string | null } | null;
}

export interface TipsData {
  tips: Tip[];
  themes: { key: string; label: string }[];
  trades: { key: string; univers: string; label: string }[];
}

const EMPTY_DATA: TipsData = { tips: [], themes: [], trades: [] };
let cache: Promise<TipsData> | null = null;

/** Tous les conseils publiés (vide si l'API n'est pas joignable). */
export function getTips(): Promise<TipsData> {
  cache ??= API_URL === ''
    ? Promise.resolve(EMPTY_DATA)
    : fetch(`${API_URL}/api/public/v1/marketplace/tips`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : EMPTY_DATA))
      .catch(() => EMPTY_DATA);

  return cache;
}

/** Compte une lecture ou un clic vers un pro depuis un conseil. */
export function tipHit(slug: string, kind: 'view' | 'click' = 'view'): void {
  if (API_URL === '') return;
  fetch(`${API_URL}/api/public/v1/marketplace/tips/${encodeURIComponent(slug)}/hit`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ kind }), keepalive: true,
  }).catch(() => undefined);
}

export const tipUrl = (slug: string) => `/conseils/${slug}/`;
export const authorName = (t: Tip) => t.author?.name ?? 'Belyah';

/** Image du conseil : la sienne, sinon l'image principale du pro, sinon celle de l'univers. */
export const tipImage = (t: Tip) => t.image_url || t.author?.cover_url || t.author?.logo_url || sectorCover(t.univers);
