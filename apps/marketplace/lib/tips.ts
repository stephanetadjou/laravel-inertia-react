/*
 * Conseils Belyah (GET /api/public/v1/marketplace/tips) : signés Belyah ou par
 * un pro, classés par univers, métier et thème. Lus au build pour les pages
 * /conseils/ (lisibles par Google) et à la demande par Zuri.
 */
import { API_URL } from '@/lib/api';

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

/** Image du conseil : la sienne, sinon l'image principale du pro, sinon une illustration générée propre au conseil. */
export const tipImage = (t: Tip) => t.image_url || t.author?.cover_url || tipArt(t);

/* Illustration générée (SVG) : icône du métier, couleurs de l'univers nuancées par conseil, formes placées selon le conseil. */
const TRADE_ICONS: Record<string, string> = {
  coiffure: '💇🏾‍♀️', tresses: '👩🏾‍🦱', barbier: '💈', ongles: '💅🏾', maquillage: '💄', 'cils-et-sourcils': '👁️', 'institut-de-beaute': '🌸', epilation: '🪒', locks: '🌀',
  'salle-de-sport': '🏋🏾', 'coach-sportif': '🏃🏾', 'coach-a-domicile': '🏠', danse: '💃🏾', 'yoga-et-pilates': '🧘🏾', 'arts-martiaux': '🥋', boxe: '🥊', crossfit: '🤸🏾', 'sport-enfants': '⚽',
  'massage-et-spa': '💆🏾', 'hammam-et-sauna': '🧖🏾', 'soins-du-corps': '🧴', kine: '🦴', osteopathie: '🤲🏾', dentiste: '🦷', nutrition: '🥗', opticien: '👓', 'maman-et-bebe': '🤰🏾',
  photographe: '📸', videaste: '🎥', 'studio-photo': '💡', 'contenu-reseaux': '📱', 'community-manager': '💬', styliste: '👗', 'coiffure-de-mariee': '👰🏾', 'wedding-planner': '💍', 'maquillage-evenementiel': '✨',
};
const UNIVERSE_HUES: Record<string, number> = { eclat: 325, energie: 135, vitalite: 212, image: 28 };

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function tipArt(t: Tip): string {
  const h = hash(t.slug);
  const hue = (UNIVERSE_HUES[t.univers] ?? 170) + ((h % 40) - 20);
  const from = `hsl(${hue} 70% ${38 + (h % 10)}%)`;
  const to = `hsl(${hue + 25} 75% ${68 + ((h >> 4) % 10)}%)`;
  const cx = 520 + ((h >> 8) % 200);
  const cy = 60 + ((h >> 12) % 140);
  const icon = TRADE_ICONS[t.trade] ?? '💡';
  const label = t.trade_label.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="${cx}" cy="${cy}" r="170" fill="#fff" opacity=".13"/><circle cx="${800 - cx}" cy="${450 - cy / 2}" r="110" fill="#fff" opacity=".10"/><text x="400" y="205" font-size="150" text-anchor="middle" dominant-baseline="middle">${icon}</text><text x="400" y="380" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#fff" text-anchor="middle" letter-spacing="2">${label.toUpperCase()}</text></svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
