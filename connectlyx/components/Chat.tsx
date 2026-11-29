'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { OtpLogin } from '@/components/OtpLogin';
import { API_URL } from '@/lib/api';
import { authHeaders, useAccount } from '@/lib/auth';

/*
 * Discussion dans l'app (maquette « L'assistant répond dans ConnectlyX ») :
 * l'assistant IA de l'entreprise répond tout de suite à partir de ses fiches ;
 * une question sans réponse passe à l'équipe, prévenue sur WhatsApp.
 */

const BASE = `${API_URL}/api/public/v1/marketplace`;
type Msg = { id: number; direction: 'in' | 'out'; origin: string; body: string; at: string };
type Biz = { slug: string; name: string; logo_url: string | null; bookable: boolean };

export function Chat() {
  const slug = useSearchParams().get('s') ?? '';
  const [account] = useAccount();
  const [biz, setBiz] = useState<Biz | null>(null);
  const [messages, setMessages] = useState<Msg[] | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!account || !slug) return;
    fetch(`${BASE}/businesses/${encodeURIComponent(slug)}/messages`, { headers: { Accept: 'application/json', ...authHeaders() } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        setBiz(j.business);
        setMessages(j.messages);
      })
      .catch(() => setError('Discussion indisponible.'));
  }, [account, slug]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  if (account === undefined) return <div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (account === null) return <OtpLogin title="Connectez-vous pour discuter" />;

  const send = async (body: string) => {
    if (!body.trim() || busy) return;
    setBusy(true);
    setError(null);
    setText('');
    const temp: Msg = { id: -Date.now(), direction: 'in', origin: 'client', body, at: '' };
    setMessages((m) => [...(m ?? []), temp]);
    const r = await fetch(`${BASE}/businesses/${encodeURIComponent(slug)}/messages`, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ body }) }).catch(() => null);
    setBusy(false);
    if (!r?.ok) {
      setError(r?.status === 429 ? 'Trop de messages, patientez une minute.' : 'Message non envoyé, réessayez.');
      setMessages((m) => (m ?? []).filter((x) => x.id !== temp.id));
      setText(body);
      return;
    }
    const j = await r.json();
    setMessages((m) => [...(m ?? []).filter((x) => x.id !== temp.id), ...j.messages]);
  };

  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] top-16 z-30 mx-auto flex max-w-2xl flex-col bg-white md:static md:h-[calc(100dvh-10rem)] md:py-4">
      <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3 md:rounded-t-2xl md:border">
        <Link href="/messages/" aria-label="Retour" className="text-xl">‹</Link>
        <Avatar name={biz?.name ?? '…'} url={biz?.logo_url} size="h-10 w-10 text-sm" />
        <div className="min-w-0 flex-1">
          <Link href={`/entreprise/?s=${encodeURIComponent(slug)}`} prefetch={false} className="block truncate font-semibold">{biz?.name ?? '…'}</Link>
          <span className="text-xs text-emerald-700">✨ Assistant IA · répond tout de suite</span>
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto bg-soft px-4 py-4 md:border-x md:border-line">
        <Bubble out origin="assistant" body={`Bonjour ${account.name.split(' ')[0]} 👋 Je suis l’assistant de ${biz?.name ?? 'l’entreprise'}. Je peux vous donner un prix, les horaires, ou vous aider à réserver.`} />
        {(messages ?? []).map((m) => (
          <Bubble key={m.id} out={m.direction === 'out'} origin={m.origin} body={m.body} />
        ))}
        {busy && <p className="text-xs text-muted">L’assistant écrit…</p>}
        <div ref={end} />
      </div>

      <div className="border-t border-line bg-white p-3 md:rounded-b-2xl md:border">
        <div className="mb-2 flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {biz?.bookable && (
            <Link href={`/reserver/?s=${encodeURIComponent(slug)}`} prefetch={false} className="cx-chip shrink-0 border-green text-green-text">📅 Réserver</Link>
          )}
          {['Vos prix ?', 'Vos horaires ?', 'Où êtes-vous ?'].map((q) => (
            <button key={q} type="button" className="cx-chip shrink-0" onClick={() => send(q)}>{q}</button>
          ))}
        </div>
        {error && <p className="mb-2 text-sm text-warn">{error}</p>}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(text);
          }}
        >
          <input className="cx-input flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder="Écrire à l’entreprise…" maxLength={2000} aria-label="Votre message" />
          <button className="cx-btn px-4" disabled={busy || !text.trim()} aria-label="Envoyer">➤</button>
        </form>
      </div>
    </div>
  );
}

function Bubble({ out, origin, body }: { out: boolean; origin: string; body: string }) {
  return out ? (
    <div className="mr-10 rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-2.5 text-sm">
      <span className="mb-0.5 block text-[11px] font-bold text-blue-text">{origin === 'team' ? 'Équipe' : '✨ Assistant IA'}</span>
      <span className="whitespace-pre-line">{body}</span>
    </div>
  ) : (
    <div className="ml-10 rounded-2xl rounded-br-md bg-green px-3.5 py-2.5 text-sm text-white">{body}</div>
  );
}
