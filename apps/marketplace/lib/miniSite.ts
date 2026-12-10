/*
 * Visite venue du mini-site d'un pro (/v/) : tant que le client reste sur ses
 * pages (réservation, discussion, conseils), on ne lui montre que le site du
 * pro. « Voir plus sur Belyah » ou toute autre page de Belyah y met fin.
 * Gardé le temps de l'onglet (sessionStorage), rien n'est envoyé au serveur.
 */
export interface MiniVisit { slug: string; name: string }

const KEY = 'belyah-mini';
/** Pages qui restent « dans le site du pro ». */
export const MINI_PATHS = ['/v', '/reserver', '/discussion', '/conseils'];

export function getMini(): MiniVisit | null {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function setMini(v: MiniVisit): void {
  sessionStorage.setItem(KEY, JSON.stringify(v));
}

export function clearMini(): void {
  sessionStorage.removeItem(KEY);
}

export const inMiniPath = (path: string) => MINI_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
export const miniHome = (slug: string) => `/v/?s=${encodeURIComponent(slug)}`;
