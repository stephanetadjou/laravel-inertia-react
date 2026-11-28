/*
 * Mémoire du téléphone (sans compte) : entreprises favorites et entreprises
 * contactées ou réservées (onglet Mes RDV). Rien n'est envoyé au serveur.
 */

export interface SavedBusiness {
  slug: string;
  name: string;
  sector_label: string;
  city: string | null;
  logo_url: string | null;
  whatsapp?: string | null;
  at?: string; // dernière prise de contact (ISO)
  kind?: 'rdv' | 'whatsapp'; // réservation en ligne ou demande WhatsApp
  url?: string; // lien à rouvrir
}

const read = (key: string): SavedBusiness[] => {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]');
  } catch {
    return [];
  }
};

const write = (key: string, list: SavedBusiness[]) => {
  localStorage.setItem(key, JSON.stringify(list.slice(0, 100)));
  window.dispatchEvent(new Event('cx-local'));
};

export const favorites = () => read('cx-favoris');
export const isFavorite = (slug: string) => favorites().some((b) => b.slug === slug);
export function toggleFavorite(b: SavedBusiness): boolean {
  const list = favorites();
  const on = !list.some((x) => x.slug === b.slug);
  write('cx-favoris', on ? [b, ...list] : list.filter((x) => x.slug !== b.slug));
  return on;
}

export const chats = () => read('cx-discussions');
export function rememberChat(b: SavedBusiness) {
  write('cx-discussions', [{ ...b, at: new Date().toISOString() }, ...chats().filter((x) => x.slug !== b.slug)]);
}
