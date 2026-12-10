/*
 * Accès aux données de Belyah : uniquement l'API publique du SaaS ClientlyX
 * (Laravel, même base, app/Http/Controllers/Api/MarketplaceController.php).
 * Le site ne touche jamais la base directement.
 *
 *   GET  /api/public/v1/marketplace/businesses?q=&country=&city=&sector=  → { businesses, filters }
 *   GET  /api/public/v1/marketplace/businesses/{slug}                     → fiche
 *   POST /api/public/v1/marketplace/businesses/{slug}/contact             → 201 (422 { errors })
 * Seules les entreprises qui ont publié leur vitrine sont renvoyées.
 * Le rendez-vous se prend sur la page /rdv/{slug} du SaaS (booking.url).
 *
 * Sans NEXT_PUBLIC_API_URL, le site tourne sur les données d'exemple ci-dessous.
 */

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');
export const PRO_URL = process.env.NEXT_PUBLIC_PRO_URL ?? '/pro';
const BASE = `${API_URL}/api/public/v1/marketplace`;
export const isMock = API_URL === '';

export interface Business {
  slug: string;
  name: string;
  sector: string;
  univers?: string | null;
  profile?: 'structure' | 'independant';
  modes?: string[]; // indépendant : domicile, en_ligne, sur_place
  tags?: string[]; // catégories : femme, homme, coiffure-africaine…
  views?: number; // visites de la page du pro
  trains?: boolean; // propose des formations
  products_count?: number; // produits vendus au salon
  photos?: string[]; // photos de la carte (défilement)
  whatsapp?: string | null;
  sector_label: string;
  country: string; // code ISO (GA, CM…)
  country_label: string;
  cities: string[];
  description: string;
  slogan: string | null;
  color?: string | null; // couleur de vitrine choisie (sinon celle de l'univers)
  card_url?: string | null; // carte digitale : ouverte par le lien court et le QR code
  logo_url: string | null;
  cover_url?: string | null; // première photo du catalogue
  services_count: number;
  price_from: number | null;
  // Liste : 3 services de la carte (ceux de la recherche d'abord).
  services?: { id: number; name: string; price: number | null; duration_minutes?: number | null }[];
  services_matched?: number;
  bookable: boolean;
  featured?: boolean; // « À la une » : espace pub payant
  point?: { lat: number; lng: number } | null; // position sur la carte
}

export interface Item {
  id: number;
  name: string;
  category: string | null;
  price: number | null;
  duration_minutes?: number | null;
  bookable?: boolean;
  image_url?: string | null;
  unit?: string; // « / jour » pour un véhicule
}

export type Plan = { id: number; name: string; period: string; period_label: string; price: number; sessions_count: number | null; description: string | null; label: string };

export interface BusinessDetail extends Business {
  trainings?: { title: string; kind?: string | null; duration?: string | null; price?: number | null; level?: string | null; next_session?: string | null; description?: string | null }[];
  mini_site?: boolean; // mini-site /v/ autorisé (offre payante)
  mini_branding?: boolean; // « Propulsé par Belyah » affiché
  claim?: { pending: boolean; roles: Record<string, string> } | null; // vitrine créée par Belyah, à revendiquer

  problem: string | null;
  plans?: Plan[];
  events?: CxEvent[];
  deals?: Deal[];
  website?: string | null;
  assistant_number?: string | null;
  stores: {
    id: number;
    name: string;
    city: string | null;
    whatsapp: string | null;
    bookable: boolean;
    hours?: { day: number; label: string; open: string | null; close: string | null }[];
    break?: { start: string; end: string } | null;
  }[];
  classes?: GroupClass[];
  vehicles?: { id: number; name: string; category: string | null; city: string | null; price_day: number | null; sale_price: number | null; image_url: string | null }[];
  services: Item[];
  products: Item[];
  booking: { url: string; welcome: string | null } | null;
}

export interface Deal {
  id: number;
  title: string;
  description: string | null;
  price: number | null;
  old_price: number | null;
  ends_on: string;
  item: string | null;
  image_url: string | null;
  business?: { slug: string; name: string; sector: string; univers?: string | null; sector_label?: string; city: string | null; logo_url: string | null };
}

/** Bons plans du jour (accueil), filtrés par pays / ville / activité. */
export async function listDeals(f: Filters): Promise<Deal[]> {
  if (isMock) return [];
  const params = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
  const res = await fetch(`${BASE}/deals?${params}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Bons plans indisponibles');
  return (await res.json()).deals;
}

export interface CxEvent {
  id: number;
  title: string;
  description: string | null;
  starts_at: string;
  venue: string | null;
  city: string | null;
  price: number | null;
  capacity: number | null;
  places_left: number | null;
  image_url: string | null;
  business: { slug: string; name: string; sector: string; logo_url: string | null } | null;
}

export async function listEvents(f: { city?: string; period?: string; free?: string }): Promise<{ events: CxEvent[]; cities: string[] }> {
  if (isMock) return { events: [], cities: [] };
  const params = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
  const res = await fetch(`${BASE}/events?${params}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Événements indisponibles');
  return res.json();
}

export async function registerEvent(id: number, body: { name: string; phone: string; seats: number; website: string }): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }> {
  const res = await fetch(`${BASE}/events/${id}/register`, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  if (res?.ok) return { ok: true };
  if (res?.status === 429) return { ok: false, errors: { form: 'Trop de tentatives, réessayez dans une minute.' } };
  const json = res ? await res.json().catch(() => ({})) : {};
  const errors: Record<string, string> = {};
  for (const [k, v] of Object.entries(json.errors ?? {})) errors[k] = Array.isArray(v) ? String(v[0]) : String(v);
  return { ok: false, errors: Object.keys(errors).length ? errors : { form: 'Inscription impossible, réessayez.' } };
}

export interface GroupClass {
  id: number;
  name: string;
  day: number; // 1 = lundi
  day_label: string;
  start: string;
  end: string;
  store: string | null;
  price: number | null;
  places_left: number | null;
}

export type Facet = { value: string; label: string; count: number };
export interface Facets {
  countries: Facet[];
  cities: Facet[];
  sectors: Facet[];
  tags?: (Facet & { icon: string; group: string })[];
  tag_groups?: { key: string; label: string }[];
}

export interface Filters {
  q?: string;
  country?: string;
  city?: string;
  sector?: string;
}

export async function listBusinesses(filters: Filters): Promise<{ businesses: Business[]; filters: Facets; visits_today?: number }> {
  if (isMock) return mockList(filters);
  const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][]);
  const res = await fetch(`${BASE}/businesses?${params}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Annuaire indisponible');
  return res.json();
}

export async function getBusiness(slug: string): Promise<BusinessDetail | null> {
  if (isMock) return MOCK.find((b) => b.slug === slug) ?? null;
  const res = await fetch(`${BASE}/businesses/${encodeURIComponent(slug)}`, { headers: { Accept: 'application/json' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Fiche indisponible');
  return res.json();
}

export type ContactResult = { ok: true } | { ok: false; errors: Record<string, string> };

export async function sendContact(
  slug: string,
  body: { name: string; phone: string; message: string; store_id?: number; website: string },
): Promise<ContactResult> {
  if (isMock) {
    await new Promise((r) => setTimeout(r, 400));
    return { ok: true };
  }
  const res = await fetch(`${BASE}/businesses/${encodeURIComponent(slug)}/contact`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);
  if (res?.ok) return { ok: true };
  if (res?.status === 429) return { ok: false, errors: { form: 'Trop d’envois, réessayez dans une minute.' } };
  const json = res ? await res.json().catch(() => ({})) : {};
  const errors: Record<string, string> = {};
  for (const [k, v] of Object.entries(json.errors ?? {})) errors[k] = Array.isArray(v) ? String(v[0]) : String(v);
  return { ok: false, errors: Object.keys(errors).length ? errors : { form: 'Envoi impossible, vérifiez votre connexion et réessayez.' } };
}

export type Option = { value: string; label: string; icon?: string; metiers?: string[] };

export async function getOptions(): Promise<{ sectors: Option[]; countries: Option[] }> {
  if (isMock) {
    return {
      sectors: [{ value: 'beaute', label: 'Beauté et salons' }, { value: 'sport', label: 'Sport et fitness' }, { value: 'pro', label: 'Services professionnels' }],
      countries: [{ value: 'GA', label: 'Gabon' }, { value: 'CM', label: 'Cameroun' }],
    };
  }
  const res = await fetch(`${BASE}/options`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Options indisponibles');
  return res.json();
}

export type CreateResult = { ok: true; slug: string; login_url: string; settings_url: string } | { ok: false; errors: Record<string, string> };

/** « Ajouter mon entreprise » : crée l'entreprise dans le SaaS (offre Gratuit) et sa vitrine. */
export async function createBusiness(form: FormData): Promise<CreateResult> {
  if (isMock) {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, slug: 'exemple-salon-eclat', login_url: '#', settings_url: '#' };
  }
  // Compte Belyah connecté (code WhatsApp) : l'entreprise est ajoutée à ses pages.
  const token = typeof window !== 'undefined' ? localStorage.getItem('fahber.session') : null;
  const res = await fetch(`${BASE}/businesses`, { method: 'POST', headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: form }).catch(() => null);
  const json = res ? await res.json().catch(() => ({})) : {};
  if (res?.ok) return { ok: true, ...json };
  if (res?.status === 429) return { ok: false, errors: { form: 'Trop de tentatives, réessayez dans une minute.' } };
  const errors: Record<string, string> = {};
  for (const [k, v] of Object.entries(json.errors ?? {})) errors[k] = Array.isArray(v) ? String(v[0]) : String(v);
  return { ok: false, errors: Object.keys(errors).length ? errors : { form: 'Création impossible, vérifiez votre connexion et réessayez.' } };
}

/** Statistiques sans donnée personnelle (visite, fiche vue, clic WhatsApp ou réservation). */
export function track(type: 'visit' | 'view' | 'whatsapp' | 'booking', slug?: string) {
  if (isMock) return;
  fetch(`${BASE}/track`, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ type, slug }), keepalive: true }).catch(() => {});
}

export function formatPrice(n: number | null | undefined): string | null {
  if (n === null || n === undefined) return null;
  if (n === 0) return 'Offert';
  return `${new Intl.NumberFormat('fr-FR').format(n).replace(/ /g, ' ')} FCFA`;
}

// Numéro Belyah : l'assistant IA de la vitrine répond pour l'entreprise affichée.
// Les messages vers ce numéro portent la référence de l'entreprise (« réf. slug »).
let assistant: { number: string; ref: string } | null = null;

export function setFahberAssistant(number: string | null | undefined, slug: string): void {
  assistant = number ? { number: number.replace(/\D/g, ''), ref: slug } : null;
}

export function waLink(phone: string | null, text: string): string | null {
  if (!phone) return null;
  const to = phone.replace(/\D/g, '');
  const body = assistant && to === assistant.number ? `${text} (réf. ${assistant.ref})` : text;
  return `https://wa.me/${to}?text=${encodeURIComponent(body)}`;
}

// --- Données d'exemple (entreprises fictives, affichées seulement sans API) ---

let nextId = 0;
const item = (name: string, price: number, duration: number | null = 60, category: string | null = null): Item => ({
  id: ++nextId, name, category, price, duration_minutes: duration, bookable: duration !== null,
});

function biz(b: Omit<BusinessDetail, 'services_count' | 'price_from' | 'bookable' | 'booking' | 'logo_url' | 'slogan' | 'problem'> & { bookable?: boolean; slogan: string; problem: string }): BusinessDetail {
  const prices = [...b.services, ...b.products].map((i) => i.price).filter((p): p is number => !!p);
  const bookable = b.bookable ?? true;
  return {
    ...b,
    logo_url: null,
    services_count: b.services.length + b.products.length,
    price_from: prices.length ? Math.min(...prices) : null,
    bookable,
    booking: bookable ? { url: '#rdv-exemple', welcome: null } : null,
  };
}

const MOCK: BusinessDetail[] = [
  biz({
    slug: 'exemple-salon-eclat', name: 'Salon Éclat (exemple)', sector: 'beaute', sector_label: 'Beauté et salons',
    country: 'GA', country_label: 'Gabon', cities: ['Libreville'],
    slogan: 'Votre beauté, notre savoir-faire',
    problem: 'Fini les heures d’attente au salon : vous réservez votre créneau en ligne et on vous rappelle la veille sur WhatsApp.',
    description: 'Salon de coiffure et d’esthétique au quartier Louis. Tresses, brushing, soins du visage. Rappel la veille sur WhatsApp.',
    stores: [{ id: 1, name: 'Salon Éclat Louis', city: 'Libreville', whatsapp: null, bookable: true }],
    services: [item('Tresses africaines', 15000, 180, 'Coiffure'), item('Brushing', 7000, 45, 'Coiffure'), item('Soin du visage', 12000, 60, 'Esthétique')],
    products: [item('Huile de soin capillaire', 6500, null, 'Produits')],
  }),
  biz({
    slug: 'exemple-fit-club', name: 'Fit Club (exemple)', sector: 'sport', sector_label: 'Sport et fitness',
    country: 'GA', country_label: 'Gabon', cities: ['Port-Gentil'],
    slogan: 'Bougez plus, vivez mieux',
    problem: 'Difficile de rester motivé seul : un coach vous suit et vous rappelle vos séances.',
    description: 'Musculation, cardio et cours collectifs du lundi au samedi. Première séance offerte.',
    stores: [{ id: 2, name: 'Fit Club Centre', city: 'Port-Gentil', whatsapp: null, bookable: true }],
    services: [item('Séance d’essai', 0, 60), item('Coaching individuel', 10000, 60)],
    products: [],
  }),
  biz({
    slug: 'exemple-auto-location', name: 'Auto Location (exemple)', sector: 'location', sector_label: 'Location de véhicules',
    country: 'CM', country_label: 'Cameroun', cities: ['Douala'], bookable: false,
    slogan: 'Le bon véhicule, au bon moment',
    problem: 'Un véhicule fiable sans immobiliser votre budget, avec ou sans chauffeur.',
    description: 'Citadines, SUV et minibus, à la journée ou au mois, avec ou sans chauffeur.',
    stores: [{ id: 3, name: 'Agence Akwa', city: 'Douala', whatsapp: null, bookable: false }],
    services: [item('Citadine, la journée', 25000, null), item('SUV, la journée', 45000, null)],
    products: [],
  }),
  biz({
    slug: 'exemple-studio-pixel', name: 'Studio Pixel (exemple)', sector: 'pro', sector_label: 'Services professionnels',
    country: 'CI', country_label: 'Côte d’Ivoire', cities: ['Abidjan'],
    slogan: 'Vos plus beaux moments, en images',
    problem: 'Des photos professionnelles pour vos événements et vos réseaux, livrées vite.',
    description: 'Portraits, événements et contenus pour les réseaux sociaux, au studio de Cocody ou chez vous.',
    stores: [{ id: 4, name: 'Studio Cocody', city: 'Abidjan', whatsapp: null, bookable: true }],
    services: [item('Séance portrait', 35000, 90), item('Reportage événement', 150000, null)],
    products: [],
  }),
];

/** Photo d'ambiance du secteur (en-tête de la fiche, carte sans image). */
export function sectorCover(sector: string): string {
  // Images par thème Belyah (Éclat, Énergie, Vitalité, Image), sinon photo du secteur.
  const theme: Record<string, string> = {
    eclat: '/images/accueil/hero.jpg', beaute: '/images/accueil/hero.jpg', bien_etre: '/images/accueil/hero.jpg',
    energie: '/images/accueil/photos/energie.jpg', sport: '/images/accueil/photos/energie.jpg', fitness: '/images/accueil/photos/energie.jpg',
    vitalite: '/images/accueil/photos/vitalite.jpg', sante: '/images/accueil/photos/vitalite.jpg', sante_douce: '/images/accueil/photos/vitalite.jpg', optique: '/images/accueil/photos/vitalite.jpg',
    image: '/images/accueil/photos/image.jpg', photo: '/images/accueil/photos/image.jpg', pro: '/images/accueil/photos/image.jpg',
  };
  if (theme[sector]) return theme[sector];
  const map: Record<string, string> = { formation: 'formation', technique: 'technique', location: 'vehicules', vehicules: 'vehicules' };
  return `/images/secteurs/${map[sector] ?? 'pro'}.jpg`;
}

export function norm(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function mockList(f: Filters): { businesses: Business[]; filters: Facets } {
  const match = (b: BusinessDetail, except = '') =>
    (except === 'country' || !f.country || b.country === f.country) &&
    (except === 'city' || !f.city || b.cities.includes(f.city)) &&
    (except === 'sector' || !f.sector || b.sector === f.sector) &&
    (!f.q || norm([b.name, b.description, b.sector_label, ...b.cities, ...b.services.map((s) => s.name)].join(' ')).includes(norm(f.q)));
  const facet = (key: string, values: (b: BusinessDetail) => [string, string][]) => {
    const map = new Map<string, Facet>();
    MOCK.filter((b) => match(b, key)).forEach((b) =>
      values(b).forEach(([value, label]) => {
        const cur = map.get(value) ?? { value, label, count: 0 };
        cur.count++;
        map.set(value, cur);
      }),
    );
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
  };
  return {
    businesses: MOCK.filter((b) => match(b)),
    filters: {
      countries: facet('country', (b) => [[b.country, b.country_label]]),
      cities: facet('city', (b) => b.cities.map((c) => [c, c] as [string, string])),
      sectors: facet('sector', (b) => [[b.sector, b.sector_label]]),
    },
  };
}

// --- Fil d'accueil : services sponsorisés, bons plans, services ---

export type FeedKind = 'sponsored' | 'deal' | 'offer' | 'event' | 'request';

export interface FeedItem {
  kind: FeedKind;
  id: string;
  title: string;
  text: string | null;
  price: number | null;
  old_price: number | null;
  ends_on: string | null; // fin du bon plan, ou début de l'événement
  image_url: string | null;
  business: { slug: string; name: string; sector_label: string; univers?: string | null; city: string | null; logo_url: string | null; point?: { lat: number; lng: number } | null };
  budget?: string | null; // annonce d'un habitant
  request_id?: number;
}

/** Un seul appel pour tout l'accueil (réponse mise en cache 60 s côté API). */
export async function getFeed(f: { city?: string; country?: string } = {}): Promise<{ items: FeedItem[]; visits_today?: number }> {
  if (isMock) return { items: [] };
  const params = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
  const res = await fetch(`${BASE}/feed?${params}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Fil indisponible');
  return res.json();
}

/** Lien de la carte du fil : fiche de l'entreprise, ou événements. */
export function feedHref(i: FeedItem): string {
  if (i.kind === 'request') return `/annonces/?id=${i.request_id ?? ''}`;
  if (i.kind === 'event') return '/evenements/';
  // Bon plan ou offre : la fiche s'ouvre directement sur l'offre, avec son action.
  const deal = /^d(\d+)$/.exec(i.id);
  const item = /^c(\d+)$/.exec(i.id);
  const extra = deal ? `&offre=${deal[1]}` : item ? `&item=${item[1]}` : '';
  return `/entreprise/?s=${encodeURIComponent(i.business.slug)}${extra}`;
}

export const KIND_LABEL: Record<FeedKind, string> = { sponsored: 'Sponsorisé', deal: 'Bon plan', offer: 'Service', event: 'Événement', request: 'Annonce' };

// --- Réservation dans Belyah (mêmes créneaux que la page /rdv du SaaS) ---

export interface Slots { days: string[]; date: string; slots: string[]; duration: number; staff: { id: number; name: string }[] }
export interface MyAppointment {
  id: number; service: string; starts_at: string; duration_minutes: number; status: string; price: number | null;
  store: { name: string | null; city: string | null }; business: { slug: string; name: string; logo_url: string | null } | null;
  cancel_token: string; cancellable: boolean;
}

const sessionHeader = (): Record<string, string> => {
  const t = typeof window !== 'undefined' ? localStorage.getItem('fahber.session') : null;
  return t ? { Authorization: `Bearer ${t}` } : {};
};

export async function getSlots(slug: string, q: { store: number; items: number[]; date?: string; staff?: number | null }): Promise<Slots> {
  const p = new URLSearchParams({ store: String(q.store) });
  q.items.forEach((i) => p.append('items[]', String(i)));
  if (q.date) p.set('date', q.date);
  if (q.staff) p.set('staff', String(q.staff));
  const res = await fetch(`${BASE}/businesses/${encodeURIComponent(slug)}/slots?${p}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('Créneaux indisponibles');
  return res.json();
}

export async function bookSlot(slug: string, body: Record<string, unknown>): Promise<{ ok: true; appointment: MyAppointment } | { ok: false; errors: Record<string, string> }> {
  const res = await fetch(`${BASE}/businesses/${encodeURIComponent(slug)}/book`, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...sessionHeader() }, body: JSON.stringify(body) }).catch(() => null);
  const json = res ? await res.json().catch(() => ({})) : {};
  if (res?.ok) return { ok: true, appointment: json.appointment };
  if (res?.status === 429) return { ok: false, errors: { form: 'Trop de tentatives, réessayez dans une minute.' } };
  const errors: Record<string, string> = {};
  for (const [k, v] of Object.entries(json.errors ?? {})) errors[k] = Array.isArray(v) ? String(v[0]) : String(v);
  return { ok: false, errors: Object.keys(errors).length ? errors : { form: json.message || 'Réservation impossible, réessayez.' } };
}

export async function myAppointments(): Promise<MyAppointment[] | null> {
  const h = sessionHeader();
  if (!h.Authorization) return null;
  const res = await fetch(`${BASE}/me/appointments`, { headers: { Accept: 'application/json', ...h } }).catch(() => null);
  return res?.ok ? (await res.json()).appointments : null;
}

export async function cancelAppointment(token: string): Promise<boolean> {
  const res = await fetch(`${BASE}/appointments/${encodeURIComponent(token)}/cancel`, { method: 'POST', headers: { Accept: 'application/json' } }).catch(() => null);
  return !!res?.ok;
}

/** Fichier .ics pour « Ajouter au calendrier ». */
export function icsHref(a: MyAppointment): string {
  const d = (s: string, add = 0) => new Date(new Date(s).getTime() + add * 60000).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', `DTSTART:${d(a.starts_at)}`, `DTEND:${d(a.starts_at, a.duration_minutes || 60)}`, `SUMMARY:${a.service} · ${a.business?.name ?? ''}`, `LOCATION:${[a.store.name, a.store.city].filter(Boolean).join(', ')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

// --- Annonces des habitants (demandes et propositions) ---

export interface PublicRequest {
  id: number; kind: 'demande' | 'offre'; category: string; category_label: string; title: string; body: string | null;
  city: string; district: string | null; budget: string | null; urgent: boolean; matches_count: number; author: string;
  created_at: string; expires_at: string; open: boolean; replies_count?: number;
}
export interface RequestDetail {
  request: PublicRequest; unlocked: boolean;
  matches: { slug?: string; name?: string; sector_label: string; city?: string | null; logo_url?: string | null }[];
  replies: { name: string; phone: string; body: string; at: string }[];
  offers: { plan: string; label: string; price: number }[];
}

async function call(path: string, init: RequestInit = {}): Promise<{ ok: boolean; status: number; json: any }> {
  const res = await fetch(`${BASE}${path}`, { ...init, headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...sessionHeader(), ...(init.headers ?? {}) } }).catch(() => null);
  return { ok: !!res?.ok, status: res?.status ?? 0, json: res ? await res.json().catch(() => ({})) : {} };
}
const errs = (json: any, fallback: string): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(json.errors ?? {})) out[k] = Array.isArray(v) ? String(v[0]) : String(v);
  return Object.keys(out).length ? out : { form: json.message || fallback };
};

export async function listRequests(f: { kind?: string; category?: string; city?: string } = {}): Promise<{ requests: PublicRequest[]; categories: Option[] }> {
  const p = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
  const r = await call(`/requests?${p}`);
  if (!r.ok) throw new Error('Annonces indisponibles');
  return r.json;
}

export async function publishRequest(body: Record<string, string>): Promise<{ ok: true; request: PublicRequest } | { ok: false; errors: Record<string, string> }> {
  const r = await call('/requests', { method: 'POST', body: JSON.stringify(body) });
  return r.ok ? { ok: true, request: r.json.request } : { ok: false, errors: r.status === 429 ? { form: 'Trop de tentatives, réessayez dans une minute.' } : errs(r.json, 'Publication impossible.') };
}

export async function getRequest(id: number): Promise<RequestDetail | null> {
  const r = await call(`/requests/${id}`);
  return r.ok ? r.json : null;
}

export async function replyRequest(id: number, body: string): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }> {
  const r = await call(`/requests/${id}/reply`, { method: 'POST', body: JSON.stringify({ body }) });
  return r.ok ? { ok: true } : { ok: false, errors: errs(r.json, 'Réponse impossible.') };
}

export async function myRequests(): Promise<PublicRequest[]> {
  const r = await call('/me/requests');
  return r.ok ? r.json.requests : [];
}

export const REQUEST_CATEGORIES: { value: string; label: string; icon: string }[] = [
  { value: 'eclat', label: 'Éclat', icon: '💇' },
  { value: 'energie', label: 'Énergie', icon: '🏋️' },
  { value: 'vitalite', label: 'Vitalité', icon: '🌿' },
  { value: 'image', label: 'Image', icon: '📸' },
  { value: 'autre', label: 'Autre', icon: '✨' },
];


// --- Bons plans : statistiques du swiper et offres gardées (dans le navigateur) ---

/** Compte une action du swiper sur un bon plan (id « d12 ») ; une seule vue par bon plan et par visite. */
export function dealHit(itemId: string, action: 'view' | 'skip' | 'open' | 'save'): void {
  const m = /^d(\d+)$/.exec(itemId);
  if (!m || isMock) return;
  if (action === 'view') {
    const seen = new Set<string>(JSON.parse(sessionStorage.getItem('fahber.seen') ?? '[]'));
    if (seen.has(itemId)) return;
    seen.add(itemId);
    sessionStorage.setItem('fahber.seen', JSON.stringify([...seen]));
  }
  fetch(`${BASE}/deals/${m[1]}/hit`, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ action }), keepalive: true }).catch(() => {});
}

const SAVED = 'fahber.saved';
export function savedDeals(): FeedItem[] {
  if (typeof window === 'undefined') return [];
  const list: FeedItem[] = JSON.parse(localStorage.getItem(SAVED) ?? '[]');
  return list.filter((d) => !d.ends_on || new Date(d.ends_on).getTime() >= Date.now() - 86_400_000);
}
export function isSaved(id: string): boolean {
  return savedDeals().some((d) => d.id === id);
}
/** Garde ou retire une offre ; renvoie true si elle est gardée. */
export function toggleSaved(item: FeedItem): boolean {
  const list = savedDeals();
  const kept = list.some((d) => d.id === item.id);
  localStorage.setItem(SAVED, JSON.stringify(kept ? list.filter((d) => d.id !== item.id) : [item, ...list].slice(0, 50)));
  return !kept;
}

/* Où un indépendant (coach, praticien) suit ses clients. */
export const MODES: Record<string, string> = { domicile: '🏠 À domicile', en_ligne: '💻 En ligne', sur_place: '📍 Dans mon espace' };

/** « Choisir cette formule » : la demande part chez le pro (WhatsApp + À faire). */
export async function requestPlan(slug: string, planId: number, message: string): Promise<boolean> {
  const r = await call(`/businesses/${encodeURIComponent(slug)}/plans/${planId}/request`, { method: 'POST', body: JSON.stringify({ message }) });
  return r.ok;
}

/** « Revendiquer ce profil » : demande vérifiée par l'équipe Belyah avant de confier la vitrine. */
export async function sendClaim(
  slug: string,
  body: { certify: boolean; name: string; phone: string; role: string; message: string; site_web: string },
): Promise<ContactResult> {
  if (isMock) return { ok: true };
  const res = await fetch(`${BASE}/businesses/${encodeURIComponent(slug)}/claim`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);
  if (res?.ok) return { ok: true };
  if (res?.status === 429) return { ok: false, errors: { form: 'Trop d’envois, réessayez dans une minute.' } };
  const json = res ? await res.json().catch(() => ({})) : {};
  const errors: Record<string, string> = {};
  for (const [k, v] of Object.entries(json.errors ?? {})) errors[k] = Array.isArray(v) ? String(v[0]) : String(v);
  return { ok: false, errors: Object.keys(errors).length ? errors : { form: json.message ?? 'Envoi impossible, réessayez.' } };
}
