'use client';

import { useEffect, useState } from 'react';
import { API_URL } from '@/lib/api';

/*
 * Compte Belyah : connexion par code WhatsApp (API /marketplace/auth/*).
 * Le jeton de session est gardé dans le navigateur (localStorage) et envoyé
 * en en-tête Authorization. Aucun mot de passe.
 */

const BASE = `${API_URL}/api/public/v1/marketplace`;
const KEY = 'fahber.session';

export interface AccountBusiness { slug: string; name: string; sector_label: string; city: string | null; logo_url: string | null; listed: boolean; role: string; subscribed?: boolean }
export interface Account { name: string; phone: string; businesses: AccountBusiness[]; trial_available?: boolean;
  business_limit?: number; can_create_business?: boolean }

type Errors = Record<string, string>;
const errorsOf = (json: { errors?: Record<string, string[] | string>; message?: string }, fallback: string): Errors => {
  const out: Errors = {};
  for (const [k, v] of Object.entries(json.errors ?? {})) out[k] = Array.isArray(v) ? String(v[0]) : String(v);
  return Object.keys(out).length ? out : { form: json.message || fallback };
};

export function getToken(): string | null {
  return typeof window === 'undefined' ? null : localStorage.getItem(KEY);
}

export function authHeaders(): Record<string, string> {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

async function post(path: string, body: object): Promise<{ ok: boolean; status: number; json: any }> {
  const res = await fetch(`${BASE}${path}`, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(body) }).catch(() => null);
  return { ok: !!res?.ok, status: res?.status ?? 0, json: res ? await res.json().catch(() => ({})) : {} };
}

/** Demande un code ; si le code n'est pas exigé, l'API ouvre directement la session (account renseigné). */
export async function requestCode(phone: string, name = ''): Promise<{ ok: true; phone: string; known: boolean; debug_code?: string; account?: Account } | { ok: false; errors: Errors }> {
  const r = await post('/auth/code', { phone, name });
  if (r.ok && r.json.token) {
    localStorage.setItem(KEY, r.json.token);
    window.dispatchEvent(new Event('fahber-auth'));
    return { ok: true, phone: r.json.phone, known: true, account: r.json.account };
  }
  if (r.ok) return { ok: true, ...r.json };
  return { ok: false, errors: r.status === 429 ? { phone: 'Trop de tentatives, réessayez dans une minute.' } : errorsOf(r.json, 'Envoi impossible, vérifiez votre connexion.') };
}

export async function verifyCode(phone: string, code: string, name: string): Promise<{ ok: true; account: Account } | { ok: false; errors: Errors }> {
  const r = await post('/auth/verify', { phone, code, name });
  if (!r.ok) return { ok: false, errors: r.status === 429 ? { code: 'Trop de tentatives, réessayez dans une minute.' } : errorsOf(r.json, 'Vérification impossible.') };
  localStorage.setItem(KEY, r.json.token);
  window.dispatchEvent(new Event('fahber-auth'));
  return { ok: true, account: r.json.account };
}

export async function logout(): Promise<void> {
  await post('/auth/logout', {});
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event('fahber-auth'));
}

export async function fetchMe(): Promise<Account | null> {
  if (!getToken()) return null;
  const res = await fetch(`${BASE}/me`, { headers: { Accept: 'application/json', ...authHeaders() } }).catch(() => null);
  if (res?.status === 401) localStorage.removeItem(KEY);
  return res?.ok ? (await res.json()).account : null;
}

/** Compte connecté : undefined = chargement, null = pas connecté. */
export function useAccount(): [Account | null | undefined, () => void] {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const reload = () => {
    fetchMe().then(setAccount);
  };
  useEffect(() => {
    reload();
    window.addEventListener('fahber-auth', reload);
    return () => window.removeEventListener('fahber-auth', reload);
  }, []);
  return [account, reload];
}
