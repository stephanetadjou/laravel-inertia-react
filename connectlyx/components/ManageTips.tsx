'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useState } from 'react';
import { authHeaders } from '@/lib/auth';
import type { Tip } from '@/lib/tips';

/*
 * Gérer › Mes conseils : le pro écrit des conseils (question, résumé, étapes),
 * relus par Belyah avant publication. Chaque conseil publié mène à sa vitrine
 * et à la réservation. 2 par mois sur la vitrine gratuite, illimité dès Solo.
 */
type MyTip = Tip & { status: 'pending' | 'published' | 'rejected'; review_note: string | null; clicks: number };
type Data = { tips: MyTip[]; remaining: number | null; themes: { key: string; label: string }[]; trades: { key: string; univers: string; label: string }[] };
type Draft = { id?: number; trade: string; theme: string; title: string; summary: string; steps: { title: string; text: string }[] };

const STATUS: Record<MyTip['status'], [string, string]> = {
  pending: ['En relecture', 'bg-sun/30 text-ink'],
  published: ['Publié', 'bg-green-soft text-green-text'],
  rejected: ['À revoir', 'bg-red-50 text-red-700'],
};
const blank = (univers?: string | null, trades: Data['trades'] = []): Draft => ({
  trade: trades.find((t) => t.univers === univers)?.key ?? trades[0]?.key ?? '', theme: 'entretien', title: '', summary: '',
  steps: [{ title: '', text: '' }, { title: '', text: '' }, { title: '', text: '' }],
});

export function ManageTips({ base, univers }: { base: string; univers?: string | null }) {
  const [d, setD] = useState<Data | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const load = () => fetch(`${base}/tips`, { headers: { Accept: 'application/json', ...authHeaders() } }).then((r) => (r.ok ? r.json() : null)).then(setD).catch(() => setD(null));
  useEffect(() => { load(); }, [base]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    setError(null);
    const steps = draft.steps.filter((s) => s.title.trim() || s.text.trim());
    const r = await fetch(`${base}/tips`, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ ...draft, steps }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setSaving(false);
    if (!r?.ok) {
      const first = Object.values(j.errors ?? {})[0];
      return setError((Array.isArray(first) ? first[0] : first) || j.message || 'Enregistrement impossible.');
    }
    setDraft(null);
    setFlash(j.message);
    load();
  };

  const remove = async (id: number) => {
    if (!confirm('Supprimer ce conseil ?')) return;
    await fetch(`${base}/tips/${id}`, { method: 'DELETE', headers: { Accept: 'application/json', ...authHeaders() } });
    load();
  };

  if (!d) return <div className="h-48 animate-pulse rounded-2xl bg-soft" />;

  if (draft) {
    const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
    const setStep = (i: number, patch: Partial<Draft['steps'][number]>) => set({ steps: draft.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
    const field = 'w-full rounded-xl bg-soft px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green/30';

    return (
      <form onSubmit={save} className="space-y-3 rounded-2xl border border-line bg-white p-4">
        <h1 className="font-display text-xl font-bold">{draft.id ? 'Modifier le conseil' : 'Nouveau conseil'}</h1>
        <p className="text-sm text-muted">Une vraie question que vos clients vous posent, une réponse en quelques étapes. Pas de publicité : vos coordonnées et le bouton Réserver s’affichent d’office sous le conseil.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Métier
            <select value={draft.trade} onChange={(e) => set({ trade: e.target.value })} className={`${field} mt-1`}>
              {d.trades.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Thème
            <select value={draft.theme} onChange={(e) => set({ theme: e.target.value })} className={`${field} mt-1`}>
              {d.themes.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </label>
        </div>
        <label className="block text-sm font-semibold">La question
          <input value={draft.title} onChange={(e) => set({ title: e.target.value })} maxLength={160} placeholder="Ex. : Comment garder ses tresses propres ?" className={`${field} mt-1`} />
        </label>
        <label className="block text-sm font-semibold">La réponse en deux phrases
          <textarea value={draft.summary} onChange={(e) => set({ summary: e.target.value })} maxLength={400} rows={3} className={`${field} mt-1`} />
        </label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Les étapes (2 à 6)</legend>
          {draft.steps.map((s, i) => (
            <div key={i} className="rounded-xl bg-soft p-2">
              <input value={s.title} onChange={(e) => setStep(i, { title: e.target.value })} maxLength={120} placeholder={`Étape ${i + 1} : en quelques mots`} className="w-full rounded-lg bg-white px-3 py-2 text-sm font-semibold outline-none" />
              <textarea value={s.text} onChange={(e) => setStep(i, { text: e.target.value })} maxLength={600} rows={2} placeholder="Explication" className="mt-1 w-full rounded-lg bg-white px-3 py-2 text-sm outline-none" />
            </div>
          ))}
          {draft.steps.length < 6 && <button type="button" onClick={() => set({ steps: [...draft.steps, { title: '', text: '' }] })} className="text-sm font-semibold text-green-text">+ Ajouter une étape</button>}
        </fieldset>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="cx-btn flex-1">{saving ? 'Envoi…' : 'Envoyer en relecture'}</button>
          <button type="button" onClick={() => setDraft(null)} className="rounded-xl px-4 py-2 text-sm font-semibold ring-1 ring-line">Annuler</button>
        </div>
      </form>
    );
  }

  return (
    <>
      <h1 className="font-display text-xl font-bold">💡 Mes conseils</h1>
      <p className="mt-1 text-sm text-muted">Partagez votre savoir-faire : vos conseils apparaissent sur la page Conseils, dans Zuri et sur votre vitrine, avec votre nom et le bouton Réserver. C’est la meilleure façon de vous faire connaître gratuitement.</p>
      {flash && <p className="mt-3 rounded-xl bg-green-soft p-3 text-sm text-green-text">{flash}</p>}
      {d.remaining === 0 ? (
        <p className="mt-4 rounded-xl bg-sun/25 p-3 text-sm">Vous avez écrit vos 2 conseils du mois. <Link href="/pro/tarifs/" className="font-semibold underline">Passez à Solo</Link> pour en écrire sans limite.</p>
      ) : (
        <button type="button" onClick={() => { setFlash(null); setDraft(blank(univers, d.trades)); }} className="cx-btn mt-4 w-full">Écrire un conseil{d.remaining !== null ? ` (${d.remaining} restant${d.remaining > 1 ? 's' : ''} ce mois)` : ''}</button>
      )}
      <ul className="mt-5 space-y-3">
        {d.tips.length === 0 && <li className="rounded-2xl bg-soft p-4 text-sm text-muted">Pas encore de conseil. Pensez aux questions que vos clients vous posent le plus souvent.</li>}
        {d.tips.map((t) => (
          <li key={t.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted">{t.trade_label} · {t.theme_label}</span>
              <span className={`rounded-full px-2 py-0.5 font-semibold ${STATUS[t.status][1]}`}>{STATUS[t.status][0]}</span>
            </div>
            <b className="mt-1 block">{t.title}</b>
            {t.status === 'rejected' && t.review_note && <p className="mt-1 text-sm text-red-700">Motif : {t.review_note}</p>}
            {t.status === 'published' && <p className="mt-1 text-xs text-muted">👁 {t.views} lectures · 📅 {t.clicks} clics vers votre vitrine</p>}
            <div className="mt-2 flex gap-3 text-sm font-semibold">
              <button type="button" className="text-blue-text" onClick={() => { setFlash(null); setDraft({ id: t.id, trade: t.trade, theme: t.theme, title: t.title, summary: t.summary, steps: t.steps }); }}>Modifier</button>
              <button type="button" className="text-red-700" onClick={() => remove(t.id)}>Supprimer</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
