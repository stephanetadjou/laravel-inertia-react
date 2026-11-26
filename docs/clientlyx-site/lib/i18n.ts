// Langues du site vitrine : le français à la racine (/), l’anglais sous /en.
// Le contenu (secteurs, offres, fonctionnalités…) vient de lib/site.ts (fr)
// ou lib/en/site.ts (en), avec la même forme.

import * as frSite from './site';
import * as enSite from './en/site';
import { otherTrades as frOtherTrades } from './families';
import { otherTrades as enOtherTrades } from './en/families';
import { pillarPages as frPillarPages } from './pillars';
import { pillarPages as enPillarPages } from './en/pillars';

export type Lang = 'fr' | 'en';
export const LANGS: Lang[] = ['fr', 'en'];

/** Contenu du site dans la langue demandée (les constantes techniques restent communes). */
export function content(lang: Lang) {
  const base = lang === 'en' ? { ...frSite, ...enSite } : frSite;
  return {
    ...base,
    otherTrades: lang === 'en' ? enOtherTrades : frOtherTrades,
    pillarPages: lang === 'en' ? enPillarPages : frPillarPages,
    links: linksFor(lang),
  };
}

/** Liens d’action : le message WhatsApp prérempli suit la langue (« je viens du site » / « from the website »). */
export function linksFor(lang: Lang) {
  const text = lang === 'en' ? 'Hello, I’m coming from the ClientlyX website' : 'Bonjour, je viens du site ClientlyX';
  return { ...frSite.links, whatsapp: `https://wa.me/${frSite.WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}` };
}

/** Lien interne dans la langue : « /tarifs » devient « /en/tarifs » en anglais. */
export function href(lang: Lang, path: string): string {
  if (lang === 'fr' || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/en/') || path === '/en') return path;
  // Le blog et le Devis express restent en français au lancement.
  if (path.startsWith('/blog') || path.startsWith('/devis')) return path;
  if (path === '/') return '/en';
  if (path.startsWith('/#')) return `/en${path.slice(1)}`;
  return `/en${path}`;
}

/** Langue d’un chemin (pour l’en-tête et le pied de page, rendus côté client). */
export function langOf(pathname: string | null | undefined): Lang {
  return pathname === '/en' || pathname?.startsWith('/en/') ? 'en' : 'fr';
}

/** Même page dans l’autre langue (sélecteur FR | EN). */
export function switchPath(pathname: string, to: Lang): string {
  const bare = langOf(pathname) === 'en' ? pathname.replace(/^\/en(?=\/|$)/, '') || '/' : pathname;
  if (to === 'fr') return bare;
  return bare.startsWith('/blog') || bare.startsWith('/devis') ? '/en' : href('en', bare);
}

/** Choix simple d’un texte selon la langue. */
export const tr = (lang: Lang, fr: string, en: string) => (lang === 'en' ? en : fr);
