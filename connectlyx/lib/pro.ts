/*
 * Site pro de Belyah (belyah.com/pro) : réglages partagés.
 * Le logiciel des pros (Belyah Pro, propulsé par ClientlyX) est sur pro.belyah.com.
 */
export type Lang = 'fr' | 'en';
export const tr = (lang: Lang, fr: string, en: string) => (lang === 'en' ? en : fr);

/** Logiciel des pros (connexion, carte digitale publique /c/…). */
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://pro.belyah.com';
/** WhatsApp de l'équipe Belyah (démo, accompagnement). Provisoire : numéro de STEPH2 en attendant le numéro Belyah. */
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_BELYAH_WHATSAPP ?? '24162605054';
export const WHATSAPP_DISPLAY = '+241 62 60 50 54';

/** Essai du logiciel : inscription directe, habillage Belyah Pro (entreprise créée en marque belyah). */
export const TRIAL_URL = `${APP_URL}/register?utm_source=belyah&marque=belyah`;
