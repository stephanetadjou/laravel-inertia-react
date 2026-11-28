'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { OtpLogin } from '@/components/OtpLogin';
import { type MyAppointment, cancelAppointment, icsHref, myAppointments } from '@/lib/api';
import { useAccount } from '@/lib/auth';

/* Mes RDV (maquette) : rendez-vous du numéro du compte, dans toutes les entreprises ; annuler, ajouter au calendrier. */

const STATUS: Record<string, [string, string]> = {
  confirmed: ['Confirmé', 'bg-emerald-50 text-emerald-700'],
  planned: ['Prévu', 'bg-emerald-50 text-emerald-700'],
  requested: ['À confirmer', 'bg-sun/30 text-navy'],
  cancelled: ['Annulé', 'bg-soft text-muted'],
  done: ['Honoré', 'bg-blue-soft text-blue-text'],
  no_show: ['Absent', 'bg-soft text-muted'],
};

export function MyAppointments() {
  const [account] = useAccount();
  const [list, setList] = useState<MyAppointment[] | null>(null);
  const [tab, setTab] = useState<'next' | 'past'>('next');

  const load = () => myAppointments().then(setList);
  useEffect(() => {
    if (account) load();
  }, [account]);

  if (account === undefined) return <div className="mx-auto mt-6 h-64 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (account === null) return <OtpLogin title="Vos rendez-vous" />;

  const now = Date.now();
  const shown = (list ?? []).filter((a) => (tab === 'next' ? new Date(a.starts_at).getTime() >= now && a.status !== 'cancelled' : new Date(a.starts_at).getTime() < now || a.status === 'cancelled'));

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Mes RDV</h1>
      <div className="mt-3 flex gap-2">
        <button type="button" className="cx-chip" aria-pressed={tab === 'next'} onClick={() => setTab('next')}>À venir</button>
        <button type="button" className="cx-chip" aria-pressed={tab === 'past'} onClick={() => setTab('past')}>Passés et annulés</button>
      </div>
      {list === null && <div className="mt-4 h-24 animate-pulse rounded-2xl bg-soft" />}
      {list && shown.length === 0 && (
        <div className="mt-4 rounded-2xl bg-soft p-6 text-center">
          <p className="text-muted">{tab === 'next' ? 'Aucun rendez-vous à venir.' : 'Rien ici pour le moment.'}</p>
          <Link href="/explorer/" className="mt-2 inline-block font-semibold text-green-text">Trouver une entreprise →</Link>
        </div>
      )}
      <div className="mt-4 space-y-3">
        {shown.map((a) => {
          const d = new Date(a.starts_at);
          const [label, cls] = STATUS[a.status] ?? [a.status, 'bg-soft text-muted'];
          return (
            <div key={a.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center gap-3">
                <Avatar name={a.business?.name ?? '?'} url={a.business?.logo_url} size="h-11 w-11 text-sm" />
                <div className="min-w-0 flex-1">
                  <b className="block truncate">{a.service}</b>
                  <span className="block truncate text-sm text-muted">
                    {a.business?.name} · {d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} à {a.starts_at.slice(11, 16)}
                  </span>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{label}</span>
              </div>
              {a.cancellable && (
                <div className="mt-3 flex gap-2">
                  <a href={icsHref(a)} download="rdv.ics" className="cx-btn-ghost flex-1 py-2 text-sm">📅 Calendrier</a>
                  {a.business && <Link href={`/reserver/?s=${encodeURIComponent(a.business.slug)}`} prefetch={false} className="cx-btn-ghost flex-1 py-2 text-sm">Reprendre</Link>}
                  <button
                    type="button"
                    className="cx-btn-ghost flex-1 py-2 text-sm"
                    onClick={async () => {
                      if (confirm('Annuler ce rendez-vous ?') && (await cancelAppointment(a.cancel_token))) load();
                    }}
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
