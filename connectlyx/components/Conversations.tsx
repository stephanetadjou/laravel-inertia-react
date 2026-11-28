'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { OtpLogin } from '@/components/OtpLogin';
import { API_URL } from '@/lib/api';
import { authHeaders, useAccount } from '@/lib/auth';

/* Messages (maquette) : une ligne par entreprise, dernier message en tête. */

type Row = { business: { slug: string; name: string; logo_url: string | null }; last: { body: string; direction: string; origin: string; at: string } };

export function Conversations() {
  const [account] = useAccount();
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    if (!account) return;
    fetch(`${API_URL}/api/public/v1/marketplace/me/conversations`, { headers: { Accept: 'application/json', ...authHeaders() } })
      .then((r) => (r.ok ? r.json() : { conversations: [] }))
      .then((j) => setRows(j.conversations));
  }, [account]);

  if (account === undefined) return <div className="mx-auto mt-6 h-64 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (account === null) return <OtpLogin title="Vos discussions" />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Messages</h1>
      {rows === null && <div className="mt-4 h-20 animate-pulse rounded-2xl bg-soft" />}
      {rows && rows.length === 0 && (
        <div className="mt-4 rounded-2xl bg-soft p-6 text-center">
          <p className="text-muted">Pas encore de discussion. Ouvrez la fiche d’une entreprise et touchez « 💬 Discuter » : son assistant vous répond tout de suite.</p>
          <Link href="/explorer/" className="mt-2 inline-block font-semibold text-green-text">Trouver une entreprise →</Link>
        </div>
      )}
      <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
        {(rows ?? []).map((r) => (
          <Link key={r.business.slug} href={`/discussion/?s=${encodeURIComponent(r.business.slug)}`} prefetch={false} className="flex items-center gap-3 p-3">
            <Avatar name={r.business.name} url={r.business.logo_url} size="h-12 w-12 text-sm" />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <b className="truncate">{r.business.name}</b>
                <span className="shrink-0 text-xs text-muted">{r.last.at.slice(11, 16)}</span>
              </div>
              <p className="truncate text-sm text-muted">{r.last.direction === 'in' ? 'Vous : ' : r.last.origin === 'assistant' ? '✨ ' : ''}{r.last.body}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
