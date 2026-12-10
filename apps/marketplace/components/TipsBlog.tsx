'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { norm } from '@/lib/api';
import { UNIVERSES } from '@/lib/universes';
import { authorName, type TipsData, tipImage, tipUrl } from '@/lib/tips';

/*
 * Page /conseils/ : tous les conseils comme un blog, filtrés par univers,
 * métier et thème. Chaque carte mène au conseil, puis aux pros à contacter.
 */
export function TipsBlog({ data }: { data: TipsData }) {
  const [univers, setUnivers] = useState(() => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('univers') ?? '' : ''));
  const [trade, setTrade] = useState('');
  const [theme, setTheme] = useState('');
  const [q, setQ] = useState('');

  const trades = data.trades.filter((t) => (!univers || t.univers === univers) && data.tips.some((x) => x.trade === t.key));
  const themes = data.themes.filter((t) => data.tips.some((x) => x.theme === t.key));
  const list = useMemo(() => {
    const words = norm(q).split(' ').filter((w) => w.length > 2);

    return data.tips.filter((t) => (!univers || t.univers === univers) && (!trade || t.trade === trade) && (!theme || t.theme === theme)
      && (words.length === 0 || words.every((w) => norm(`${t.title} ${t.summary} ${t.trade_label}`).includes(w))));
  }, [data.tips, univers, trade, theme, q]);

  const chip = (on: boolean) => `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${on ? 'bg-navy text-white' : 'bg-white text-ink ring-1 ring-line hover:bg-soft'}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-navy">Les conseils Belyah</h1>
      <p className="mt-2 max-w-2xl text-muted">Prendre soin de ses cheveux, de sa peau, rester en forme, se détendre : des conseils simples, écrits par Belyah et par les pros. Après chaque conseil, les pros à contacter pour aller plus loin.</p>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un conseil (cheveux, dos, mariage…)" className="mt-5 w-full rounded-2xl bg-white px-4 py-3 ring-1 ring-line outline-none focus:ring-2 focus:ring-green/30" />

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <button type="button" className={chip(!univers)} onClick={() => { setUnivers(''); setTrade(''); }}>Tous</button>
        {UNIVERSES.map((u) => <button key={u.key} type="button" className={chip(univers === u.key)} onClick={() => { setUnivers(u.key); setTrade(''); }}>{u.label} · {u.tagline}</button>)}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <select value={trade} onChange={(e) => setTrade(e.target.value)} aria-label="Métier" className="rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-line">
          <option value="">Tous les métiers</option>
          {trades.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
        <select value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Thème" className="rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-line">
          <option value="">Tous les thèmes</option>
          {themes.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
      </div>

      {list.length === 0 ? (
        <p className="mt-10 text-center text-muted">Aucun conseil pour ces filtres. Demandez à Zuri !</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => {
            const u = UNIVERSES.find((x) => x.key === t.univers);

            return (
              <Link key={t.slug} href={tipUrl(t.slug)} className="flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-line transition hover:shadow-float">
                <img src={tipImage(t)} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
                <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-bold uppercase tracking-wide" style={{ color: u?.color }}>{t.trade_label} · {t.theme_label}</span>
                <h2 className="mt-2 font-display text-lg font-bold leading-snug text-navy">{t.title}</h2>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted">{t.summary}</p>
                <span className="mt-3 text-xs text-muted">Par {authorName(t)} · {t.reading_minutes} min de lecture</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
