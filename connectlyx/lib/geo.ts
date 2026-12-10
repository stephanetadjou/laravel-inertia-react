'use client';

import { useEffect, useState } from 'react';

/*
 * Position de l'utilisateur, demandée automatiquement à l'ouverture de l'app
 * (une seule fois : le navigateur garde l'autorisation). Gardée 30 minutes dans
 * le téléphone, jamais envoyée au serveur : les distances se calculent ici.
 * La zone affichée est la ville connue la plus proche ; l'utilisateur peut
 * toujours choisir une autre zone dans les filtres.
 */

export type Point = { lat: number; lng: number };
export type Geo = { pos: Point | null; zone: string | null; status: 'idle' | 'asking' | 'ok' | 'denied' | 'unavailable' };

const KEY = 'cx.geo';
const TTL = 30 * 60 * 1000;

// Villes et communes du Gabon (zone affichée « Près de vous · … »).
const ZONES: [string, number, number][] = [
  ['Libreville', 0.3925, 9.4536], ['Akanda', 0.5, 9.43], ['Owendo', 0.2917, 9.5047], ['Ntoum', 0.39, 9.76],
  ['Port-Gentil', -0.7193, 8.7815], ['Franceville', -1.6333, 13.5833], ['Oyem', 1.5993, 11.5793], ['Moanda', -1.5667, 13.2],
  ['Lambaréné', -0.7, 10.2333], ['Mouila', -1.8667, 11.0556], ['Tchibanga', -2.85, 11.0333], ['Makokou', 0.5667, 12.8667],
];

export function km(a: Point, b: Point): number {
  const r = (x: number) => (x * Math.PI) / 180;
  const d = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(d), Math.sqrt(1 - d));
}

export function formatKm(d: number): string {
  return d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(d < 10 ? 1 : 0).replace('.', ',')} km`;
}

function zoneOf(p: Point): string | null {
  let best: [string, number] | null = null;
  for (const [name, lat, lng] of ZONES) {
    const d = km(p, { lat, lng });
    if (!best || d < best[1]) best = [name, d];
  }
  return best && best[1] < 60 ? best[0] : null;
}

function read(): Geo | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (raw?.status === 'denied') return { pos: null, zone: null, status: 'denied' };
    if (raw?.pos && Date.now() - raw.at < TTL) return { pos: raw.pos, zone: zoneOf(raw.pos), status: 'ok' };
  } catch {}
  return null;
}

let pending: Promise<Geo> | null = null;

function ask(): Promise<Geo> {
  if (pending) return pending;
  pending = new Promise((resolve) => {
    if (!navigator.geolocation) return resolve({ pos: null, zone: null, status: 'unavailable' });
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const pos = { lat: Math.round(p.coords.latitude * 1e4) / 1e4, lng: Math.round(p.coords.longitude * 1e4) / 1e4 };
        localStorage.setItem(KEY, JSON.stringify({ pos, at: Date.now() }));
        resolve({ pos, zone: zoneOf(pos), status: 'ok' });
      },
      (e) => {
        // Refus : on ne redemande pas à chaque page (le bouton « Autour de moi » reste là).
        if (e.code === e.PERMISSION_DENIED) localStorage.setItem(KEY, JSON.stringify({ status: 'denied' }));
        resolve({ pos: null, zone: null, status: e.code === e.PERMISSION_DENIED ? 'denied' : 'unavailable' });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: TTL },
    );
  }).finally(() => {
    pending = null;
  }) as Promise<Geo>;
  return pending;
}

/** Position de l'utilisateur ; demandée automatiquement la première fois. `retry` redemande (bouton « Autour de moi »). */
export function useGeo(): Geo & { retry: () => void } {
  const [geo, setGeo] = useState<Geo>({ pos: null, zone: null, status: 'idle' });
  useEffect(() => {
    const cached = read();
    if (cached) return setGeo(cached);
    setGeo((g) => ({ ...g, status: 'asking' }));
    ask().then(setGeo);
  }, []);
  const retry = () => {
    localStorage.removeItem(KEY);
    setGeo((g) => ({ ...g, status: 'asking' }));
    ask().then(setGeo);
  };
  return { ...geo, retry };
}
