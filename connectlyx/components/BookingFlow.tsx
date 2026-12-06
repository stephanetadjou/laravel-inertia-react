'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { type BusinessDetail, type MyAppointment, type Slots, bookSlot, formatPrice, getBusiness, getSlots, icsHref } from '@/lib/api';
import { useAccount } from '@/lib/auth';

/*
 * Réserver dans Belyah (maquette « Réserver un créneau ») : prestation,
 * intervenant, jour, heure, nom et WhatsApp, puis confirmation. Créneaux
 * réels du SaaS ; compte connecté = nom et numéro déjà connus.
 */

const DAY = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return { wd: d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''), n: d.getDate(), m: d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '') };
};

export function BookingFlow() {
  const params = useSearchParams();
  const slug = params.get('s') ?? '';
  const [account] = useAccount();
  const [b, setB] = useState<BusinessDetail | null | undefined>(undefined);
  const [item, setItem] = useState<number | null>(Number(params.get('item')) || null);
  const [store, setStore] = useState<number | null>(null);
  const [staff, setStaff] = useState<number | null>(null);
  const [slots, setSlots] = useState<Slots | null>(null);
  // ?date=AAAA-MM-JJ : jour choisi depuis les résultats de recherche.
  const [date, setDate] = useState<string | null>(params.get('date'));
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<MyAppointment | null>(null);

  useEffect(() => {
    getBusiness(slug).then((x) => {
      setB(x);
      const first = x?.stores.find((s) => s.bookable) ?? x?.stores[0];
      setStore(first?.id ?? null);
      if (!item) setItem(x?.services.find((s) => s.bookable)?.id ?? null);
    });
  }, [slug]);

  const services = useMemo(() => (b?.services ?? []).filter((s) => s.bookable), [b]);
  const chosen = services.find((s) => s.id === item);

  useEffect(() => {
    if (!item || !store) return;
    setSlots(null);
    setTime(null);
    getSlots(slug, { store, items: [item], date: date ?? undefined, staff })
      .then((s) => {
        setSlots(s);
        setDate(s.date);
      })
      .catch(() => setErrors({ form: 'Créneaux indisponibles pour le moment.' }));
  }, [item, store, staff, date, slug]);

  if (b === undefined) return <div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (b === null) return <p className="p-10 text-center text-muted">Entreprise introuvable.</p>;

  if (done) {
    const d = DAY(done.starts_at.slice(0, 10));
    return (
      <div className="mx-auto max-w-md px-5 py-10 text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-emerald-50 text-5xl text-emerald-600">✓</div>
        <h1 className="mt-4 font-display text-3xl font-bold">C’est réservé !</h1>
        <p className="mt-2 text-muted">
          {d.wd} {d.n} {d.m} à {done.starts_at.slice(11, 16)} chez {b.name}
          {done.status === 'requested' ? ' : en attente de confirmation par l’entreprise.' : '.'}
        </p>
        <div className="mt-5 rounded-2xl border border-line p-4 text-left">
          <b>{done.service}</b>
          <p className="text-sm text-muted">{[done.store.name, done.store.city].filter(Boolean).join(', ')}{done.price ? ` · ${formatPrice(done.price)}` : ''}</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={icsHref(done)} download="rdv.ics" className="cx-btn-ghost">📅 Calendrier</a>
          <Link href="/mes-rdv/" className="cx-btn">Mes RDV</Link>
        </div>
        <p className="mt-4 text-xs text-muted">L’entreprise est prévenue sur WhatsApp. Rappel la veille.</p>
      </div>
    );
  }

  const submit = async () => {
    if (!item || !store || !date || !time) return;
    setBusy(true);
    setErrors({});
    const r = await bookSlot(slug, { store, items: [item], date, time, staff, name, phone, website: '' });
    setBusy(false);
    if (!r.ok) return setErrors(r.errors);
    setDone(r.appointment);
    window.scrollTo(0, 0);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-4 md:grid md:grid-cols-[1fr_340px] md:gap-8 md:py-8">
      <div className="min-w-0">
        <Link href={`/entreprise/?s=${encodeURIComponent(slug)}`} prefetch={false} className="text-sm text-muted">‹ {b.name}</Link>
        <h1 className="mt-1 font-display text-2xl font-bold md:text-3xl">Réserver un créneau</h1>

        <h2 className="mb-2 mt-5 text-sm font-semibold">Prestation</h2>
        {services.length === 0 && <p className="text-sm text-muted">Aucune prestation réservable en ligne pour le moment.</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          {services.map((s) => (
            <button key={s.id} type="button" onClick={() => setItem(s.id)} className={`rounded-2xl border p-3 text-left ${s.id === item ? 'border-2 border-green bg-green-soft' : 'border-line bg-white'}`}>
              <b className="block">{s.name}</b>
              <span className="text-sm text-muted">{[s.duration_minutes ? `${s.duration_minutes} min` : null, formatPrice(s.price)].filter(Boolean).join(' · ')}</span>
            </button>
          ))}
        </div>

        {b.stores.filter((s) => s.bookable).length > 1 && (
          <>
            <h2 className="mb-2 mt-5 text-sm font-semibold">Où ?</h2>
            <div className="flex flex-wrap gap-2">
              {b.stores.filter((s) => s.bookable).map((s) => (
                <button key={s.id} type="button" className="cx-chip" aria-pressed={s.id === store} onClick={() => setStore(s.id)}>{s.name}</button>
              ))}
            </div>
          </>
        )}

        {slots && slots.staff.length > 0 && (
          <>
            <h2 className="mb-2 mt-5 text-sm font-semibold">Avec qui ?</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="cx-chip" aria-pressed={staff === null} onClick={() => setStaff(null)}>Peu importe</button>
              {slots.staff.map((p) => (
                <button key={p.id} type="button" className="cx-chip" aria-pressed={staff === p.id} onClick={() => setStaff(p.id)}>{p.name}</button>
              ))}
            </div>
          </>
        )}

        <h2 className="mb-2 mt-5 text-sm font-semibold">Jour</h2>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {(slots?.days ?? []).slice(0, 21).map((iso) => {
            const d = DAY(iso);
            return (
              <button key={iso} type="button" onClick={() => setDate(iso)} className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border text-sm ${iso === date ? 'border-navy bg-navy text-white' : 'border-line bg-white'}`}>
                <span className="capitalize">{d.wd}</span>
                <b>{d.n}</b>
              </button>
            );
          })}
          {slots && slots.days.length === 0 && <p className="text-sm text-muted">Aucun jour libre dans les semaines à venir.</p>}
        </div>

        <h2 className="mb-2 mt-5 text-sm font-semibold">Heure</h2>
        {!slots && item && <div className="h-10 animate-pulse rounded-xl bg-soft" />}
        <div className="flex flex-wrap gap-2">
          {(slots?.slots ?? []).map((t) => (
            <button key={t} type="button" className="cx-chip w-20 justify-center" aria-pressed={t === time} onClick={() => setTime(t)}>{t.replace(':', ' h ')}</button>
          ))}
          {slots && slots.slots.length === 0 && <p className="text-sm text-muted">Plus de créneau ce jour-là : choisissez un autre jour.</p>}
        </div>
        {errors.time && <p className="mt-2 text-sm text-warn">{errors.time}</p>}

        {account === null && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Votre nom
              <input className="cx-input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              {errors.name && <span className="text-warn">{errors.name}</span>}
            </label>
            <label className="text-sm font-semibold">
              WhatsApp (rappel la veille)
              <input className="cx-input mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="+241 77 12 34 56" />
              {errors.phone && <span className="text-warn">{errors.phone}</span>}
            </label>
          </div>
        )}
        {account && <p className="mt-5 rounded-xl bg-soft p-3 text-sm">👤 {account.name} · +{account.phone} ✓</p>}
      </div>

      {/* Téléphone : barre compacte au-dessus des onglets ; ordinateur : récapitulatif fixe à droite. */}
      <aside className="sticky bottom-16 z-10 -mx-4 mt-6 border-t border-line bg-white px-4 py-3 shadow-float md:top-24 md:mx-0 md:mt-0 md:self-start md:rounded-2xl md:border md:p-4">
        <div className="hidden items-center gap-3 md:flex">
          <Avatar name={b.name} url={b.logo_url} size="h-10 w-10 text-sm" />
          <div className="min-w-0">
            <b className="block truncate">{chosen?.name ?? 'Choisissez une prestation'}</b>
            <span className="text-xs text-muted">{b.name}</span>
          </div>
        </div>
        {errors.form && <p className="mb-2 text-sm text-warn md:mt-2">{errors.form}</p>}
        <div className="flex items-center gap-3 md:mt-2 md:block">
          <div className="min-w-0 flex-1 text-sm">
            {date && time ? (
              <span className="block truncate">📅 {DAY(date).wd} {DAY(date).n} {DAY(date).m} · {time.replace(':', ' h ')}</span>
            ) : (
              <span className="block truncate text-muted">Choisissez un créneau</span>
            )}
            {chosen?.price ? <b className="font-display md:mt-1 md:block md:text-right md:text-lg">{formatPrice(chosen.price)}</b> : null}
          </div>
          <button type="button" className="cx-btn shrink-0 md:mt-3 md:w-full" disabled={!time || busy || (account === null && (!name || !phone))} onClick={submit}>
            {busy ? 'Réservation…' : 'Confirmer'}
          </button>
        </div>
        <p className="mt-2 hidden text-xs text-muted md:block">Paiement sur place. L’entreprise est prévenue sur WhatsApp.</p>
      </aside>
    </div>
  );
}
