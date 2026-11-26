'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Initials } from '@/components/Directory';
import { type BusinessDetail, type Item, formatPrice, getBusiness, isMock, sendContact, waLink } from '@/lib/api';

/* Fiche entreprise : présentation, prestations et produits, établissements, contact et rendez-vous. */

export function BusinessPage() {
  const slug = useSearchParams().get('s') ?? '';
  const [b, setB] = useState<BusinessDetail | null | undefined>(undefined);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return setB(null);
    getBusiness(slug).then(setB).catch(() => setError(true));
  }, [slug]);

  useEffect(() => {
    if (b) document.title = `${b.name} · ConnectlyX`;
  }, [b]);

  if (error) return <Notice text="La fiche est momentanément indisponible. Réessayez dans un instant." />;
  if (b === undefined) return <div className="mx-auto mt-10 h-64 max-w-page animate-pulse rounded-2xl bg-soft" />;
  if (b === null) return <Notice text="Cette entreprise n’est pas (ou plus) sur ConnectlyX." />;

  const whatsapp = b.stores.find((s) => s.whatsapp)?.whatsapp ?? null;
  const wa = waLink(whatsapp, `Bonjour ${b.name}, je vous ai trouvé sur ConnectlyX.`);
  const groups = groupBy(b.services);

  return (
    <>
      <section className="cx-network text-white">
        <div className="mx-auto max-w-page px-4 py-10">
          <Link href="/#annuaire" className="text-sm text-white/70 hover:text-sun">
            ← Toutes les entreprises
          </Link>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Initials name={b.name} size="h-16 w-16 text-2xl" />
              <div>
                <h1 className="font-display text-3xl font-bold sm:text-4xl">{b.name}</h1>
                <p className="mt-1 text-white/80">
                  {b.sector_label} · {[...b.cities, b.country_label].join(', ')}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {b.booking && (
                <a href={b.booking.url} className="cx-btn px-5 py-3">
                  Prendre rendez-vous
                </a>
              )}
              <a href="#contact" className="inline-flex items-center rounded-xl border border-white/30 px-5 py-3 font-semibold hover:border-sun hover:text-sun">
                Écrire à l’entreprise
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-page gap-8 px-4 py-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {isMock && <p className="rounded-xl bg-sun/30 p-3 text-sm">Fiche d’exemple : la réservation et l’envoi sont simulés.</p>}
          {b.description && (
            <section>
              <h2 className="font-display text-xl font-bold">Présentation</h2>
              <p className="mt-2 whitespace-pre-line text-ink/80">{b.description}</p>
            </section>
          )}

          {b.services.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-bold">Prestations</h2>
              {groups.map(([cat, items]) => (
                <div key={cat} className="mt-4">
                  {groups.length > 1 && <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{cat}</h3>}
                  <ItemList items={items} bookingUrl={b.booking?.url ?? null} />
                </div>
              ))}
            </section>
          )}

          {b.products.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-bold">Produits</h2>
              <div className="mt-4">
                <ItemList items={b.products} bookingUrl={null} />
              </div>
            </section>
          )}

          {b.stores.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-bold">{b.stores.length > 1 ? 'Nos adresses' : 'Adresse'}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {b.stores.map((s) => (
                  <li key={s.id} className="rounded-xl border border-line p-4">
                    <b>{s.name}</b>
                    {s.city && <span className="block text-sm text-muted">{s.city}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {b.booking && (
            <div className="rounded-2xl bg-navy p-5 text-white">
              <h2 className="font-display text-lg font-bold">Réserver en ligne</h2>
              <p className="mt-1 text-sm text-white/80">{b.booking.welcome || 'Choisissez votre prestation et un créneau libre. Confirmation sur WhatsApp.'}</p>
              <a href={b.booking.url} className="cx-btn mt-4 w-full">
                Voir les créneaux
              </a>
            </div>
          )}
          <ContactForm b={b} />
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className="cx-btn-ghost w-full">
              Écrire directement sur WhatsApp
            </a>
          )}
        </aside>
      </div>
    </>
  );
}

function ItemList({ items, bookingUrl }: { items: Item[]; bookingUrl: string | null }) {
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line">
      {items.map((i) => (
        <li key={i.id} className="flex items-center justify-between gap-4 p-4">
          <div>
            <b>{i.name}</b>
            {i.duration_minutes ? <span className="block text-sm text-muted">{duration(i.duration_minutes)}</span> : null}
          </div>
          <div className="flex items-center gap-3 text-right">
            {formatPrice(i.price) && <span className="font-semibold">{formatPrice(i.price)}</span>}
            {bookingUrl && i.bookable && (
              <a href={bookingUrl} className="hidden rounded-lg bg-green-soft px-3 py-1.5 text-sm font-semibold text-green-text hover:bg-green hover:text-white sm:inline-block">
                Réserver
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function ContactForm({ b }: { b: BusinessDetail }) {
  const [form, setForm] = useState({ name: '', phone: '', message: '', website: '', store_id: b.stores[0]?.id });
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const field = (k: 'name' | 'phone' | 'message') => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }),
    'aria-invalid': !!errors[k],
  });

  if (state === 'sent') {
    return (
      <div id="contact" className="rounded-2xl border border-green bg-green-soft p-5">
        <h2 className="font-display text-lg font-bold text-green-text">Message envoyé</h2>
        <p className="mt-1 text-sm">{b.name} vous répond sur WhatsApp au numéro indiqué.</p>
      </div>
    );
  }

  return (
    <form
      id="contact"
      className="space-y-3 rounded-2xl border border-line p-5 shadow-card"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('sending');
        const r = await sendContact(b.slug, form);
        if (r.ok) return setState('sent');
        setErrors(r.errors);
        setState('idle');
      }}
    >
      <h2 className="font-display text-lg font-bold">Écrire à l’entreprise</h2>
      <Field label="Votre nom" error={errors.name}>
        <input className="cx-input" autoComplete="name" required maxLength={120} {...field('name')} />
      </Field>
      <Field label="Votre numéro WhatsApp" error={errors.phone}>
        <input className="cx-input" type="tel" autoComplete="tel" required maxLength={30} placeholder="077 12 34 56" {...field('phone')} />
      </Field>
      {b.stores.length > 1 && (
        <Field label="Établissement">
          <select className="cx-input" value={form.store_id} onChange={(e) => setForm({ ...form, store_id: Number(e.target.value) })}>
            {b.stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Votre message" error={errors.message}>
        <textarea className="cx-input" rows={4} required maxLength={1000} placeholder="Votre question, le jour qui vous arrange…" {...field('message')} />
      </Field>
      {/* Piège à robots : invisible pour une personne. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
      {errors.form && <p className="text-sm text-warn">{errors.form}</p>}
      <button type="submit" className="cx-btn w-full" disabled={state === 'sending'}>
        {state === 'sending' ? 'Envoi…' : 'Envoyer'}
      </button>
      <p className="text-xs text-muted">Vos coordonnées sont transmises uniquement à {b.name}, pour vous répondre.</p>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-warn">{error}</span>}
    </label>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <div className="mx-auto max-w-page px-4 py-20 text-center">
      <p className="text-lg text-muted">{text}</p>
      <Link href="/" className="cx-btn mt-6">
        Retour à l’annuaire
      </Link>
    </div>
  );
}

function duration(min: number): string {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`;
}

function groupBy(items: Item[]): [string, Item[]][] {
  const map = new Map<string, Item[]>();
  items.forEach((i) => map.set(i.category ?? 'Prestations', [...(map.get(i.category ?? 'Prestations') ?? []), i]));
  return [...map.entries()];
}
