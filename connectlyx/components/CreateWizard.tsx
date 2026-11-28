'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { OtpLogin } from '@/components/OtpLogin';
import { type Option, createBusiness, getOptions } from '@/lib/api';
import { useAccount } from '@/lib/auth';

/*
 * Créer son entreprise en 5 minutes (maquette « Créer mon entreprise ») :
 * 1 secteur · 2 activités · 3 infos · 4 prestations proposées · 5 en ligne.
 * Code WhatsApp une seule fois avant ; vitrine publiée et confirmée sur WhatsApp.
 */

const ICON: Record<string, string> = { beaute: '✂️', sante: '🩺', optique: '👓', sport: '🏋️', formation: '🎓', location: '🚗', technique: '🔧', pro: '💼', immobilier: '🏠', commerce: '🛍️', autre: '✨' };
const SUBS: Record<string, string[]> = {
  beaute: ['Coiffure femme', 'Barbier', 'Onglerie', 'Institut et esthétique', 'Spa et massage', 'Maquillage'],
  sante: ['Cabinet médical', 'Kinésithérapie', 'Massage bien-être', 'Dentiste', 'Nutrition'],
  optique: ['Lunettes de vue', 'Lentilles', 'Examen de vue'],
  sport: ['Salle de sport', 'Coaching', 'Danse', 'Arts martiaux', 'Yoga'],
  formation: ['Cours particuliers', 'Auto-école', 'Langues', 'Informatique', 'Soutien scolaire'],
  location: ['Avec chauffeur', 'Sans chauffeur', 'Minibus', 'Transfert aéroport', 'Vente de véhicules'],
  technique: ['Garage', 'Plomberie', 'Électricité', 'Climatisation', 'Réparation téléphones'],
  pro: ['Photographe', 'Traiteur', 'Décoration', 'Événementiel', 'Conseil', 'Graphisme'],
  immobilier: ['Agence', 'Location', 'Vente', 'Gestion locative', 'Meublés'],
  commerce: ['Mode', 'Cosmétiques', 'Électronique', 'Alimentation', 'Maison et déco'],
};
type Row = { on: boolean; type: 'service' | 'product'; name: string; price: string; duration: string };
const s = (name: string, price: number, duration: number): Row => ({ on: true, type: 'service', name, price: String(price), duration: String(duration) });
const p = (name: string, price: number): Row => ({ on: true, type: 'product', name, price: String(price), duration: '' });
const SUGGEST: Record<string, Row[]> = {
  beaute: [s('Coupe femme', 8000, 45), s('Tresses', 15000, 180), s('Manucure', 6000, 40)],
  sante: [s('Consultation', 15000, 30), s('Séance', 20000, 60)],
  optique: [s('Examen de vue', 10000, 30), p('Monture', 35000)],
  sport: [s('Séance d’essai', 0, 60), s('Coaching individuel', 10000, 60), p('Abonnement mensuel', 25000)],
  formation: [s('Cours particulier', 5000, 60), s('Leçon de conduite', 10000, 60)],
  location: [s('Location à la journée', 50000, 1440), s('Transfert aéroport', 25000, 60)],
  technique: [s('Diagnostic', 10000, 60), s('Intervention', 20000, 120)],
  pro: [s('Prestation (1 h)', 20000, 60), s('Devis gratuit', 0, 30)],
  immobilier: [s('Visite d’un bien', 0, 30)],
  commerce: [p('Article phare', 10000), p('Nouveauté', 15000)],
};

export function CreateWizard() {
  const [account] = useAccount();
  const [options, setOptions] = useState<{ sectors: Option[]; countries: Option[] } | null>(null);
  const [step, setStep] = useState(1);
  const [sector, setSector] = useState('');
  const [subs, setSubs] = useState<string[]>([]);
  const [info, setInfo] = useState({ name: '', city: 'Libreville', district: '', whatsapp: '', email: '', slogan: '', country: 'GA' });
  const [multi, setMulti] = useState(false);
  const [logo, setLogo] = useState<File | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    getOptions().then(setOptions).catch(() => setErrors({ form: 'Formulaire momentanément indisponible.' }));
  }, []);
  useEffect(() => {
    if (account && !info.whatsapp) setInfo((x) => ({ ...x, whatsapp: `+${account.phone}` }));
  }, [account]);

  if (account === undefined) return <div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (account === null) return <OtpLogin title="D’abord, vérifiez votre numéro" />;

  if (done) {
    const url = `${window.location.origin}/entreprise/?s=${encodeURIComponent(done)}`;
    return (
      <div className="mx-auto max-w-md px-5 py-10 text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-emerald-50 text-5xl">🎉</div>
        <h1 className="mt-4 font-display text-3xl font-bold">{info.name} est en ligne !</h1>
        <p className="mt-2 text-muted">Votre vitrine est visible sur Fahber. La confirmation vous a été envoyée sur WhatsApp.</p>
        <div className="mt-5 space-y-2">
          <a href={`https://wa.me/?text=${encodeURIComponent(`Découvrez ${info.name} sur Fahber : ${url}`)}`} target="_blank" rel="noreferrer" className="cx-btn w-full bg-[#25D366]">Partager ma vitrine sur WhatsApp</a>
          <Link href={`/entreprise/?s=${encodeURIComponent(done)}`} className="cx-btn-ghost w-full">Voir ma vitrine</Link>
          <Link href={`/gerer/?s=${encodeURIComponent(done)}`} className="cx-btn-ghost w-full">Compléter : photos, horaires, bon plan</Link>
        </div>
        <p className="mt-4 text-xs text-muted">Astuce : placez votre entreprise sur la carte depuis Profil › 📍, une fois sur place.</p>
      </div>
    );
  }

  const next = () => {
    setErrors({});
    if (step === 1 && !sector) return setErrors({ form: 'Choisissez votre secteur.' });
    if (step === 3) {
      const e: Record<string, string> = {};
      if (info.name.trim().length < 2) e.name = 'Indiquez le nom de l’entreprise.';
      if (!info.city.trim()) e.city = 'Indiquez la ville.';
      if (!info.whatsapp.trim()) e.whatsapp = 'Indiquez le WhatsApp de l’entreprise.';
      if (Object.keys(e).length) return setErrors(e);
    }
    if (step === 2 && rows.length === 0) setRows((SUGGEST[sector] ?? [s('Prestation', 10000, 60)]).map((r) => ({ ...r })));
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const publish = async () => {
    setBusy(true);
    setErrors({});
    const f = new FormData();
    f.set('organization_name', info.name.trim());
    f.set('sector', sector);
    f.set('country', info.country);
    f.set('city', info.city.trim());
    f.set('whatsapp', info.whatsapp);
    if (info.slogan) f.set('slogan', info.slogan);
    if (info.email) f.set('email', info.email);
    f.set('description', [subs.join(' · '), info.district ? `Quartier : ${info.district}` : ''].filter(Boolean).join(' — '));
    f.set('terms', '1');
    if (logo) f.set('logo', logo);
    rows.filter((r) => r.on && r.name.trim()).forEach((r, i) => {
      f.set(`items[${i}][type]`, r.type);
      f.set(`items[${i}][name]`, r.name.trim());
      if (r.price !== '') f.set(`items[${i}][price]`, r.price);
      if (r.type === 'service' && r.duration) f.set(`items[${i}][duration_minutes]`, r.duration);
    });
    const r = await createBusiness(f);
    setBusy(false);
    if (r.ok) return setDone(r.slug);
    setErrors(r.errors);
    if (r.errors.organization_name || r.errors.city || r.errors.whatsapp) setStep(3);
  };

  const sectors = options?.sectors ?? [];

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="rounded-full bg-navy px-3 py-1 text-white">Étape {step}/5</span>
        <span className="text-muted">≈ 5 minutes · gratuit</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-line"><div className="h-full rounded-full bg-green transition-all" style={{ width: `${step * 20}%` }} /></div>

      {step === 1 && (
        <>
          <h1 className="mt-5 font-display text-2xl font-bold">Votre secteur</h1>
          <div className="mt-4 grid gap-2">
            {sectors.map((x) => (
              <button key={x.value} type="button" onClick={() => { setSector(x.value); setSubs([]); setRows([]); }} className={`flex items-center gap-3 rounded-2xl border p-3 text-left ${sector === x.value ? 'border-2 border-green bg-green-soft' : 'border-line bg-white'}`}>
                <span className="text-2xl">{ICON[x.value] ?? '✨'}</span>
                <b className="flex-1">{x.label}</b>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <h1 className="mt-5 font-display text-2xl font-bold">Vos activités</h1>
          <p className="text-sm text-muted">Plusieurs choix possibles : elles aident les clients à vous trouver.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(SUBS[sector] ?? ['Services', 'Produits']).map((x) => (
              <button key={x} type="button" className="cx-chip" aria-pressed={subs.includes(x)} onClick={() => setSubs(subs.includes(x) ? subs.filter((y) => y !== x) : [...subs, x])}>{x}</button>
            ))}
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <h1 className="mt-5 font-display text-2xl font-bold">Votre entreprise</h1>
          <div className="mt-4 space-y-3">
            <Field label="Nom de l’entreprise" error={errors.name ?? errors.organization_name}>
              <input className="cx-input" value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} maxLength={120} placeholder="Salon Kalia" />
            </Field>
            <p className="text-sm font-semibold">Avez-vous plusieurs sites ou boutiques ?</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="cx-chip justify-center" aria-pressed={!multi} onClick={() => setMulti(false)}>Un seul lieu</button>
              <button type="button" className="cx-chip justify-center" aria-pressed={multi} onClick={() => setMulti(true)}>Plusieurs sites</button>
            </div>
            {multi && <p className="rounded-xl bg-soft p-3 text-xs text-muted">Créez d’abord votre site principal ci-dessous (obligatoire). Les autres sites s’ajouteront ensuite depuis Gérer.</p>}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Ville" error={errors.city}><input className="cx-input" value={info.city} onChange={(e) => setInfo({ ...info, city: e.target.value })} /></Field>
              <Field label="Quartier"><input className="cx-input" value={info.district} onChange={(e) => setInfo({ ...info, district: e.target.value })} placeholder="Louis" /></Field>
            </div>
            <Field label="WhatsApp de l’entreprise" error={errors.whatsapp}>
              <input className="cx-input" value={info.whatsapp} onChange={(e) => setInfo({ ...info, whatsapp: e.target.value })} inputMode="tel" />
            </Field>
            <Field label="Slogan (facultatif)"><input className="cx-input" value={info.slogan} onChange={(e) => setInfo({ ...info, slogan: e.target.value })} maxLength={120} placeholder="Vos tresses tiennent, votre style reste." /></Field>
            <Field label="Email de l’entreprise (facultatif)" error={errors.email}><input className="cx-input" type="email" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} /></Field>
            <Field label="Logo (facultatif)"><input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} className="block w-full text-sm" /></Field>
          </div>
        </>
      )}

      {step === 4 && (
        <>
          <h1 className="mt-5 font-display text-2xl font-bold">Vos prestations</h1>
          <p className="text-sm text-muted">Proposées selon votre secteur : ajustez les prix, décochez, ajoutez. Les photos se mettent ensuite depuis Gérer.</p>
          <div className="mt-4 space-y-2">
            {rows.map((r, i) => (
              <div key={i} className="flex items-center gap-2 rounded-2xl border border-line bg-white p-2">
                <input type="checkbox" checked={r.on} onChange={(e) => setRows(rows.map((x, n) => (n === i ? { ...x, on: e.target.checked } : x)))} aria-label="Garder" />
                <input className="cx-input min-w-0 flex-1 py-2" placeholder="Nom de la prestation" value={r.name} onChange={(e) => setRows(rows.map((x, n) => (n === i ? { ...x, name: e.target.value } : x)))} />
                <input className="cx-input !w-24 shrink-0 py-2" type="number" min={0} value={r.price} onChange={(e) => setRows(rows.map((x, n) => (n === i ? { ...x, price: e.target.value } : x)))} aria-label="Prix" placeholder="Prix" />
              </div>
            ))}
            <button type="button" className="cx-btn-ghost w-full py-2 text-sm" onClick={() => setRows([...rows, s('', 0, 60)])}>+ Ajouter une prestation</button>
          </div>
        </>
      )}

      {step === 5 && (
        <>
          <h1 className="mt-5 font-display text-2xl font-bold">Prêt à publier</h1>
          <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-sm">
            <b className="font-display text-lg">{info.name}</b>
            <p className="text-muted">{ICON[sector]} {subs.join(' · ') || sectors.find((x) => x.value === sector)?.label} · {[info.district, info.city].filter(Boolean).join(', ')}</p>
            <p className="mt-2">💬 {info.whatsapp}</p>
            <p className="mt-2">{rows.filter((r) => r.on && r.name.trim()).length} prestation(s) au catalogue</p>
          </div>
          <p className="mt-3 text-xs text-muted">En publiant, vous acceptez que votre entreprise soit visible sur Fahber et les conditions d’utilisation de ClientlyX (offre Gratuit, sans carte bancaire).</p>
        </>
      )}

      {errors.form && <p className="mt-3 text-sm text-warn">{errors.form}</p>}
      <div className="mt-6 grid grid-cols-[auto_1fr] gap-2">
        {step > 1 ? <button type="button" className="cx-btn-ghost" onClick={() => setStep(step - 1)}>Retour</button> : <span />}
        {step < 5 ? (
          <button type="button" className="cx-btn" onClick={next}>Continuer</button>
        ) : (
          <button type="button" className="cx-btn" onClick={publish} disabled={busy}>{busy ? 'Publication…' : 'Publier ma vitrine'}</button>
        )}
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <div className="mt-1">{children}</div>
      {error && <span className="text-warn">{error}</span>}
    </label>
  );
}
