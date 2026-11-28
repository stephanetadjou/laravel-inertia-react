'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { OtpLogin } from '@/components/OtpLogin';
import { type Option, createBusiness, getOptions } from '@/lib/api';
import { useAccount } from '@/lib/auth';

/*
 * « Créer une annonce » : l'entreprise, son catalogue en photos et le
 * compte de la personne. « Créer » appelle l'API du SaaS, qui crée
 * l'entreprise sur l'offre Gratuit et publie sa vitrine.
 */

type Row = { key: number; type: 'service' | 'product'; name: string; price: string; duration: string; image: File | null };

let nextKey = 0;
const emptyRow = (type: Row['type'] = 'service'): Row => ({ key: ++nextKey, type, name: '', price: '', duration: '', image: null });

export function AddBusiness() {
  const [account] = useAccount();
  const [options, setOptions] = useState<{ sectors: Option[]; countries: Option[] } | null>(null);
  const [rows, setRows] = useState<Row[]>([emptyRow()]);
  const [logo, setLogo] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ slug: string; login_url: string } | null>(null);

  useEffect(() => {
    getOptions().then(setOptions).catch(() => setErrors({ form: 'Le formulaire est momentanément indisponible.' }));
  }, []);

  const setRow = (key: number, change: Partial<Row>) => setRows(rows.map((r) => (r.key === key ? { ...r, ...change } : r)));

  if (done) {
    return (
      <section className="mx-auto -mt-10 max-w-2xl px-4 pb-20">
        <div className="rounded-3xl bg-white p-8 text-center shadow-float">
          <p className="text-4xl">🎉</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Votre entreprise est en ligne</h2>
          <p className="mt-2 text-muted">{account ? 'Votre vitrine est publiée sur Fahber. Une confirmation vous a été envoyée sur WhatsApp. Retrouvez vos entreprises dans votre profil.' : 'Votre vitrine est publiée sur Fahber et votre espace ClientlyX est prêt. Connectez-vous avec votre email pour ajouter d’autres photos, vos horaires et la réservation en ligne.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/entreprise/?s=${encodeURIComponent(done.slug)}`} className="cx-btn">
              Voir ma vitrine
            </Link>
            {account ? (
              <>
                <Link href="/profil/" className="cx-btn-ghost">Mes entreprises</Link>
                <button type="button" className="cx-btn-ghost" onClick={() => setDone(null)}>+ Ajouter une autre entreprise</button>
              </>
            ) : (
              <a href={done.login_url} className="cx-btn-ghost">
                Ouvrir mon espace ClientlyX
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (account === undefined) return <div className="mx-auto -mt-10 h-64 max-w-3xl animate-pulse rounded-3xl bg-soft" />;
  if (account === null) {
    return (
      <section className="mx-auto -mt-10 max-w-md px-4 pb-20">
        <div className="rounded-3xl bg-white shadow-float">
          <OtpLogin title="D’abord, vérifiez votre numéro" />
        </div>
      </section>
    );
  }

  return (
    <form
      className="mx-auto -mt-10 max-w-3xl space-y-6 px-4 pb-20"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        if (logo) form.set('logo', logo);
        rows.filter((r) => r.name.trim()).forEach((r, i) => {
          form.set(`items[${i}][type]`, r.type);
          form.set(`items[${i}][name]`, r.name.trim());
          if (r.price) form.set(`items[${i}][price]`, r.price);
          if (r.duration && r.type === 'service') form.set(`items[${i}][duration_minutes]`, r.duration);
          if (r.image) form.set(`items[${i}][image]`, r.image);
        });
        setSending(true);
        const result = await createBusiness(form);
        setSending(false);
        if (result.ok) {
          setDone(result);
          window.scrollTo(0, 0);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          setErrors(result.errors);
          document.querySelector('[data-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }}
    >
      <Card title="1. Votre entreprise">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom de l’entreprise" name="organization_name" errors={errors} required className="sm:col-span-2" />
          <Select label="Activité" name="sector" options={options?.sectors} errors={errors} />
          <Select label="Pays" name="country" options={options?.countries} errors={errors} />
          <Field label="Ville" name="city" errors={errors} required placeholder="Libreville" />
          <Field label="Numéro WhatsApp de l’entreprise" name="whatsapp" type="tel" errors={errors} required placeholder="077 12 34 56" />
          <Field label="Slogan" name="slogan" errors={errors} maxLength={120} placeholder="Ex. : La coupe parfaite, à l’heure" className="sm:col-span-2" />
          <Area label="Le problème que vous résolvez pour vos clients" name="problem" errors={errors} placeholder="Ex. : Plus d’attente : vous réservez votre créneau et on vous rappelle la veille." />
          <Area label="Présentation" name="description" errors={errors} placeholder="Qui vous êtes, ce qui vous distingue." />
          <Field label="Site web (facultatif)" name="website" type="url" errors={errors} placeholder="https://" />
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Image de profil (logo ou photo)</span>
            <input type="file" accept="image/*" className="block w-full text-sm" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} />
            <Err msg={errors.logo} />
          </label>
        </div>
      </Card>

      <Card title="2. Vos prestations et produits" sub="Ils s’affichent sur votre vitrine avec leur photo. Vous pourrez en ajouter d’autres ensuite.">
        <ul className="space-y-3">
          {rows.map((r, i) => (
            <li key={r.key} className="grid gap-2 rounded-2xl border border-line p-3 sm:grid-cols-[120px_1fr_110px_100px] sm:items-end">
              <label className="block text-xs">
                <span className="mb-1 block font-medium">Type</span>
                <select className="cx-input py-2" value={r.type} onChange={(e) => setRow(r.key, { type: e.target.value as Row['type'] })}>
                  <option value="service">Prestation</option>
                  <option value="product">Produit</option>
                </select>
              </label>
              <label className="block text-xs">
                <span className="mb-1 block font-medium">Nom</span>
                <input className="cx-input py-2" value={r.name} maxLength={120} onChange={(e) => setRow(r.key, { name: e.target.value })} placeholder={r.type === 'service' ? 'Ex. : Dégradé' : 'Ex. : Huile capillaire'} />
              </label>
              <label className="block text-xs">
                <span className="mb-1 block font-medium">Prix (FCFA)</span>
                <input className="cx-input py-2" type="number" min={0} value={r.price} onChange={(e) => setRow(r.key, { price: e.target.value })} />
              </label>
              <label className="block text-xs">
                <span className="mb-1 block font-medium">Durée (min)</span>
                <input className="cx-input py-2" type="number" min={5} disabled={r.type === 'product'} value={r.type === 'product' ? '' : r.duration} onChange={(e) => setRow(r.key, { duration: e.target.value })} />
              </label>
              <div className="flex items-center justify-between gap-3 sm:col-span-4">
                <label className="text-xs">
                  <span className="mr-2 font-medium">Photo</span>
                  <input type="file" accept="image/*" className="text-xs" onChange={(e) => setRow(r.key, { image: e.target.files?.[0] ?? null })} />
                </label>
                {rows.length > 1 && (
                  <button type="button" className="text-xs text-muted underline hover:text-warn" onClick={() => setRows(rows.filter((x) => x.key !== r.key))}>
                    Retirer
                  </button>
                )}
              </div>
              <Err msg={errors[`items.${i}.name`] || errors[`items.${i}.price`] || errors[`items.${i}.image`]} />
            </li>
          ))}
        </ul>
        {rows.length < 30 && (
          <div className="mt-3 flex gap-2">
            <button type="button" className="cx-btn-ghost py-2 text-sm" onClick={() => setRows([...rows, emptyRow('service')])}>
              + Prestation
            </button>
            <button type="button" className="cx-btn-ghost py-2 text-sm" onClick={() => setRows([...rows, emptyRow('product')])}>
              + Produit
            </button>
          </div>
        )}
      </Card>

      <Card title="3. Votre compte" sub="Offre Gratuit, sans carte bancaire. Vous pourrez ajouter d’autres entreprises à votre profil.">
        <p className="rounded-xl bg-soft p-3 text-sm">
          👤 <b>{account.name}</b> · +{account.phone} · vérifié par WhatsApp ✓
        </p>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-semibold text-green-text">Accès ClientlyX sur ordinateur (facultatif)</summary>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Field label="Email" name="email" type="email" errors={errors} autoComplete="email" />
            <Field label="Mot de passe (8 caractères minimum)" name="password" type="password" errors={errors} autoComplete="new-password" minLength={8} />
          </div>
        </details>
        <label className="mt-4 flex items-start gap-2 text-sm">
          <input type="checkbox" name="terms" value="1" className="mt-1" required />
          <span>J’accepte que mon entreprise soit publiée sur Fahber et les conditions d’utilisation de ClientlyX.</span>
        </label>
        <Err msg={errors.terms} />
        <label className="mt-3 flex items-start gap-2 text-sm">
          <input type="checkbox" name="tips" value="1" className="mt-1" />
          <span>J’accepte de recevoir les conseils ClientlyX pour attirer plus de clients (facultatif, désinscription à tout moment).</span>
        </label>
      </Card>

      {/* Piège à robots : invisible pour une personne. */}
      <input type="text" name="site_web" tabIndex={-1} autoComplete="off" className="hidden" />
      <Err msg={errors.form} />
      <button type="submit" className="cx-btn w-full py-4 text-base" disabled={sending || !options}>
        {sending ? 'Publication en cours…' : 'Publier mon annonce'}
      </button>
    </form>
  );
}

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Err({ msg }: { msg?: string }) {
  return msg ? (
    <span data-error className="mt-1 block text-xs text-warn sm:col-span-4">
      {msg}
    </span>
  ) : null;
}

type FieldProps = { label: string; name: string; errors: Record<string, string>; className?: string } & React.InputHTMLAttributes<HTMLInputElement>;

function Field({ label, name, errors, className = '', ...input }: FieldProps) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-medium">{label}</span>
      <input name={name} className="cx-input" aria-invalid={!!errors[name]} {...input} />
      <Err msg={errors[name]} />
    </label>
  );
}

function Area({ label, name, errors, placeholder }: { label: string; name: string; errors: Record<string, string>; placeholder?: string }) {
  return (
    <label className="block text-sm sm:col-span-2">
      <span className="mb-1 block font-medium">{label}</span>
      <textarea name={name} rows={3} maxLength={600} className="cx-input" placeholder={placeholder} />
      <Err msg={errors[name]} />
    </label>
  );
}

function Select({ label, name, options, errors }: { label: string; name: string; options?: Option[]; errors: Record<string, string> }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      <select name={name} className="cx-input" required defaultValue="">
        <option value="" disabled>
          Choisir…
        </option>
        {options?.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Err msg={errors[name]} />
    </label>
  );
}
