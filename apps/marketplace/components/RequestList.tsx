'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { type PublicRequest, REQUEST_CATEGORIES, listRequests, replyRequest } from '@/lib/api';
import { getToken } from '@/lib/auth';

/* Annonces (maquette) : demandes et propositions des habitants, numéros masqués ; « Je peux aider » répond à la personne. */

export function RequestList() {
  const focus = Number(useSearchParams().get('id')) || null;
  const [kind, setKind] = useState('');
  const [category, setCategory] = useState('');
  const [rows, setRows] = useState<PublicRequest[] | null>(null);
  const [open, setOpen] = useState<number | null>(focus);

  useEffect(() => {
    setRows(null);
    listRequests({ kind, category }).then((r) => setRows(r.requests)).catch(() => setRows([]));
  }, [kind, category]);

  useEffect(() => {
    if (focus && rows) document.getElementById(`r${focus}`)?.scrollIntoView({ block: 'center' });
  }, [focus, rows]);

  return (
    <div className="mx-auto max-w-page px-4 py-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">📣 Annonces</h1>
          <p className="text-sm text-muted">Demandes et propositions des habitants. Les numéros restent masqués.</p>
        </div>
        <Link href="/annonce/" className="cx-btn shrink-0 px-3 py-2 text-sm">+ Publier</Link>
      </div>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {[['', 'Tout'], ['demande', 'Demandes'], ['offre', 'Propositions']].map(([v, l]) => (
          <button key={v} type="button" className="cx-chip shrink-0" aria-pressed={kind === v} onClick={() => setKind(v)}>{l}</button>
        ))}
        <span className="w-2 shrink-0" />
        {REQUEST_CATEGORIES.map((c) => (
          <button key={c.value} type="button" className="cx-chip shrink-0" aria-pressed={category === c.value} onClick={() => setCategory(category === c.value ? '' : c.value)}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      {rows === null && <div className="mt-4 grid gap-3 md:grid-cols-2">{[0, 1].map((n) => <div key={n} className="h-40 animate-pulse rounded-2xl bg-soft" />)}</div>}
      {rows && rows.length === 0 && <p className="mt-4 rounded-2xl bg-soft p-6 text-center text-muted">Aucune annonce pour ces critères.</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {(rows ?? []).map((r) => (
          <div key={r.id} id={`r${r.id}`} className={`rounded-2xl border bg-white p-4 ${focus === r.id ? 'border-2 border-green' : 'border-line'}`}>
            <div className="flex items-center gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-1 font-bold ${r.kind === 'demande' ? 'bg-green-soft text-green-text' : 'bg-emerald-50 text-emerald-700'}`}>{r.kind === 'demande' ? 'Demande' : 'Proposition'}</span>
              {r.urgent && <span className="rounded-full bg-red-600 px-2.5 py-1 font-bold text-white">Urgent</span>}
              <span className="ml-auto text-muted">{r.created_at.slice(8, 10)}/{r.created_at.slice(5, 7)}</span>
            </div>
            <p className="mt-2 text-xs text-muted">{r.category_label} · {r.author}</p>
            <h2 className="font-display text-base font-bold">{r.title}</h2>
            {r.body && <p className="line-clamp-2 text-sm text-muted">{r.body}</p>}
            <p className="mt-1 text-sm text-muted">📍 {[r.district, r.city].filter(Boolean).join(', ')}{r.budget ? ` · 💰 ${r.budget}` : ''}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-muted">{r.replies_count ? `${r.replies_count} réponse${r.replies_count > 1 ? 's' : ''}` : 'Nouvelle'}</span>
              <button type="button" className={r.kind === 'demande' ? 'cx-btn px-3 py-1.5 text-sm' : 'cx-btn-ghost px-3 py-1.5 text-sm'} onClick={() => setOpen(open === r.id ? null : r.id)}>
                {r.kind === 'demande' ? 'Je peux aider' : 'Contacter'}
              </button>
            </div>
            {open === r.id && <Reply id={r.id} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function Reply({ id }: { id: number }) {
  const [text, setText] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  if (!getToken()) {
    return (
      <p className="mt-3 rounded-xl bg-soft p-3 text-sm">
        Connectez-vous par code WhatsApp pour répondre : <Link href="/profil/" className="font-semibold text-green-text">se connecter</Link>
      </p>
    );
  }
  if (state === 'sent') return <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">✓ Réponse envoyée : la personne voit votre nom et peut vous écrire sur WhatsApp.</p>;

  return (
    <form
      className="mt-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('busy');
        const r = await replyRequest(id, text);
        if (r.ok) return setState('sent');
        setState('idle');
        setError(r.errors.body ?? r.errors.form ?? 'Réponse impossible.');
      }}
    >
      <textarea className="cx-input" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Présentez-vous : expérience, disponibilités, prix…" minLength={5} maxLength={600} required />
      {error && <p className="text-sm text-warn">{error}</p>}
      <button className="cx-btn mt-2 w-full" disabled={state === 'busy'}>{state === 'busy' ? 'Envoi…' : 'Envoyer ma proposition'}</button>
      <p className="mt-1 text-xs text-muted">En répondant, vous partagez votre nom et votre numéro WhatsApp avec cette personne.</p>
    </form>
  );
}
