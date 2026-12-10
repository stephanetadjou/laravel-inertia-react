'use client';

import { useEffect, useState } from 'react';
import { API_URL } from '@/lib/api';

/*
 * Preuves en chiffres réels (vitrines en ligne, rendez-vous pris, villes), lues en direct.
 * Chaque chiffre ne s'affiche qu'au-dessus de son seuil : jamais de petit chiffre ni de chiffre inventé.
 */
export const THRESHOLDS = { pros: 30, appointments: 200, cities: 3 } as const;

type Stats = { pros: number; appointments: number; cities: number };

export function ProStats() {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    if (!API_URL) return;
    fetch(`${API_URL}/api/public/v1/marketplace/stats`, { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)).then(setS).catch(() => null);
  }, []);
  if (!s) return null;

  const fmt = (n: number) => `+${n.toLocaleString('fr-FR')}`;
  const items = ([
    ['pros', 'pros en ligne sur Belyah'],
    ['appointments', 'rendez-vous pris'],
    ['cities', 'villes'],
  ] as const).filter(([k]) => s[k] >= THRESHOLDS[k]);
  if (items.length === 0) return null;

  return (
    <ul className="mt-4 flex flex-wrap justify-center gap-x-10 gap-y-3 text-center">
      {items.map(([k, label]) => (
        <li key={k}><b className="block font-display text-3xl text-navy">{fmt(s[k])}</b><span className="text-sm text-muted">{label}</span></li>
      ))}
    </ul>
  );
}
