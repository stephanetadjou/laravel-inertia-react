'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { OtpLogin } from '@/components/OtpLogin';
import { API_URL, formatPrice } from '@/lib/api';
import { authHeaders, useAccount } from '@/lib/auth';

/*
 * Espace « Gérer » (maquette) : le gérant règle sa vitrine depuis l'app, sans
 * ClientlyX. Aperçu (à faire, résultats), profil, catalogue, horaires, bons
 * plans, discussions avec les clients (réponse visible dans leur fil).
 */

type Item = { id: number; type: 'service' | 'product'; name: string; price: number | null; duration_minutes: number | null; active: boolean; bookable: boolean; image_url: string | null };
type Data = {
  business: { slug: string; name: string; slogan: string | null; problem: string | null; description: string | null; logo_url: string | null; listed: boolean };
  hours: Record<string, { open: string; close: string } | null>;
  items: Item[];
  deals: { id: number; title: string; price: number | null; old_price: number | null; ends_on: string; views: number; opens: number; saves: number }[];
  appointments: { id: number; service: string; starts_at: string; customer: string | null; phone: string | null }[];
  conversations: { account_id: number; name: string; last: string; from_client: boolean; at: string }[];
  stats: Record<string, number>;
};
type Tab = 'home' | 'profile' | 'catalog' | 'hours' | 'deals' | 'chat';
const TABS: [Tab, string][] = [['home', '🏠 Aperçu'], ['profile', '🖼️ Profil'], ['catalog', '✂️ Catalogue'], ['hours', '🕘 Horaires'], ['deals', '🔥 Bons plans'], ['chat', '💬 Clients']];
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export function Manage() {
  const slug = useSearchParams().get('s') ?? '';
  const [account] = useAccount();
  const [d, setD] = useState<Data | null | undefined>(undefined);
  const [tab, setTab] = useState<Tab>('home');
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
    <div className="mx-auto max-w-5xl px-4 py-4 md:grid md:grid-cols-[220px_1fr] md:gap-6 md:py-8">
      <div>
        <div className="flex items-center gap-3">
          <Avatar name={d.business.name} url={d.business.logo_url} size="h-12 w-12 text-sm" />
          <div className="min-w-0">
            <b className="block truncate">{d.business.name}</b>
            <Link href={`/entreprise/?s=${encodeURIComponent(slug)}`} prefetch={false} className="text-xs font-semibold text-green-text">Voir ma vitrine ›</Link>
          </div>
        </div>
        <nav className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-col md:px-0">
          {TABS.map(([k, l]) => (
            <button key={k} type="button" className="cx-chip shrink-0 md:justify-start" aria-pressed={tab === k} onClick={() => setTab(k)}>
              {l}
              {k === 'home' && d.appointments.length > 0 ? ` (${d.appointments.length})` : ''}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-4 md:mt-0">
        {flash && <p className="mb-3 rounded-xl bg-emerald-50 p-2 text-center text-sm text-emerald-800">{flash}</p>}
        {tab === 'home' && <Home d={d} send={send} go={setTab} />}
        {tab === 'profile' && <Profile d={d} send={send} />}
        {tab === 'catalog' && <Catalog d={d} send={send} />}
        {tab === 'hours' && <Hours d={d} send={send} />}
        {tab === 'deals' && <Deals d={d} send={send} />}
        {tab === 'chat' && <Clients d={d} base={base} send={send} />}
      </div>
    </div>
  );
}

type Send = (path: string, body: FormData | object, method?: string) => Promise<Record<string, string> | null>;

function Home({ d, send, go }: { d: Data; send: Send; go: (t: Tab) => void }) {
  const s = d.stats;
  return (
    <>
      <h1 className="font-display text-xl font-bold">Cette semaine sur Fahber</h1>
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['👁', s.view ?? 0, 'vues de la vitrine'], ['💬', s.whatsapp ?? 0, 'clics WhatsApp'], ['📅', s.booking ?? 0, 'clics Réserver'], ['✉️', s.contact ?? 0, 'demandes reçues']].map(([i, n, l]) => (
          <div key={String(l)} className="rounded-2xl border border-line bg-white p-3">
            <div className="font-display text-2xl font-bold">{i} {n}</div>
            <div className="text-xs text-muted">{l} · 30 jours</div>
          </div>
        ))}
      </div>
      <h2 className="mb-2 mt-6 font-display text-lg font-bold">RDV à confirmer</h2>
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
    </>
  );
}

function Profile({ d, send }: { d: Data; send: Send }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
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
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={edit.active ?? true} /> Visible sur Fahber</label>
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

function Deals({ d, send }: { d: Data; send: Send }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const max = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  return (
    <>
      <h1 className="font-display text-xl font-bold">Publier un bon plan</h1>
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
        <p className="mt-2 text-xs text-muted">Votre réponse apparaît dans la discussion du client sur Fahber.</p>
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
