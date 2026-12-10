'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type CxEvent, formatPrice, listEvents, registerEvent, sectorCover } from '@/lib/api';
import { rememberChat } from '@/lib/local';

/* Événements des entreprises : cartes, fenêtre d'inscription, page avec filtres, rangée de l'accueil. */

const when = (iso: string) => new Date(iso).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function EventCard({ e, onOpen, wide = false }: { e: CxEvent; onOpen: () => void; wide?: boolean }) {
  const d = new Date(e.starts_at);
  return (
    <button type="button" onClick={onOpen} className={`${wide ? 'w-full' : 'w-64 shrink-0 snap-start'} overflow-hidden rounded-2xl border border-line bg-white text-left shadow-card transition hover:border-green`}>
      <div className="relative h-28 bg-navy">
        <img src={e.image_url ?? sectorCover(e.business?.sector ?? 'pro')} alt="" loading="lazy" className={`h-full w-full object-cover ${e.image_url ? '' : 'opacity-50'}`} />
        <span className="absolute left-2 top-2 rounded-xl bg-white px-2 py-1 text-center leading-none text-ink shadow">
          <b className="block font-display text-lg">{d.getDate()}</b>
          <span className="text-[10px] uppercase">{d.toLocaleDateString('fr-FR', { month: 'short' })}</span>
        </span>
        <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-ink">{e.price ? formatPrice(e.price) : 'Gratuit'}</span>
      </div>
      <div className="p-3">
        <p className="line-clamp-2 font-display text-sm font-bold leading-snug">{e.title}</p>
        <p className="mt-1 truncate text-xs text-muted">🕒 {when(e.starts_at)}</p>
        <p className="truncate text-xs text-muted">📍 {[e.venue, e.city].filter(Boolean).join(', ') || '—'}</p>
        {e.business && <p className="mt-1 truncate text-xs font-semibold text-green-text">{e.business.name}</p>}
        {e.places_left !== null && <p className={`mt-1 text-xs font-semibold ${e.places_left === 0 ? 'text-warn' : ''}`}>{e.places_left === 0 ? 'Complet' : `${e.places_left} place${e.places_left > 1 ? 's' : ''} restante${e.places_left > 1 ? 's' : ''}`}</p>}
      </div>
    </button>
  );
}

export function EventModal({ e, onClose }: { e: CxEvent; onClose: () => void }) {
  const [form, setForm] = useState({ name: '', phone: '', seats: 1, website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const full = e.places_left === 0;
  return (
    <div role="dialog" aria-modal="true" aria-label={e.title} className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button type="button" aria-label="Fermer" className="absolute inset-0 bg-navy/70" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white sm:max-w-lg sm:rounded-3xl">
        <div className="relative h-44 bg-navy">
          <img src={e.image_url ?? sectorCover(e.business?.sector ?? 'pro')} alt="" className={`h-full w-full object-cover ${e.image_url ? '' : 'opacity-60'}`} />
          <button type="button" onClick={onClose} aria-label="Fermer" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-xl text-ink">×</button>
        </div>
        <div className="p-5">
          {e.business && (
            <Link href={`/entreprise/?s=${encodeURIComponent(e.business.slug)}`} className="text-xs font-semibold uppercase tracking-wide text-green-text">
              {e.business.name} →
            </Link>
          )}
          <h3 className="mt-1 font-display text-xl font-bold">{e.title}</h3>
          <p className="mt-2 text-sm">🕒 {when(e.starts_at)}</p>
          <p className="text-sm">📍 {[e.venue, e.city].filter(Boolean).join(', ') || '—'}</p>
          <p className="text-sm font-semibold">🎟 {e.price ? formatPrice(e.price) : 'Gratuit'}{e.places_left !== null ? ` · ${full ? 'complet' : `${e.places_left} place(s) restante(s)`}` : ''}</p>
          {e.description && <p className="mt-3 whitespace-pre-line text-sm text-ink/80">{e.description}</p>}

          {state === 'done' ? (
            <p className="mt-5 rounded-2xl bg-green-soft p-4 text-sm font-semibold text-green-text">C’est noté ! {e.business?.name ?? 'L’organisateur'} vous confirme votre inscription sur WhatsApp.</p>
          ) : full ? (
            <p className="mt-5 rounded-2xl bg-warn-soft p-4 text-sm text-warn">Cet événement est complet.</p>
          ) : (
            <form
              className="mt-5 space-y-3"
              onSubmit={async (ev) => {
                ev.preventDefault();
                setState('sending');
                const r = await registerEvent(e.id, form);
                if (r.ok) {
                  setState('done');
                  if (e.business) rememberChat({ slug: e.business.slug, name: `${e.title} · ${e.business.name}`, sector_label: 'Événement', city: e.city, logo_url: e.business.logo_url, kind: 'rdv', url: `/evenements/?e=${e.id}` });
                } else {
                  setErrors(r.errors);
                  setState('idle');
                }
              }}
            >
              <div className="grid grid-cols-[1fr_90px] gap-2">
                <input className="cx-input" required maxLength={120} placeholder="Votre nom" value={form.name} onChange={(x) => setForm({ ...form, name: x.target.value })} />
                <select className="cx-input" value={form.seats} onChange={(x) => setForm({ ...form, seats: Number(x.target.value) })} aria-label="Places">
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} pl.</option>)}
                </select>
              </div>
              <input className="cx-input" required type="tel" maxLength={30} placeholder="Votre numéro WhatsApp" value={form.phone} onChange={(x) => setForm({ ...form, phone: x.target.value })} />
              <input type="text" tabIndex={-1} autoComplete="off" className="hidden" value={form.website} onChange={(x) => setForm({ ...form, website: x.target.value })} />
              {Object.values(errors).map((m) => <p key={m} className="text-xs text-warn">{m}</p>)}
              <button type="submit" className="cx-btn w-full py-3" disabled={state === 'sending'}>{state === 'sending' ? 'Inscription…' : 'Je m’inscris'}</button>
              <p className="text-xs text-muted">Vos coordonnées sont transmises uniquement à l’organisateur.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* Rangée « Événements à venir » (accueil, fiche entreprise). */
export function EventsRow({ events, title = 'Événements à venir' }: { events: CxEvent[]; title?: string }) {
  const [open, setOpen] = useState<CxEvent | null>(null);
  if (events.length === 0) return null;
  return (
    <section className="mx-auto max-w-page py-4 sm:py-6">
      <div className="flex items-end justify-between px-4">
        <h2 className="font-display text-lg font-bold sm:text-2xl">🎉 {title}</h2>
        <Link href="/evenements/" className="text-sm font-semibold text-green-text">Voir tout →</Link>
      </div>
      <div className="mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {events.map((e) => <EventCard key={e.id} e={e} onOpen={() => setOpen(e)} />)}
      </div>
      {open && <EventModal e={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

export function HomeEvents({ city }: { city?: string }) {
  const [events, setEvents] = useState<CxEvent[]>([]);
  useEffect(() => {
    listEvents({ city }).then((r) => setEvents(r.events)).catch(() => setEvents([]));
  }, [city]);
  return <EventsRow events={events.slice(0, 10)} />;
}

/* Onglet Événements : filtres ville, période, gratuit. */
export function AllEvents() {
  const [city, setCity] = useState('');
  const [period, setPeriod] = useState('');
  const [free, setFree] = useState(false);
  const [data, setData] = useState<{ events: CxEvent[]; cities: string[] } | null>(null);
  const [open, setOpen] = useState<CxEvent | null>(null);

  useEffect(() => {
    listEvents({ city, period, free: free ? '1' : '' }).then(setData).catch(() => setData({ events: [], cities: [] }));
  }, [city, period, free]);

  // Lien direct /evenements/?e=ID (depuis Mes RDV).
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get('e'));
    if (id && data) setOpen(data.events.find((x) => x.id === id) ?? null);
  }, [data]);

  const chip = (on: boolean) => `shrink-0 rounded-full border px-3 py-1.5 text-sm ${on ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink'}`;
  return (
    <section className="mx-auto max-w-page px-4 py-6 sm:py-10">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">🎉 Événements</h1>
      <p className="mt-1 text-sm text-muted">Ateliers, soirées, portes ouvertes, tournois… organisés par les entreprises de votre ville.</p>
      <div className="sticky top-16 z-10 -mx-4 mt-4 space-y-2 bg-white/95 px-4 py-2 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {[['', 'Tout'], ['today', 'Aujourd’hui'], ['weekend', 'Ce week-end'], ['month', 'Ce mois-ci']].map(([v, l]) => (
            <button key={v} type="button" className={chip(period === v)} onClick={() => setPeriod(v)}>{l}</button>
          ))}
          <button type="button" className={chip(free)} onClick={() => setFree(!free)}>Gratuit</button>
        </div>
        {data && data.cities.length > 0 && (
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
            {data.cities.map((c) => (
              <button key={c} type="button" className={`${chip(city === c)} text-xs`} onClick={() => setCity(city === c ? '' : c)}>📍 {c}</button>
            ))}
          </div>
        )}
      </div>
      <p className="mt-3 text-sm font-semibold">{data ? `${data.events.length} événement${data.events.length > 1 ? 's' : ''}` : ''}</p>
      {data && data.events.length === 0 && <p className="mt-4 rounded-2xl border border-dashed border-line p-8 text-center text-muted">Pas d’événement pour ces filtres pour le moment.</p>}
      <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {data?.events.map((e) => <EventCard key={e.id} e={e} wide onOpen={() => setOpen(e)} />)}
      </div>
      {open && <EventModal e={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
