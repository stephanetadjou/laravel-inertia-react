'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { OtpLogin } from '@/components/OtpLogin';
import { MODES, type Option, createBusiness, getOptions } from '@/lib/api';
import { useAccount } from '@/lib/auth';
import { WHATSAPP_NUMBER } from '@/lib/pro';
import { ColorPicker } from '@/components/ColorPicker';
import { openSaas } from '@/components/Profile';
import { PRO_URL } from '@/lib/api';

/*
 * Créer son entreprise en quelques minutes : 1 univers et métier · 2 nom, ville,
 * quartier, WhatsApp et au moins un service (nom, prix) → publiée et visible
 * tout de suite. Le reste (photos, horaires, bons plans, autres sites) se fait
 * ensuite dans Gérer, guidé par les étapes à compléter.
 * Code WhatsApp une seule fois avant ; confirmation sur WhatsApp.
 */

type Row = { name: string; price: string };
// Exemple de premier service selon le secteur (simple indication dans le champ).
const EXAMPLE: Record<string, string> = { eclat: 'Tresses', energie: 'Séance coaching', vitalite: 'Massage relaxant', image: 'Séance photo' };

export function CreateWizard() {
  const [account] = useAccount();
  const [options, setOptions] = useState<{ sectors: Option[]; countries: Option[] } | null>(null);
  const [step, setStep] = useState(1);
  const [sector, setSector] = useState('');
  const [activity, setActivity] = useState('');
  const [info, setInfo] = useState({ name: '', city: 'Libreville', district: '', whatsapp: '', email: '', slogan: '', country: 'GA' });
  const [color, setColor] = useState('');
  const [rows, setRows] = useState<Row[]>([{ name: '', price: '' }]);
  // Établissement, ou indépendant (coach, praticien) sans structure : à domicile, en ligne…
  const [profile, setProfile] = useState<'structure' | 'independant'>('structure');
  const [modes, setModes] = useState<string[]>(['domicile']);
  const solo = profile === 'independant';
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  // Arrivée depuis le créateur de carte du site ClientlyX (?offre=carte&entreprise=…&tel=…&couleur=…).
  const [fromCard, setFromCard] = useState(false);
  useEffect(() => {
    getOptions().then(setOptions).catch(() => setErrors({ form: 'Formulaire momentanément indisponible.' }));
    const q = new URLSearchParams(window.location.search);
    // ?univers=eclat : univers choisi sur belyah.com/pro (« Quel établissement souhaitez-vous équiper ? »).
    const u = q.get('univers');
    if (u && /^[a-z_]{2,20}$/.test(u)) setSector(u);
    if (q.get('offre') !== 'carte') return;
    setFromCard(true);
    const name = (q.get('entreprise') || q.get('nom') || '').trim().slice(0, 120);
    const tel = (q.get('whatsapp') || q.get('tel') || '').trim().slice(0, 30);
    setInfo((x) => ({ ...x, name: name || x.name, whatsapp: tel || x.whatsapp, email: (q.get('email') || '').trim().slice(0, 120) || x.email }));
    const c = q.get('couleur') ?? '';
    if (/^#[0-9A-Fa-f]{6}$/.test(c)) setColor(c.toUpperCase());
  }, []);
  useEffect(() => {
    if (account) setInfo((x) => (x.whatsapp ? x : { ...x, whatsapp: `+${account.phone}` }));
  }, [account]);

  if (account === undefined) return <div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (account === null) return <OtpLogin title="D’abord, qui êtes-vous ?" />;
  // Limite de vitrines par numéro WhatsApp (contre les fausses vitrines et les doublons).
  if (account.can_create_business === false) {
    return (
      <div className="mx-auto mt-6 max-w-xl rounded-2xl bg-white p-6 text-center ring-1 ring-line">
        <h1 className="font-display text-xl font-bold text-navy">Vous avez déjà {account.business_limit} vitrines</h1>
        <p className="mt-2 text-muted">Vous gérez plusieurs établissements ? Passez à l’offre Premium pour les réunir dans un seul compte, ou écrivez-nous sur WhatsApp.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {account.trial_available && account.businesses[0] ? (
            <button type="button" onClick={() => openSaas(account.businesses[0].slug)} className="cx-btn">Essayer Belyah Pro 14 jours gratuits</button>
          ) : (
            <a href={`${PRO_URL}/tarifs/`} className="cx-btn">Voir les offres</a>
          )}
          <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Bonjour, je gère plusieurs établissements et je voudrais créer une nouvelle vitrine sur Belyah.')}`} target="_blank" rel="noreferrer" className="cx-btn-ghost">Écrire sur WhatsApp</a>
        </div>
        {account.trial_available === false && <p className="mt-3 text-xs text-muted">Vous avez déjà utilisé votre essai gratuit : un seul essai par compte.</p>}
      </div>
    );
  }

  if (done) {
    const url = `${window.location.origin}/entreprise/?s=${encodeURIComponent(done)}`;
    return (
      <div className="mx-auto max-w-md px-5 py-10 text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-emerald-50 text-5xl">🎉</div>
        <h1 className="mt-4 font-display text-3xl font-bold">{info.name} est en ligne !</h1>
        <p className="mt-2 text-muted">Votre vitrine est visible sur Belyah. La confirmation vous a été envoyée sur WhatsApp.</p>
        <div className="mt-5 space-y-2">
          <a href={`https://wa.me/?text=${encodeURIComponent(`Découvrez ${info.name} sur Belyah : ${url}`)}`} target="_blank" rel="noreferrer" className="flex w-full items-center justify-center rounded-xl bg-[#25D366] px-4 py-2.5 font-semibold text-white">Partager ma vitrine sur WhatsApp</a>
          <Link href={`/entreprise/?s=${encodeURIComponent(done)}`} className="cx-btn-ghost w-full">Voir ma vitrine</Link>
          {fromCard && <Link href={`/gerer/?s=${encodeURIComponent(done)}&onglet=carte`} className="cx-btn w-full">Ma carte digitale et mes formats à imprimer</Link>}
          <Link href={`/gerer/?s=${encodeURIComponent(done)}`} className={fromCard ? 'cx-btn-ghost w-full' : 'cx-btn w-full'}>Compléter ma vitrine (étapes guidées)</Link>
        </div>
      </div>
    );
  }

  const filled = rows.filter((r) => r.name.trim());
  const check2 = (): boolean => {
    const e: Record<string, string> = {};
    if (info.name.trim().length < 2) e.name = 'Indiquez le nom de l’entreprise.';
    if (!info.city.trim()) e.city = 'Indiquez la ville.';
    if (!info.whatsapp.trim()) e.whatsapp = 'Indiquez le WhatsApp de l’entreprise.';
    if (filled.length === 0) e.items = 'Ajoutez au moins un service, avec son prix si possible.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    setErrors({});
    if (step === 1 && !sector) return setErrors({ form: 'Choisissez votre activité.' });
    if (step === 1 && sector === 'autre' && activity.trim().length < 3) return setErrors({ activity: 'Décrivez votre activité en quelques mots.' });
    if (step === 2 && !check2()) return;
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const publish = async () => {
    setBusy(true);
    setErrors({});
    const f = new FormData();
    f.set('organization_name', info.name.trim());
    f.set('univers', sector);
    f.set('profile', profile);
    if (solo) modes.forEach((m) => f.append('modes[]', m));
    if (activity) f.set('activity', activity);
    f.set('country', info.country);
    f.set('city', info.city.trim());
    f.set('whatsapp', info.whatsapp);
    if (info.slogan) f.set('slogan', info.slogan);
    if (color) f.set('color', color);
    if (info.email) f.set('email', info.email);
    if (info.district) f.set('description', `Quartier : ${info.district}`);
    filled.forEach((r, i) => {
      f.set(`items[${i}][type]`, 'service');
      f.set(`items[${i}][name]`, r.name.trim());
      const price = r.price.replace(/\D/g, '');
      if (price) f.set(`items[${i}][price]`, price);
    });
    f.set('terms', '1');
    const r = await createBusiness(f);
    setBusy(false);
    if (r.ok) return setDone(r.slug);
    setErrors(r.errors);
    const itemError = Object.entries(r.errors).find(([k]) => k.startsWith('items'));
    if (itemError) setErrors({ ...r.errors, items: itemError[1] });
    if (r.errors.activity) setStep(1);
    else if (r.errors.organization_name || r.errors.city || r.errors.whatsapp || itemError) setStep(2);
  };

  const sectors = options?.sectors ?? [];

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="rounded-full bg-navy px-3 py-1 text-white">Étape {step}/2</span>
        <span className="text-muted">moins de 5 minutes · gratuit</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-line"><div className="h-full rounded-full bg-green transition-all" style={{ width: `${step * 50}%` }} /></div>

      {step === 1 && (
        <>
          <h1 className="mt-5 font-display text-2xl font-bold">Vous êtes</h1>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {([['structure', '🏢', 'Un établissement', 'Salon, spa, salle, cabinet, studio…'], ['independant', '🧑‍🏫', 'Un indépendant', 'Coach, praticien : à domicile ou en ligne']] as const).map(([v, icon, t, sub]) => (
              <button key={v} type="button" onClick={() => setProfile(v)} className={`rounded-2xl border p-3 text-left ${profile === v ? 'border-2 border-green bg-green-soft' : 'border-line bg-white'}`}>
                <span className="text-2xl">{icon}</span>
                <b className="mt-1 block text-sm">{t}</b>
                <span className="block text-xs text-muted">{sub}</span>
              </button>
            ))}
          </div>
          <h2 className="mt-5 font-display text-lg font-bold">Votre activité</h2>
          <p className="text-sm text-muted">Choisissez votre univers, puis votre métier.</p>
          <div className="mt-4 grid gap-2">
            {sectors.map((x) => {
              const open = sector === x.value;
              return (
                <div key={x.value} className={`rounded-2xl border ${open ? 'border-2 border-green bg-green-soft' : 'border-line bg-white'}`}>
                  <button type="button" aria-expanded={open} onClick={() => { setSector(open ? '' : x.value); setActivity(''); setErrors({}); }} className="flex w-full items-center gap-3 p-3 text-left">
                    <span className="text-2xl">{x.icon ?? '✨'}</span>
                    <b className="flex-1">{x.label}</b>
                    <span className="text-muted">{open ? '▾' : '›'}</span>
                  </button>
                  {open && (
                    <div className="flex flex-wrap gap-2 px-3 pb-3">
                      {(x.metiers ?? []).map((m) => (
                        <button key={m} type="button" className="cx-chip bg-white" onClick={() => { setActivity(m); setStep(2); window.scrollTo(0, 0); }}>
                          {m}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {/* Autre : métier saisi librement, rangé dans le bien-être. */}
            <div className={`rounded-2xl border ${sector === 'autre' ? 'border-2 border-green bg-green-soft' : 'border-line bg-white'}`}>
              <button type="button" aria-expanded={sector === 'autre'} onClick={() => { setSector(sector === 'autre' ? '' : 'autre'); setActivity(''); setErrors({}); }} className="flex w-full items-center gap-3 p-3 text-left">
                <span className="text-2xl">✨</span>
                <span className="flex-1">
                  <b className="block">Autre activité de bien-être</b>
                  <span className="text-xs text-muted">Vous ne vous retrouvez pas dans la liste ? Décrivez votre métier.</span>
                </span>
                <span className="text-muted">{sector === 'autre' ? '▾' : '›'}</span>
              </button>
              {sector === 'autre' && (
                <form className="flex gap-2 px-3 pb-3" onSubmit={(e) => { e.preventDefault(); if (activity.trim().length < 3) return setErrors({ activity: 'Décrivez votre activité en quelques mots.' }); setStep(2); window.scrollTo(0, 0); }}>
                  <input className="cx-input min-w-0 flex-1 bg-white" value={activity} onChange={(e) => setActivity(e.target.value)} maxLength={120} placeholder="Ex. henné, réflexologie, soins capillaires…" autoFocus />
                  <button className="cx-btn shrink-0 px-4">OK</button>
                </form>
              )}
              {sector === 'autre' && errors.activity && <p className="px-3 pb-3 text-sm text-warn">{errors.activity}</p>}
            </div>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <h1 className="mt-5 font-display text-2xl font-bold">{solo ? 'Votre profil' : 'Votre entreprise'}</h1>
          {activity && (
            <button type="button" onClick={() => setStep(1)} className="mt-1 text-sm text-muted">
              {sector === 'autre' ? '✨' : sectors.find((x) => x.value === sector)?.icon} {activity} · <span className="font-semibold text-green-text">changer</span>
            </button>
          )}
          <div className="mt-4 space-y-3">
            <Field label={solo ? 'Votre nom ou nom de marque' : 'Nom de l’entreprise'} error={errors.name ?? errors.organization_name}>
              <input className="cx-input" value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} maxLength={120} placeholder={solo ? 'Coach Kevin' : 'Salon Kalia'} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Ville" error={errors.city}><input className="cx-input" value={info.city} onChange={(e) => setInfo({ ...info, city: e.target.value })} /></Field>
              <Field label={solo ? 'Quartier (facultatif)' : 'Quartier'}><input className="cx-input" value={info.district} onChange={(e) => setInfo({ ...info, district: e.target.value })} placeholder="Louis" /></Field>
            </div>
            {solo && (
              <div>
                <p className="text-sm font-semibold">Où suivez-vous vos clients ?</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {Object.entries(MODES).map(([k, l]) => (
                    <button key={k} type="button" className="cx-chip" aria-pressed={modes.includes(k)} onClick={() => setModes(modes.includes(k) ? (modes.length > 1 ? modes.filter((m) => m !== k) : modes) : [...modes, k])}>{l}</button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="text-sm font-semibold">Couleur de votre vitrine</p>
              <div className="mt-1"><ColorPicker value={color} onChange={setColor} universe={sector} /></div>
              {errors.color && <p className="mt-1 text-sm text-warn">{errors.color}</p>}
            </div>
            <Field label={solo ? 'Votre WhatsApp' : 'WhatsApp de l’entreprise'} error={errors.whatsapp}>
              <input className="cx-input" value={info.whatsapp} onChange={(e) => setInfo({ ...info, whatsapp: e.target.value })} inputMode="tel" />
            </Field>
            <div>
              <p className="text-sm font-semibold">{solo ? 'Vos séances et suivis' : 'Vos services'} <span className="font-normal text-muted">· au moins un</span></p>
              <div className="mt-1 space-y-2">
                {rows.map((r, i) => (
                  <div key={i} className="grid grid-cols-[1fr_7.5rem_auto] items-center gap-2">
                    <input className="cx-input min-w-0" value={r.name} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} maxLength={120} placeholder={solo ? 'Suivi 1 mois' : EXAMPLE[sector] ?? 'Votre prestation'} aria-label="Nom du service" />
                    <input className="cx-input min-w-0" value={r.price} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} inputMode="numeric" placeholder="Prix F" aria-label="Prix en FCFA" />
                    {rows.length > 1 ? (
                      <button type="button" className="grid h-10 w-8 place-items-center text-muted" aria-label="Retirer" onClick={() => setRows(rows.filter((_, j) => j !== i))}>✕</button>
                    ) : <span className="w-8" />}
                  </div>
                ))}
              </div>
              {rows.length < 5 && (
                <button type="button" className="mt-2 text-sm font-semibold text-green-text" onClick={() => setRows([...rows, { name: '', price: '' }])}>+ Ajouter un autre</button>
              )}
              {errors.items && <p className="text-sm text-warn">{errors.items}</p>}
            </div>
            <p className="text-xs text-muted">Photos, horaires et bons plans : vous les ajouterez juste après, depuis Gérer.</p>
          </div>
        </>
      )}

      {step === 2 && <p className="mt-4 text-xs text-muted">En publiant, vous acceptez que votre entreprise soit visible sur Belyah et les conditions de Belyah (vitrine gratuite, sans carte bancaire).</p>}
      {errors.form && <p className="mt-3 text-sm text-warn">{errors.form}</p>}
      <div className="mt-6 grid grid-cols-[auto_1fr] gap-2">
        {step > 1 ? <button type="button" className="cx-btn-ghost" onClick={() => setStep(step - 1)}>Retour</button> : <span />}
        {step < 2 ? (
          <button type="button" className="cx-btn" onClick={next}>Continuer</button>
        ) : (
          <button
            type="button"
            className="cx-btn"
            disabled={busy}
            onClick={() => check2() && publish()}
          >
            {busy ? 'Publication…' : 'Publier ma vitrine'}
          </button>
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
