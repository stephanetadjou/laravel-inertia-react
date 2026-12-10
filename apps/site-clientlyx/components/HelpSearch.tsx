'use client';

import { useMemo, useState } from 'react';
import { Icon } from './Icon';
import { withBase } from '@/lib/i18n';

type Item = { href: string; title: string; summary: string; cat: string };

// Recherche du centre d'aide, côté navigateur (site statique) : titre, résumé et rubrique.
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function HelpSearch({ items, placeholder, empty }: { items: Item[]; placeholder: string; empty: string }) {
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const words = norm(q).split(/\s+/).filter((w) => w.length > 1);
    if (words.length === 0) return [];
    return items.filter((i) => {
      const hay = norm(`${i.title} ${i.summary} ${i.cat}`);
      return words.every((w) => hay.includes(w));
    }).slice(0, 8);
  }, [q, items]);

  return (
    <div className="relative w-full max-w-2xl">
      <label className="flex items-center gap-3 rounded-2xl border border-line bg-white px-5 py-4 shadow-card focus-within:border-navy/40">
        <Icon name="search" className="h-5 w-5 shrink-0 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-muted/70"
        />
      </label>
      {q.trim().length > 1 && (
        <ul className="absolute inset-x-0 top-full z-20 mt-2 flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white text-left shadow-float">
          {results.length === 0 ? (
            <li className="px-5 py-4 text-[15px] text-muted">{empty}</li>
          ) : (
            results.map((r) => (
              <li key={r.href}>
                <a href={withBase(r.href)} className="flex flex-col gap-0.5 px-5 py-3 hover:bg-soft">
                  <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-green-text">{r.cat}</span>
                  <span className="font-semibold text-navy">{r.title}</span>
                  <span className="text-[14px] text-muted">{r.summary}</span>
                </a>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
