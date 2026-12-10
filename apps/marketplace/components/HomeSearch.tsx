'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { type Business, norm } from '@/lib/api';

/*
 * Recherche de l'accueil, en trois parties : prestation, ville, quand.
 * La liste « prestation » s'ouvre au clic, avec des onglets Tous / Prestations /
 * Établissements / Coachs, comme les grands sites de réservation.
 * « Rechercher » ouvre /explorer avec les mêmes filtres.
 */

export const UNIVERSE_METIERS: { key: string; label: string; items: [string, string][] }[] = [
  { key: 'eclat', label: 'Éclat', items: [['✂️', 'Coiffure et tresses'], ['💈', 'Barbier'], ['💅', 'Manucure et pédicure'], ['💄', 'Maquillage'], ['👁️', 'Cils et sourcils'], ['🧖', 'Soins du visage']] },
  { key: 'energie', label: 'Énergie', items: [['🏋️', 'Salle de sport'], ['🤸', 'Coach sportif'], ['💃', 'Danse'], ['🧘', 'Yoga et Pilates'], ['🥊', 'Boxe et arts martiaux']] },
  { key: 'vitalite', label: 'Vitalité', items: [['💆', 'Massage et spa'], ['🦴', 'Kinésithérapie'], ['🦷', 'Dentiste'], ['🥗', 'Nutrition'], ['👓', 'Opticien'], ['🤰', 'Maman et bébé']] },
  { key: 'image', label: 'Image', items: [['📸', 'Photographe'], ['🎥', 'Vidéaste'], ['📱', 'Création de contenu'], ['🎨', 'Graphiste'], ['🧵', 'Styliste et couturier']] },
];

const WHEN: [string, string][] = [['', 'Quand vous voulez'], ['now', 'Ouvert maintenant'], ['evening', 'Ce soir (après 18 h)'], ['sat', 'Samedi'], ['sun', 'Dimanche']];
const TABS = [['all', 'Tous'], ['soins', 'Prestations'], ['structure', 'Établissements'], ['independant', 'Coachs']] as const;
type Tab = (typeof TABS)[number][0];
type Open = 'what' | 'where' | 'when' | null;

export function HomeSearch({ biz }: { biz: Business[] }) {
  const router = useRouter();
  const box = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState<Open>(null);
  const [tab, setTab] = useState<Tab>('all');
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [when, setWhen] = useState('');
  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(null); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const cities = useMemo(() => [...new Set(biz.flatMap((b) => b.cities))].sort(), [biz]);
  const needle = norm(q.trim());
  const metiers = UNIVERSE_METIERS.map((u) => ({ ...u, items: u.items.filter(([, l]) => !needle || norm(l).includes(needle)) })).filter((u) => u.items.length);
  const pros = biz.filter((b) => (!needle || norm(`${b.name} ${b.sector_label}`).includes(needle))
    && (tab === 'all' || tab === 'soins' ? true : (b.profile ?? 'structure') === tab)).slice(0, 6);

  // Toute recherche ouvre la page générale ; un texte saisi lance l'assistant de recherche (IA du site).
  function go(next: { q?: string; activite?: string } = {}) {
    const p = new URLSearchParams();
    const text = (next.q ?? q).trim();
    if (text) p.set('ask', text);
    if (next.activite) p.set('activite', next.activite);
    if (city) p.set('ville', city);
    if (when) p.set('quand', when);
    if (tab === 'independant') p.set('type', 'coach');
    router.push(`/tout/?${p.toString()}`);
  }

  const seg = 'flex min-w-0 flex-1 items-center gap-2.5 rounded-full px-4 py-3 text-left text-sm transition md:py-3.5';
  return (
    <form ref={box} onSubmit={(e) => { e.preventDefault(); go(); }} className="relative z-20 mx-auto mt-6 text-left md:max-w-[760px] lg:mt-0 lg:max-w-none">
      <div className="flex flex-col gap-1 rounded-[28px] bg-white p-1.5 shadow-float ring-1 ring-line md:flex-row md:items-center md:rounded-full">
        <label className={`${seg} md:flex-[1.6] ${open === 'what' ? 'bg-blue-soft' : 'hover:bg-soft'}`}>
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-blue" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input id="home-q" value={q} onChange={(e) => { setQ(e.target.value); setOpen('what'); }} onFocus={() => setOpen('what')} placeholder="Toutes les prestations" autoComplete="off" className="w-full min-w-0 bg-transparent text-ink outline-none placeholder:text-ink/60" />
        </label>
        <span className="hidden h-7 w-px bg-line md:block" />
        <button type="button" onClick={() => setOpen(open === 'where' ? null : 'where')} className={`${seg} ${open === 'where' ? 'bg-blue-soft' : 'hover:bg-soft'}`}>
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-blue" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>
          <span className="truncate">{city || 'Toutes les villes'}</span>
        </button>
        <span className="hidden h-7 w-px bg-line md:block" />
        <button type="button" onClick={() => setOpen(open === 'when' ? null : 'when')} className={`${seg} ${open === 'when' ? 'bg-blue-soft' : 'hover:bg-soft'}`}>
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-blue" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
          <span className="truncate">{WHEN.find(([v]) => v === when)?.[1]}</span>
        </button>
        <button type="submit" className="rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue md:py-3.5">Rechercher</button>
      </div>

      {open === 'what' && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-[70vh] overflow-y-auto rounded-3xl bg-white p-4 shadow-float ring-1 ring-line md:right-auto md:w-[520px] md:p-5">
          <div className="flex flex-wrap gap-2">
            {TABS.map(([k, l]) => (
              <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition ${tab === k ? 'bg-navy text-white ring-navy' : 'bg-white text-ink ring-line hover:ring-blue'}`}>{l}</button>
            ))}
          </div>
          {(tab === 'all' || tab === 'soins') && (
            <div className="mt-4">
              <button type="button" onClick={() => go({ q: '' })} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-soft">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-soft text-lg">✨</span>
                <span className="font-medium">Toutes les prestations</span>
              </button>
              {metiers.map((u) => (
                <div key={u.key} className="mt-3">
                  <p className="px-2 text-xs font-semibold uppercase tracking-wider text-blue">{u.label}</p>
                  {u.items.map(([icon, label]) => (
                    <button key={label} type="button" onClick={() => go({ q: label === 'Maman et bébé' ? 'prénatal' : label.split(' ')[0] })} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-soft">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-soft text-lg">{icon}</span>
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
          {tab !== 'soins' && (
            <div className="mt-4">
              <p className="px-2 text-xs font-semibold uppercase tracking-wider text-blue">{tab === 'independant' ? 'Coachs indépendants' : tab === 'structure' ? 'Établissements' : 'Pros'}</p>
              {pros.length === 0 && <p className="px-2 py-3 text-sm text-muted">Aucun pro ne correspond pour l’instant.</p>}
              {pros.map((b) => (
                <Link key={b.slug} href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} prefetch={false} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-soft">
                  <Avatar name={b.name} url={b.logo_url} size="h-10 w-10 text-xs" />
                  <span className="min-w-0">
                    <b className="block truncate font-medium">{b.name}</b>
                    <span className="block truncate text-xs text-muted">{b.sector_label} · {b.cities[0] ?? ''}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
      {open === 'where' && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-3xl bg-white p-3 shadow-float ring-1 ring-line md:left-[34%] md:right-auto md:w-72">
          {['', ...cities].map((c) => (
            <button key={c || 'all'} type="button" onClick={() => { setCity(c); setOpen(null); }} className={`block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-soft ${city === c ? 'font-semibold text-blue' : ''}`}>{c || 'Toutes les villes'}</button>
          ))}
        </div>
      )}
      {open === 'when' && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-3xl bg-white p-3 shadow-float ring-1 ring-line md:left-[62%] md:right-auto md:w-64">
          {WHEN.map(([v, l]) => (
            <button key={v || 'any'} type="button" onClick={() => { setWhen(v); setOpen(null); }} className={`block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-soft ${when === v ? 'font-semibold text-blue' : ''}`}>{l}</button>
          ))}
        </div>
      )}
    </form>
  );
}
