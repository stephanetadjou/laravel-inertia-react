'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { OtpLogin } from '@/components/OtpLogin';
import { BusinessCards } from '@/components/BusinessCards';
import { ColorPicker } from '@/components/ColorPicker';
import { ShareShowcase } from '@/components/ShareShowcase';
import { ManageTips } from '@/components/ManageTips';
import { API_URL, PRO_URL, formatPrice } from '@/lib/api';
import { authHeaders, useAccount } from '@/lib/auth';

/*
 * Espace « Gérer » (maquette) : le gérant règle sa vitrine depuis l'app, sans
 * ClientlyX. Aperçu (à faire, résultats), profil, catalogue, horaires, bons
 * plans, discussions avec les clients (réponse visible dans leur fil).
 */

type Item = { id: number; type: 'service' | 'product'; name: string; price: number | null; duration_minutes: number | null; active: boolean; bookable: boolean; image_url: string | null };
type Data = {
  business: { slug: string; name: string; slogan: string | null; color: string | null; univers?: string | null; sector?: string | null; whatsapp?: string | null; city?: string | null; card_url?: string | null; plan?: string; problem: string | null; description: string | null; logo_url: string | null; listed: boolean; located: boolean; tags?: string[]; trainings?: { enabled: boolean; items: Training[] }; tag_catalog?: { key: string; label: string; tags: { value: string; label: string; icon: string }[] }[] };
  hours: Record<string, { open: string; close: string } | null>;
  items: Item[];
  deals: { id: number; title: string; price: number | null; old_price: number | null; ends_on: string; views: number; opens: number; saves: number }[];
  appointments: { id: number; service: string; starts_at: string; customer: string | null; phone: string | null }[];
  plans: { id: number; name: string; period: string; label: string; description: string | null }[];
  conversations: { account_id: number; name: string; last: string; from_client: boolean; at: string }[];
  stats: Record<string, number>;
};
type Tab = 'home' | 'profile' | 'catalog' | 'plans' | 'trainings' | 'hours' | 'deals' | 'tips' | 'card' | 'chat';
const TABS: [Tab, string][] = [['home', '🏠 Aperçu'], ['profile', '🖼️ Profil'], ['catalog', '✂️ Catalogue'], ['plans', '🎫 Formules'], ['trainings', '🎓 Formations'], ['hours', '🕘 Horaires'], ['deals', '🔥 Bons plans'], ['tips', '💡 Mes conseils'], ['card', '🪪 Ma carte'], ['chat', '💬 Clients']];
/* Étapes pour compléter la vitrine (maquette « vitrine complète à 60 % ») : calculées depuis les données, jamais cochées à la main. */
type Step = { key: string; label: string; hint: string; done: boolean; tab?: Tab };
function steps(d: Data): Step[] {
  return [
    { key: 'base', label: 'Nom, secteur et premier service', hint: 'Fait à la création', done: true },
    { key: 'logo', label: 'Logo ou photo de profil', hint: 'Les clients vous reconnaissent tout de suite', done: !!d.business.logo_url, tab: 'profile' },
    { key: 'about', label: 'Slogan et présentation', hint: 'Ce que vous faites, en deux phrases', done: !!(d.business.slogan && (d.business.description || d.business.problem)), tab: 'profile' },
    { key: 'prices', label: 'Prix de vos services', hint: 'Les clients réservent plus quand le prix est affiché', done: d.items.length > 0 && d.items.every((i) => i.price !== null), tab: 'catalog' },
    { key: 'photos', label: 'Photo d’un service', hint: 'Montrez votre travail', done: d.items.some((i) => i.image_url), tab: 'catalog' },
    { key: 'hours', label: 'Horaires d’ouverture', hint: 'Indispensable pour la réservation en ligne', done: Object.values(d.hours ?? {}).some(Boolean), tab: 'hours' },
    { key: 'map', label: 'Position sur la carte', hint: 'À faire depuis votre établissement', done: d.business.located },
    { key: 'deal', label: 'Premier bon plan', hint: 'Mis en avant dans l’accueil et le swiper', done: d.deals.length > 0, tab: 'deals' },
  ];
}
const completion = (d: Data) => {
  const all = steps(d);
  return Math.round((all.filter((x) => x.done).length / all.length) * 100);
};

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export function Manage() {
  const slug = useSearchParams().get('s') ?? '';
  const [account] = useAccount();
  const [d, setD] = useState<Data | null | undefined>(undefined);
  // ?onglet=carte : arrivée depuis le créateur de carte du site.
  const [drawer, setDrawer] = useState(false);
  const [tab, setTab] = useState<Tab>(useSearchParams().get('onglet') === 'carte' ? 'card' : 'home');
  const [flash, setFlash] = useState<string | null>(null);
  const base = `${API_URL}/api/public/v1/marketplace/me/businesses/${encodeURIComponent(slug)}/manage`;

  const load = () =>
    fetch(base, { headers: { Accept: 'application/json', ...authHeaders() } })
      .then((r) => (r.ok ? r.json() : null))
      .then(setD);
  useEffect(() => {
    if (account) load();
  }, [account, slug]);

  const send = async (path: string, body: FormData | object, method = 'POST'): Promise<Record<string, string> | null> => {
    const isForm = body instanceof FormData;
    const r = await fetch(`${base}${path}`, { method, headers: { Accept: 'application/json', ...(isForm ? {} : { 'Content-Type': 'application/json' }), ...authHeaders() }, body: isForm ? body : JSON.stringify(body) }).catch(() => null);
    if (r?.ok) {
      setFlash('Enregistré ✓');
      setTimeout(() => setFlash(null), 2000);
      await load();
      return null;
    }
    const j = r ? await r.json().catch(() => ({})) : {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(j.errors ?? {})) out[k] = Array.isArray(v) ? String(v[0]) : String(v);
    return Object.keys(out).length ? out : { form: j.message || 'Enregistrement impossible.' };
  };

  if (account === undefined || (account && d === undefined)) return <div className="mx-auto mt-6 h-72 max-w-2xl animate-pulse rounded-2xl bg-soft" />;
  if (account === null) return <OtpLogin title="Gérer mon entreprise" />;
  if (!d) return <p className="p-10 text-center text-muted">Cette entreprise n’est pas dans votre profil.</p>;

  return (
    <div className="mx-auto max-w-wide px-4 py-4 md:grid md:grid-cols-[250px_1fr] md:gap-8 md:py-8">
      <div className="md:sticky md:top-24 md:self-start">
        <div className="flex items-center gap-3">
          <Avatar name={d.business.name} url={d.business.logo_url} size="h-12 w-12 text-sm" />
          <div className="min-w-0">
            <b className="block truncate">{d.business.name}</b>
            <span className="block text-xs text-muted">Vitrine complète à {completion(d)} %</span>
            <span className="flex flex-wrap gap-x-3 gap-y-0.5 whitespace-nowrap">
              <Link href={`/entreprise/?s=${encodeURIComponent(slug)}`} prefetch={false} className="text-xs font-semibold text-green-text">Voir ma vitrine ›</Link>
              <button type="button" className="text-xs font-semibold text-blue-text" onClick={() => { setTab('home'); setTimeout(() => document.getElementById('lien-vitrine')?.scrollIntoView({ behavior: 'smooth' }), 50); }}>🔗 Partager</button>
              <Link href="/profil/?compte=1" prefetch={false} className="text-xs font-semibold text-muted">Mon compte</Link>
            </span>
          </div>
        </div>
        <ProBridge base={base} plan={d.business.plan} />
        {/* Téléphone : la rubrique en cours et un tiroir à gauche avec toutes les rubriques. */}
        <button type="button" onClick={() => setDrawer(true)} className="mt-3 flex w-full items-center justify-between rounded-xl border border-line bg-white px-4 py-3 font-semibold md:hidden">
          <span>{TABS.find(([k]) => k === tab)?.[1]}</span>
          <span className="flex items-center gap-2 text-sm text-muted">Rubriques <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></span>
        </button>
        {drawer && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Rubriques">
            <button type="button" aria-label="Fermer" className="absolute inset-0 bg-navy/50" onClick={() => setDrawer(false)} />
            <div className="absolute inset-y-0 left-0 flex w-[78%] max-w-xs flex-col gap-1 overflow-y-auto bg-white p-4 shadow-float">
              <div className="mb-3 flex items-center gap-3 border-b border-line pb-3">
                <Avatar name={d.business.name} url={d.business.logo_url} size="h-10 w-10 text-sm" />
                <b className="min-w-0 flex-1 truncate">{d.business.name}</b>
                <button type="button" aria-label="Fermer" onClick={() => setDrawer(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-soft">✕</button>
              </div>
              {TABS.map(([k, l]) => (
                <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => { setTab(k); setDrawer(false); window.scrollTo(0, 0); }}
                  className={`rounded-xl px-3 py-3 text-left text-[15px] font-medium ${tab === k ? 'bg-navy text-white' : 'text-ink hover:bg-soft'}`}>
                  {l}{k === 'home' && d.appointments.length > 0 ? ` (${d.appointments.length})` : ''}
                </button>
              ))}
              <Link href="/ajouter/" prefetch={false} className="mt-3 rounded-xl border-2 border-dashed border-green px-3 py-3 text-center font-semibold text-green-text">+ Nouvelle entreprise ou page</Link>
              <Link href="/profil/?compte=1" prefetch={false} className="rounded-xl px-3 py-3 text-left text-[15px] text-muted hover:bg-soft">Mon compte · toutes mes pages</Link>
            </div>
          </div>
        )}
        <nav className="hidden md:mt-3 md:flex md:flex-col md:gap-2">
          {TABS.map(([k, l]) => (
            <button key={k} type="button" className="cx-chip shrink-0 md:justify-start" aria-pressed={tab === k} onClick={() => setTab(k)}>
              {l}
              {k === 'home' && d.appointments.length > 0 ? ` (${d.appointments.length})` : ''}
            </button>
          ))}
          <Link href="/ajouter/" prefetch={false} className="mt-2 rounded-full border-2 border-dashed border-green px-3 py-2 text-center text-sm font-semibold text-green-text hover:bg-green-soft">+ Nouvelle entreprise ou page</Link>
        </nav>
      </div>

      <div className="mt-4 md:mt-0">
        {flash && <p className="mb-3 rounded-xl bg-emerald-50 p-2 text-center text-sm text-emerald-800">{flash}</p>}
        {tab === 'home' && <Home d={d} send={send} go={setTab} locationUrl={base.replace(/\/manage$/, '/location')} reload={load} />}
        {tab === 'profile' && <><Profile d={d} send={send} /><Tags d={d} send={send} /></>}
        {tab === 'catalog' && <Catalog d={d} send={send} />}
        {tab === 'hours' && <Hours d={d} send={send} />}
        {tab === 'trainings' && <Trainings d={d} send={send} />}
        {tab === 'plans' && <Plans d={d} send={send} />}
        {tab === 'deals' && <Deals d={d} send={send} base={base} />}
        {tab === 'tips' && <ManageTips base={base} univers={d.business.univers} />}
        {tab === 'card' && <BusinessCards b={d.business} services={d.items.filter((i) => i.active).map((i) => i.name)} />}
        {tab === 'chat' && <Clients d={d} base={base} send={send} />}
      </div>
    </div>
  );
}

type Send = (path: string, body: FormData | object, method?: string) => Promise<Record<string, string> | null>;

function Home({ d, send, go, locationUrl, reload }: { d: Data; send: Send; go: (t: Tab) => void; locationUrl: string; reload: () => void }) {
  const s = d.stats;
  return (
    <>
      <h1 className="font-display text-2xl font-bold">Bonjour 👋</h1>
      <p className="text-sm text-muted">Votre activité sur Belyah ces 30 derniers jours.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['👁', s.view ?? 0, 'vues de la vitrine'], ['💬', s.whatsapp ?? 0, 'clics WhatsApp'], ['📅', s.booking ?? 0, 'clics Réserver'], ['✉️', s.contact ?? 0, 'demandes reçues']].map(([i, n, l]) => (
          <div key={String(l)} className="rounded-2xl border border-line bg-white p-3">
            <div className="font-display text-2xl font-bold">{i} {n}</div>
            <div className="text-xs text-muted">{l}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="min-w-0">
      <Checklist d={d} go={go} locationUrl={locationUrl} reload={reload} />
      <h2 className="mb-2 font-display text-lg font-bold">RDV à confirmer</h2>
      {d.appointments.length === 0 && <p className="rounded-2xl bg-soft p-4 text-sm text-muted">Rien à confirmer pour le moment.</p>}
      <div className="space-y-2">
        {d.appointments.map((a) => (
          <div key={a.id} className="rounded-2xl border border-line bg-white p-3">
            <b>{a.service}</b>
            <p className="text-sm text-muted">{new Date(a.starts_at).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {a.customer}{a.phone ? ` (+${a.phone})` : ''}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" className="cx-btn py-2 text-sm" onClick={() => send(`/appointments/${a.id}`, { decision: 'confirm' })}>Confirmer</button>
              <button type="button" className="cx-btn-ghost py-2 text-sm" onClick={() => send(`/appointments/${a.id}`, { decision: 'decline' })}>Refuser</button>
            </div>
          </div>
        ))}
      </div>
      {d.conversations.some((c) => c.from_client) && (
        <button type="button" onClick={() => go('chat')} className="mt-4 w-full rounded-2xl bg-blue-soft p-4 text-left text-blue-text">
          💬 <b>{d.conversations.filter((c) => c.from_client).length} discussion(s)</b> attendent peut-être votre réponse ›
        </button>
      )}

      </div>

      {/* Colonne de droite : les liens à partager (vitrine Belyah, site sans Belyah). */}
      <div className="space-y-4 lg:sticky lg:top-24">
      <section id="lien-vitrine" className="rounded-3xl bg-navy p-5 text-white shadow-float sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-sun">Lien de votre vitrine</p>
        <b className="mt-1 block font-display text-xl sm:text-2xl">Partagez-le partout</b>
        <p className="mb-4 mt-1 text-sm text-white/75">En statut WhatsApp, sur Facebook, dans votre bio Instagram ou par message à vos clients : ils arrivent directement sur votre vitrine et réservent.</p>
        <ShareShowcase slug={d.business.slug} name={d.business.name} dark />
      </section>
      <MiniSiteLink slug={d.business.slug} name={d.business.name} plan={d.business.plan} />
      </div>
      </div>
    </>
  );
}

/** Le site du pro sans l'en-tête Belyah (/v/) : offres payantes ; en gratuit, l'aperçu verrouillé. */
function MiniSiteLink({ slug, name, plan }: { slug: string; name: string; plan?: string }) {
  const [copied, setCopied] = useState(false);
  const paid = !!plan && plan !== 'gratuit';
  const url = typeof window === 'undefined' ? '' : `${window.location.origin}/v/?s=${encodeURIComponent(slug)}`;
  if (!paid) {
    return (
      <section className="rounded-3xl border border-line bg-white p-5 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">🔒 Offre Solo</p>
        <b className="mt-1 block font-display text-lg">Votre site, sans Belyah autour</b>
        <p className="mt-1 text-sm text-muted">Un vrai site à votre nom (accueil, prestations, galerie, conseils, contact) à mettre en bio Instagram ou sur vos cartes.</p>
        {[
          ['🌐 Votre site et votre vitrine', [
            'Votre site web sans Belyah autour',
            'Photos illimitées (3 en gratuit)',
            'Prestations illimitées (10 en gratuit)',
            'Bons plans illimités (1 en gratuit)',
            'Conseils & Astuces illimités (2 par mois en gratuit)',
            'Statistiques détaillées : vues et clics par jour',
            'La couleur de votre marque',
          ]],
          ['📱 L’application ClientlyX', [
            'Agenda et réservations en ligne',
            'Fiche de chaque client (jusqu’à 500) : visites, achats, habitudes',
            'Rappel WhatsApp automatique la veille du RDV',
            'Réponses automatiques WhatsApp, même hors horaires',
            'Relance au bon moment selon la prestation',
            'Clients à relancer chaque jour, message prêt',
            'Devis et factures illimités',
            'Rapport du soir : chiffre, RDV, nouveaux clients',
            '3 cartes de visite digitales',
          ]],
        ].map(([title, items]) => (
          <div key={title as string} className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-green-text">{title as string}</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {(items as string[]).map((o) => (
                <li key={o} className="flex gap-2"><span className="text-green-text">✓</span>{o}</li>
              ))}
            </ul>
          </div>
        ))}
        <p className="mt-4 text-center text-sm"><b>9 900 FCFA</b> <span className="text-muted">/ mois</span></p>
        <a href={`${PRO_URL}/tarifs/`} className="cx-btn mt-2 w-full">Passer à l’offre Solo</a>
      </section>
    );
  }
  const copy = () => navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  return (
    <section className="rounded-3xl border border-line bg-white p-5 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-wider text-green-text">Mon site web</p>
      <b className="mt-1 block font-display text-lg">Votre site, sans Belyah autour</b>
      <p className="mt-1 text-sm text-muted">Vos clients ne voient que vous : idéal en bio Instagram, sur Facebook ou vos cartes de visite.</p>
      <p className="mt-3 truncate rounded-xl bg-soft px-3 py-2 text-sm">{url.replace(/^https?:\/\//, '')}</p>
      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <button type="button" onClick={copy} className="cx-btn py-2">{copied ? 'Copié ✓' : 'Copier'}</button>
        <a href={url} target="_blank" rel="noreferrer" className="cx-btn-ghost py-2">Ouvrir</a>
        <a href={`https://wa.me/?text=${encodeURIComponent(`Découvrez ${name} : ${url}`)}`} target="_blank" rel="noreferrer" className="rounded-xl bg-[#25D366] py-2 text-center font-semibold text-white">WhatsApp</a>
      </div>
    </section>
  );
}

function Checklist({ d, go, locationUrl, reload }: { d: Data; go: (t: Tab) => void; locationUrl: string; reload: () => void }) {
  const all = steps(d);
  const pct = completion(d);
  const [geo, setGeo] = useState<'idle' | 'busy' | 'error'>('idle');
  if (pct === 100) return null;

  const locate = () => {
    if (!navigator.geolocation) return setGeo('error');
    setGeo('busy');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const r = await fetch(locationUrl, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        }).catch(() => null);
        if (r?.ok) {
          setGeo('idle');
          reload();
        } else setGeo('error');
      },
      () => setGeo('error'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  const nextStep = all.find((x) => !x.done);

  return (
    <section className="mb-6 rounded-2xl border border-line bg-white p-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-lg font-bold">Complétez votre vitrine</h1>
        <b className="font-display text-lg text-green-text">{pct} %</b>
      </div>
      <div className="mt-2 h-2 rounded-full bg-line"><div className="h-full rounded-full bg-green transition-all" style={{ width: `${pct}%` }} /></div>
      <p className="mt-2 text-xs text-muted">{all.filter((x) => !x.done).length} étape(s) restante(s) · une vitrine complète inspire confiance et reçoit plus de demandes.</p>
      <ol className="mt-3 divide-y divide-line">
        {all.map((x, i) => {
          const act = x.done ? undefined : x.key === 'map' ? locate : x.tab ? () => go(x.tab as Tab) : undefined;
          return (
            <li key={x.key}>
              <button type="button" disabled={!act} onClick={act} className={`flex w-full items-center gap-3 py-2.5 text-left ${x.key === nextStep?.key ? 'font-semibold' : ''}`}>
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${x.done ? 'bg-green text-white' : 'border-2 border-line text-muted'}`}>{x.done ? '✓' : i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${x.done ? 'text-muted line-through' : ''}`}>{x.label}</span>
                  {!x.done && <span className="block text-xs font-normal text-muted">{x.key === 'map' && geo === 'error' ? 'Position introuvable : autorisez la localisation et réessayez sur place.' : x.hint}</span>}
                </span>
                {!x.done && <span className="shrink-0 text-sm font-semibold text-green-text">{x.key === 'map' ? (geo === 'busy' ? '…' : '📍 Ici') : 'Faire ›'}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Profile({ d, send }: { d: Data; send: Send }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [color, setColor] = useState(d.business.color ?? '');
  return (
    <form
      onSubmit={async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrors((await send('/profile', new FormData(e.currentTarget))) ?? {});
      }}
      className="space-y-3"
    >
      <h1 className="font-display text-xl font-bold">Profil et image</h1>
      <label className="block text-sm font-semibold">Logo<input type="file" name="logo" accept="image/*" className="mt-1 block w-full text-sm" /></label>
      <label className="block text-sm font-semibold">Slogan<input name="slogan" defaultValue={d.business.slogan ?? ''} maxLength={120} className="cx-input mt-1" /></label>
      <div className="text-sm font-semibold">Couleur de la vitrine<div className="mt-1 font-normal"><ColorPicker name="color" value={color} onChange={setColor} universe={d.business.univers ?? d.business.sector ?? ''} /></div></div>
      <label className="block text-sm font-semibold">Le problème que vous résolvez<textarea name="problem" defaultValue={d.business.problem ?? ''} maxLength={600} rows={2} className="cx-input mt-1" /></label>
      <label className="block text-sm font-semibold">Présentation<textarea name="description" defaultValue={d.business.description ?? ''} maxLength={600} rows={4} className="cx-input mt-1" /></label>
      {Object.values(errors).map((m) => <p key={m} className="text-sm text-warn">{m}</p>)}
      <button className="cx-btn w-full">Enregistrer</button>
    </form>
  );
}

function Catalog({ d, send }: { d: Data; send: Send }) {
  const [edit, setEdit] = useState<Partial<Item> | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  if (edit) {
    return (
      <form
        className="space-y-3"
        onSubmit={async (e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          f.set('active', f.get('active') ? '1' : '0');
          f.set('bookable', f.get('bookable') ? '1' : '0');
          if (edit.id) f.set('id', String(edit.id));
          const r = await send('/items', f);
          if (r) return setErrors(r);
          setEdit(null);
        }}
      >
        <h1 className="font-display text-xl font-bold">{edit.id ? 'Modifier' : 'Ajouter'}</h1>
        <div className="grid grid-cols-2 gap-2">
          {(['service', 'product'] as const).map((t) => (
            <label key={t} className="cx-chip justify-center"><input type="radio" name="type" value={t} defaultChecked={(edit.type ?? 'service') === t} className="mr-1" />{t === 'service' ? 'Prestation' : 'Produit'}</label>
          ))}
        </div>
        <label className="block text-sm font-semibold">Nom<input name="name" defaultValue={edit.name ?? ''} required maxLength={120} className="cx-input mt-1" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">Prix (F)<input name="price" type="number" min={0} defaultValue={edit.price ?? ''} className="cx-input mt-1" /></label>
          <label className="text-sm font-semibold">Durée (min)<input name="duration_minutes" type="number" min={5} defaultValue={edit.duration_minutes ?? ''} className="cx-input mt-1" /></label>
        </div>
        <label className="block text-sm font-semibold">Photo<input type="file" name="photo" accept="image/*" className="mt-1 block w-full text-sm" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="bookable" defaultChecked={edit.bookable ?? true} /> Réservable en ligne</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={edit.active ?? true} /> Visible sur Belyah</label>
        {Object.values(errors).map((m) => <p key={m} className="text-sm text-warn">{m}</p>)}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="cx-btn-ghost" onClick={() => setEdit(null)}>Annuler</button>
          <button className="cx-btn">Enregistrer</button>
        </div>
      </form>
    );
  }
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">Catalogue</h1>
        <button type="button" className="cx-btn px-3 py-2 text-sm" onClick={() => setEdit({})}>+ Ajouter</button>
      </div>
      <div className="mt-3 space-y-2">
        {d.items.map((i) => (
          <button key={i.id} type="button" onClick={() => setEdit(i)} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left">
            {i.image_url ? <img src={i.image_url} alt="" className="h-12 w-12 rounded-xl object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-xl bg-soft">📷</span>}
            <span className="min-w-0 flex-1">
              <b className="block truncate">{i.name}</b>
              <span className="text-xs text-muted">{[formatPrice(i.price), i.duration_minutes ? `${i.duration_minutes} min` : null, i.bookable ? 'réservable' : null, i.active ? null : 'masqué'].filter(Boolean).join(' · ')}</span>
            </span>
            ›
          </button>
        ))}
        {d.items.length === 0 && <p className="rounded-2xl bg-soft p-4 text-sm text-muted">Ajoutez vos prestations et produits avec une photo : c’est ce qui fait réserver.</p>}
      </div>
    </>
  );
}

/** Catégories de la vitrine : les clientes filtrent l'annuaire par « Femme », « Coiffure africaine »… */
function Tags({ d, send }: { d: Data; send: Send }) {
  const [tags, setTags] = useState<string[]>(d.business.tags ?? []);
  const toggle = (t: string) => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t]);
  return (
    <section className="mt-6">
      <h2 className="font-display text-lg font-bold">Catégories de votre vitrine</h2>
      <p className="text-sm text-muted">Les clientes filtrent Belyah par catégorie : cochez celles qui vous correspondent.</p>
      {(d.business.tag_catalog ?? []).map((g) => (
        <div key={g.key} className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{g.label}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {g.tags.map((t) => (
              <button key={t.value} type="button" className="cx-chip" aria-pressed={tags.includes(t.value)} onClick={() => toggle(t.value)}>{t.icon} {t.label}</button>
            ))}
          </div>
        </div>
      ))}
      <button type="button" className="cx-btn mt-4 w-full" onClick={() => send('/tags', { tags })}>Enregistrer les catégories</button>
    </section>
  );
}

type Training = { title: string; kind?: 'metier' | 'ouverture' | null; duration?: string | null; price?: number | null; level?: string | null; next_session?: string | null; description?: string | null };

/** Formations : le pro indique s'il forme (apprendre un métier, ouvrir son salon) et liste ses formations, affichées sur sa vitrine. */
function Trainings({ d, send }: { d: Data; send: Send }) {
  const [enabled, setEnabled] = useState(d.business.trainings?.enabled ?? false);
  const [items, setItems] = useState<Training[]>(d.business.trainings?.items ?? []);
  const set = (n: number, patch: Partial<Training>) => setItems(items.map((t, i) => (i === n ? { ...t, ...patch } : t)));
  return (
    <>
      <h1 className="font-display text-xl font-bold">Formations</h1>
      <p className="text-sm text-muted">Vous formez des apprenti(e)s ou accompagnez l’ouverture d’un salon ? Présentez vos formations sur votre vitrine Belyah.</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" className="cx-chip justify-center py-3" aria-pressed={enabled} onClick={() => setEnabled(true)}>🎓 Oui, je donne des formations</button>
        <button type="button" className="cx-chip justify-center py-3" aria-pressed={!enabled} onClick={() => setEnabled(false)}>Non, pas de formation</button>
      </div>
      {enabled && (
        <div className="mt-4 space-y-3">
          {items.map((t, n) => (
            <div key={n} className="space-y-2 rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <b className="text-sm">Formation {n + 1}</b>
                <button type="button" className="text-xs font-semibold text-red-600" onClick={() => setItems(items.filter((_, i) => i !== n))}>Retirer</button>
              </div>
              <label className="block text-sm font-semibold">Intitulé<input value={t.title} onChange={(e) => set(n, { title: e.target.value })} maxLength={120} placeholder="Ex. : Tresses africaines, débutante" className="cx-input mt-1" /></label>
              <label className="block text-sm font-semibold">Type
                <select value={t.kind ?? 'metier'} onChange={(e) => set(n, { kind: e.target.value as Training['kind'] })} className="cx-input mt-1">
                  <option value="metier">Apprendre un métier</option>
                  <option value="ouverture">Ouvrir son salon / institut (accompagnement, matériel)</option>
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-sm font-semibold">Durée<input value={t.duration ?? ''} onChange={(e) => set(n, { duration: e.target.value })} maxLength={60} placeholder="Ex. : 4 semaines" className="cx-input mt-1" /></label>
                <label className="block text-sm font-semibold">Prix (FCFA)<input type="number" min={0} value={t.price ?? ''} onChange={(e) => set(n, { price: e.target.value === '' ? null : Number(e.target.value) })} className="cx-input mt-1" /></label>
                <label className="block text-sm font-semibold">Niveau<input value={t.level ?? ''} onChange={(e) => set(n, { level: e.target.value })} maxLength={60} placeholder="Débutant, perfectionnement…" className="cx-input mt-1" /></label>
                <label className="block text-sm font-semibold">Prochaine session<input value={t.next_session ?? ''} onChange={(e) => set(n, { next_session: e.target.value })} maxLength={60} placeholder="Ex. : 12 janvier" className="cx-input mt-1" /></label>
              </div>
              <label className="block text-sm font-semibold">Programme<textarea value={t.description ?? ''} onChange={(e) => set(n, { description: e.target.value })} maxLength={600} rows={3} placeholder="Ce qu’on apprend, le matériel fourni, le certificat…" className="cx-input mt-1" /></label>
            </div>
          ))}
          {items.length < 20 && <button type="button" className="w-full rounded-2xl border-2 border-dashed border-line py-3 text-sm font-semibold text-muted hover:border-navy/40" onClick={() => setItems([...items, { title: '', kind: 'metier' }])}>+ Ajouter une formation</button>}
        </div>
      )}
      <button type="button" className="cx-btn mt-4 w-full" onClick={() => send('/trainings', { enabled, items: enabled ? items : [] })}>Enregistrer</button>
    </>
  );
}

function Hours({ d, send }: { d: Data; send: Send }) {
  const [hours, setHours] = useState<Record<number, { open: string; close: string } | null>>(() => Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, d.hours[n] ?? d.hours[String(n)] ?? null])));
  return (
    <>
      <h1 className="font-display text-xl font-bold">Horaires d’ouverture</h1>
      <div className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
        {DAYS.map((day, i) => {
          const n = i + 1;
          const h = hours[n];
          return (
            <div key={day} className="flex items-center gap-2 p-3">
              <label className="flex w-28 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={!!h} onChange={(e) => setHours({ ...hours, [n]: e.target.checked ? { open: '09:00', close: '18:00' } : null })} />
                {day}
              </label>
              {h ? (
                <>
                  <input type="time" value={h.open} onChange={(e) => setHours({ ...hours, [n]: { ...h, open: e.target.value } })} className="cx-input w-auto py-1.5" />
                  <span>–</span>
                  <input type="time" value={h.close} onChange={(e) => setHours({ ...hours, [n]: { ...h, close: e.target.value } })} className="cx-input w-auto py-1.5" />
                </>
              ) : (
                <span className="text-sm text-muted">Fermé</span>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" className="cx-btn mt-3 w-full" onClick={() => send('/hours', { hours })}>Enregistrer</button>
    </>
  );
}

/* Formules : séance à l'unité, pack de séances, au mois, à l'année (abonnements ClientlyX). */
const PERIODS: [string, string, string][] = [
  ['once', 'À l’unité', 'Une séance ou une prestation, payée une fois'],
  ['sessions', 'Pack de séances', 'Ex. 10 séances à utiliser à son rythme'],
  ['month', 'Au mois', 'Suivi mensuel, renouvelé chaque mois'],
  ['year', 'À l’année', 'Engagement 12 mois, payable en tranches'],
];

function Plans({ d, send }: { d: Data; send: Send }) {
  const [period, setPeriod] = useState('month');
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <>
      <h1 className="font-display text-xl font-bold">Mes formules</h1>
      <p className="text-sm text-muted">Vendez à la séance, en pack, au mois ou à l’année. Vos clients choisissent sur votre vitrine ; vous démarrez le suivi dans Belyah Pro (séances planifiées, rappels, paiements).</p>
      <form
        className="mt-3 space-y-3 rounded-2xl border border-line bg-white p-4"
        onSubmit={async (e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const body = { ...Object.fromEntries([...f.entries()].filter(([, v]) => v !== '')), period };
          const r = await send('/plans', body);
          setErrors(r ?? {});
          if (!r) e.currentTarget.reset();
        }}
      >
        <div className="grid grid-cols-2 gap-2">
          {PERIODS.map(([v, l, hint]) => (
            <button key={v} type="button" onClick={() => setPeriod(v)} className={`rounded-xl border p-2.5 text-left ${period === v ? 'border-2 border-green bg-green-soft' : 'border-line'}`}>
              <b className="block text-sm">{l}</b>
              <span className="block text-xs text-muted">{hint}</span>
            </button>
          ))}
        </div>
        <label className="block text-sm font-semibold">Nom de la formule<input name="name" required maxLength={120} placeholder={period === 'year' ? 'Suivi annuel' : period === 'month' ? 'Suivi mensuel' : period === 'sessions' ? 'Pack 10 séances' : 'Séance découverte'} className="cx-input mt-1" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">Prix (FCFA){period === 'month' ? ' / mois' : period === 'year' ? ' / an' : ''}<input name="price" type="number" min={0} required className="cx-input mt-1" /></label>
          {period === 'sessions' && <label className="text-sm font-semibold">Nombre de séances<input name="sessions_count" type="number" min={1} max={500} required className="cx-input mt-1" /></label>}
        </div>
        <label className="block text-sm font-semibold">Ce qui est inclus (facultatif)<input name="description" maxLength={300} placeholder="2 séances par semaine, programme et suivi nutrition" className="cx-input mt-1" /></label>
        {Object.values(errors).map((m) => <p key={m} className="text-sm text-warn">{m}</p>)}
        <button className="cx-btn w-full">Ajouter la formule</button>
      </form>
      <h2 className="mb-2 mt-6 font-display text-lg font-bold">Formules en ligne</h2>
      <div className="space-y-2">
        {d.plans.map((x) => (
          <div key={x.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            <span className="min-w-0 flex-1">
              <b className="block truncate">{x.name}</b>
              <span className="text-xs text-muted">{x.label}{x.description ? ` · ${x.description}` : ''}</span>
            </span>
            <button type="button" className="text-sm text-muted underline" onClick={() => send(`/plans/${x.id}`, {}, 'DELETE')}>Retirer</button>
          </div>
        ))}
        {d.plans.length === 0 && <p className="rounded-2xl bg-soft p-4 text-sm text-muted">Aucune formule pour le moment : vos clients ne voient que vos prix à la séance.</p>}
      </div>
    </>
  );
}

type Offer = { title: string; description: string; catalog_item_id: number | null; price: number | null; old_price: number | null; ends_on: string };
type Quiet = { date: string; label: string; free_hours: number; rate: number; offer: Offer };

/** « Vérifier mon planning » : les demi-journées creuses, chacune avec un bon plan prêt à publier. */
function CheckPlanning({ base, send }: { base: string; send: Send }) {
  const [rows, setRows] = useState<Quiet[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const check = async () => {
    setLoading(true);
    const r = await fetch(`${base}/quiet`, { headers: { Accept: 'application/json', ...authHeaders() } }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    setRows(r?.periods ?? []);
    setLoading(false);
  };
  return (
    <section className="rounded-2xl bg-gradient-to-br from-[#FFF4E6] to-[#FFE8CC] p-4">
      <div className="flex items-center gap-3">
        <span className="text-2xl" aria-hidden>🔎</span>
        <p className="min-w-0 flex-1 text-sm"><b className="block">Vos heures creuses des 7 prochains jours</b>Belyah lit votre agenda et propose le bon plan à publier.</p>
      </div>
      <button type="button" onClick={check} disabled={loading} className="cx-btn mt-3 w-full">{loading ? 'Lecture de votre planning…' : rows ? 'Revérifier mon planning' : 'Vérifier mon planning'}</button>
      {rows && rows.length === 0 && <p className="mt-3 rounded-xl bg-white/70 p-3 text-sm">Votre agenda est bien rempli cette semaine : pas de creux à combler. Vérifiez aussi que vos horaires sont à jour.</p>}
      {rows && rows.length > 0 && (
        <ul className="mt-3 space-y-2">
          {rows.map((q) => {
            const key = `${q.date}-${q.label}`;
            return (
              <li key={key} className="rounded-xl bg-white p-3 shadow-card">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <b className="text-sm capitalize">{q.label}</b>
                  <span className="rounded-full bg-green-soft px-2 py-0.5 font-semibold text-green-text">{q.rate} % réservé · {q.free_hours} h libres</span>
                </div>
                <p className="mt-1.5 font-semibold">{q.offer.title}</p>
                {q.offer.price !== null && <p className="text-sm"><b>{formatPrice(q.offer.price)}</b> <s className="text-muted">{formatPrice(q.offer.old_price)}</s></p>}
                {done.includes(key) ? (
                  <p className="mt-2 text-sm font-semibold text-green-text">✓ Publié : il apparaît sur le site.</p>
                ) : (
                  <button type="button" className="mt-2 w-full rounded-lg bg-navy px-3 py-2 text-sm font-semibold text-white" onClick={async () => {
                    const body = Object.fromEntries(Object.entries(q.offer).filter(([, v]) => v !== null));
                    const err = await send('/deals', body);
                    if (!err) setDone((x) => [...x, key]);
                  }}>Publier ce bon plan</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Deals({ d, send, base }: { d: Data; send: Send; base: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const max = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  return (
    <>
      <CheckPlanning base={base} send={send} />
      <h1 className="mt-6 font-display text-xl font-bold">Ou publiez votre propre bon plan</h1>
      <form
        className="mt-3 space-y-3 rounded-2xl border border-line bg-white p-4"
        onSubmit={async (e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const body = Object.fromEntries([...f.entries()].filter(([, v]) => v !== ''));
          const r = await send('/deals', body);
          setErrors(r ?? {});
          if (!r) e.currentTarget.reset();
        }}
      >
        <label className="block text-sm font-semibold">Titre<input name="title" required maxLength={120} placeholder="Tresses -20 % ce samedi" className="cx-input mt-1" /></label>
        <label className="block text-sm font-semibold">Prestation (facultatif)
          <select name="catalog_item_id" className="cx-input mt-1">
            <option value="">—</option>
            {d.items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">Prix du bon plan<input name="price" type="number" min={0} className="cx-input mt-1" /></label>
          <label className="text-sm font-semibold">Prix normal<input name="old_price" type="number" min={0} className="cx-input mt-1" /></label>
        </div>
        <label className="block text-sm font-semibold">Jusqu’au<input name="ends_on" type="date" required max={max} className="cx-input mt-1" /></label>
        {Object.values(errors).map((m) => <p key={m} className="text-sm text-warn">{m}</p>)}
        <button className="cx-btn w-full">Publier en story</button>
      </form>
      <h2 className="mb-2 mt-6 font-display text-lg font-bold">En cours</h2>
      <div className="space-y-2">
        {d.deals.map((x) => (
          <div key={x.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            <span className="min-w-0 flex-1">
              <b className="block truncate">{x.title}</b>
              <span className="text-xs text-muted">jusqu’au {new Date(x.ends_on).toLocaleDateString('fr-FR')} · 👁 {x.views} · 👆 {x.opens} · ❤ {x.saves}</span>
            </span>
            <button type="button" className="text-sm text-muted underline" onClick={() => send(`/deals/${x.id}`, {}, 'DELETE')}>Retirer</button>
          </div>
        ))}
        {d.deals.length === 0 && <p className="rounded-2xl bg-soft p-4 text-sm text-muted">Aucun bon plan en cours.</p>}
      </div>
    </>
  );
}

function Clients({ d, base, send }: { d: Data; base: string; send: Send }) {
  const [open, setOpen] = useState<number | null>(null);
  const [thread, setThread] = useState<{ client: { name: string; phone: string }; messages: { id: number; direction: string; origin: string; body: string }[] } | null>(null);
  const [text, setText] = useState('');
  const loadThread = (id: number) =>
    fetch(`${base}/conversations/${id}`, { headers: { Accept: 'application/json', ...authHeaders() } }).then((r) => (r.ok ? r.json() : null)).then(setThread);
  useEffect(() => {
    if (open) loadThread(open);
  }, [open]);

  if (open && thread) {
    return (
      <>
        <button type="button" className="text-sm text-muted" onClick={() => { setOpen(null); setThread(null); }}>‹ Clients</button>
        <h1 className="font-display text-xl font-bold">{thread.client.name}</h1>
        <div className="mt-3 space-y-2 rounded-2xl bg-soft p-3">
          {thread.messages.map((m) => (
            <div key={m.id} className={m.direction === 'in' ? 'mr-10 rounded-2xl border border-line bg-white px-3 py-2 text-sm' : 'ml-10 rounded-2xl bg-green px-3 py-2 text-sm text-white'}>
              <span className="block text-[11px] font-bold opacity-80">{m.direction === 'in' ? thread.client.name : m.origin === 'assistant' ? '✨ Assistant IA' : 'Vous'}</span>
              {m.body}
            </div>
          ))}
        </div>
        <form
          className="mt-3 flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!text.trim()) return;
            await send(`/conversations/${open}`, { body: text });
            setText('');
            loadThread(open);
          }}
        >
          <input className="cx-input flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="Votre réponse…" />
          <button className="cx-btn px-4">➤</button>
        </form>
        <p className="mt-2 text-xs text-muted">Votre réponse apparaît dans la discussion du client sur Belyah.</p>
      </>
    );
  }
  return (
    <>
      <h1 className="font-display text-xl font-bold">Discussions avec vos clients</h1>
      {d.conversations.length === 0 && <p className="mt-3 rounded-2xl bg-soft p-4 text-sm text-muted">Pas encore de discussion. Vos clients écrivent depuis « 💬 Discuter » sur votre vitrine ; l’assistant IA répond, vous pouvez reprendre ici.</p>}
      <div className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
        {d.conversations.map((c) => (
          <button key={c.account_id} type="button" onClick={() => setOpen(c.account_id)} className="flex w-full items-center gap-3 p-3 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-navy font-bold text-white">{c.name[0]}</span>
            <span className="min-w-0 flex-1">
              <b className="block truncate">{c.name}</b>
              <span className="block truncate text-sm text-muted">{c.from_client ? '' : 'Réponse : '}{c.last}</span>
            </span>
            <span className="text-xs text-muted">{c.at.slice(11, 16)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/**
 * Pont vers Belyah Pro (agenda, caisse, IA WhatsApp) par un lien à usage unique :
 * première fois, « Créer mon accès » (e-mail ou numéro + mot de passe) puis Mon offre
 * (essai ou souscription) ; ensuite, page de connexion (ou logiciel si la session est ouverte).
 */
function ProBridge({ base, plan }: { base: string; plan?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const open = async () => {
    setBusy(true);
    setError(null);
    const r = await fetch(`${base}/bridge`, { method: 'POST', headers: { Accept: 'application/json', ...authHeaders() } }).catch(() => null);
    const j = r?.ok ? await r.json() : null;
    if (j?.url) {
      window.location.href = j.url;
      return;
    }
    setBusy(false);
    setError('Ouverture impossible pour le moment. Réessayez.');
  };
  const free = !plan || plan === 'gratuit';

  return (
    <div className="mt-3 rounded-2xl border border-line bg-white p-3">
      <button type="button" onClick={open} disabled={busy} className="cx-btn w-full">{busy ? 'Ouverture…' : 'Gérer mon activité'}</button>
      <p className="mt-1.5 text-center text-xs text-muted">Agenda, caisse, IA WhatsApp{free ? ' · essai gratuit 14 jours' : ''} · avec votre e-mail ou numéro et un mot de passe</p>
      {error && <p className="mt-1 text-center text-xs text-red-700">{error}</p>}
    </div>
  );
}
