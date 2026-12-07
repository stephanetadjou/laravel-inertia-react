/*
 * Pages lisibles par Google et les assistants IA (ChatGPT, Gemini…), générées au
 * déploiement du site statique : une page par vitrine (/pros/{slug}/) et une page
 * par ville et métier (/trouver/{ville}/{metier}/), avec données structurées.
 * Les données viennent de GET /api/public/v1/marketplace/seo au moment du build :
 * relancer le build (chaque jour) met les pages à jour.
 */
import { API_URL } from '@/lib/api';
import { UNIVERSES } from '@/lib/universes';

export const SITE = 'https://belyah.com';

export interface SeoBusiness {
  slug: string;
  name: string;
  univers: string | null;
  sector_label: string;
  activity: string | null;
  country: string;
  cities: string[];
  district: string | null;
  description: string;
  slogan: string | null;
  logo_url: string | null;
  cover_url: string | null;
  price_from: number | null;
  bookable: boolean;
  point: { lat: number; lng: number } | null;
  keywords: string[];
  updated_at: string | null;
  hours: { day: number; label: string; open: string; close: string }[];
  services: { name: string; price: number | null; duration_minutes: number | null }[];
}

export interface Trade { key: string; label: string; q: string; universe: string }

let cache: Promise<SeoBusiness[]> | null = null;

/** Toutes les vitrines publiées (liste vide si l'API n'est pas joignable au build). */
export function seoBusinesses(): Promise<SeoBusiness[]> {
  cache ??= API_URL === ''
    ? Promise.resolve([])
    : fetch(`${API_URL}/api/public/v1/marketplace/seo`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : { businesses: [] }))
      .then((j) => (j.businesses ?? []) as SeoBusiness[])
      .catch(() => []);

  return cache;
}

export const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Les métiers des 4 univers (Coiffure, Massage et spa, Photographe…). */
export const TRADES: Trade[] = UNIVERSES.flatMap((u) => u.sectors.map((s) => ({ key: slugify(s.label), label: s.label, q: s.q, universe: u.key })));

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Le pro exerce-t-il ce métier ? Même règle que la recherche : nom, métier, présentation et prestations. */
export function practises(b: SeoBusiness, t: Trade): boolean {
  if (b.univers && b.univers !== t.universe) return false;
  const text = norm([b.name, b.activity ?? '', b.sector_label, b.description, ...b.keywords, ...b.services.map((s) => s.name)].join(' '));

  return text.includes(norm(t.q));
}

/** Pages ville × métier qui ont au moins un pro. */
export async function cityTrades(): Promise<{ ville: string; city: string; trade: Trade; businesses: SeoBusiness[] }[]> {
  const all = await seoBusinesses();
  const cities = new Map<string, string>();
  all.forEach((b) => b.cities.forEach((c) => cities.set(slugify(c), c)));
  const pages: { ville: string; city: string; trade: Trade; businesses: SeoBusiness[] }[] = [];
  cities.forEach((city, ville) => {
    TRADES.forEach((trade) => {
      const businesses = all.filter((b) => b.cities.some((c) => slugify(c) === ville) && practises(b, trade));
      if (businesses.length > 0) pages.push({ ville, city, trade, businesses });
    });
  });

  return pages;
}

export const vitrineUrl = (slug: string) => `/entreprise/?s=${encodeURIComponent(slug)}`;
export const formatFcfa = (n: number) => `${n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')} FCFA`;

/** Placeholder des pages dynamiques quand aucune vitrine n'est publiée (export statique). */
export const EMPTY = '_';
