'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { OtpLogin } from '@/components/OtpLogin';
import { type RequestDetail, getRequest, waLink } from '@/lib/api';
import { useAccount } from '@/lib/auth';

/*
 * Suivi d'une annonce (maquette « 4 profils correspondent ») : nombre de
 * profils, liste floutée tant qu'elle n'est pas débloquée, offres de
 * déblocage, et réponses reçues (contact WhatsApp de la personne qui répond).
 */
export function RequestFollow() {
  const id = Number(useSearchParams().get('id'));
  const [account] = useAccount();
  const [d, setD] = useState<RequestDetail | null | undefined>(undefined);

  useEffect(() => {
    if (account && id) getRequest(id).then(setD);
  }, [account, id]);

  if (account === undefined) return <div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (account === null) return <OtpLogin title="Votre annonce" />;
  if (d === undefined) return <div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />;
  if (d === null) return <p className="p-10 text-center text-muted">Annonce introuvable.</p>;

  const r = d.request;
  const n = d.matches.length;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-800">✅ Votre annonce est publiée jusqu’au {new Date(r.expires_at).toLocaleDateString('fr-FR')}. Vous avez reçu la confirmation sur WhatsApp.</p>
      <div className="mt-3 rounded-2xl border border-line bg-white p-4">
        <span className="text-xs text-muted">{r.category_label} · {[r.district, r.city].filter(Boolean).join(', ')}</span>
        <h1 className="font-display text-lg font-bold">{r.title}</h1>
        {r.budget && <p className="text-sm">💰 {r.budget}</p>}
      </div>

      {r.kind === 'demande' && (
        <>
          <div className="mt-4 rounded-2xl bg-blue-soft p-4 text-center text-blue-text">
            <div className="font-display text-4xl font-bold text-green">{n} profil{n > 1 ? 's' : ''}</div>
            <b>correspond{n > 1 ? 'ent' : ''} à votre annonce à {r.city}</b>
          </div>
          {n > 0 && (
            <div className={`relative mt-4 ${d.unlocked ? "" : "min-h-[460px]"}`}>
              <div className={d.unlocked ? 'space-y-2' : 'pointer-events-none select-none space-y-2 blur-[6px]'} aria-hidden={!d.unlocked}>
                {d.matches.slice(0, d.unlocked ? 30 : 4).map((m, i) =>
                  d.unlocked && m.slug ? (
                    <Link key={m.slug} href={`/entreprise/?s=${encodeURIComponent(m.slug)}`} prefetch={false} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                      <Avatar name={m.name ?? '?'} url={m.logo_url} size="h-11 w-11 text-sm" />
                      <span className="min-w-0 flex-1"><b className="block truncate">{m.name}</b><span className="text-xs text-muted">{m.sector_label} · {m.city}</span></span>›
                    </Link>
                  ) : (
                    <div key={i} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                      <span className="h-11 w-11 rounded-xl bg-navy" />
                      <span className="flex-1"><b className="block">Profil caché</b><span className="text-xs text-muted">{m.sector_label}</span></span>
                    </div>
                  ),
                )}
              </div>
              {!d.unlocked && (
                <div className="absolute inset-0 flex items-start justify-center pt-4">
                  <div className="w-[92%] rounded-3xl bg-white p-5 text-center shadow-float">
                    <div className="text-2xl">🔒</div>
                    <b className="font-display text-lg">{n > 1 ? `Débloquez les ${n} profils` : "Débloquez ce profil"}</b>
                    <p className="text-sm text-muted">Noms, fiches et contact direct.</p>
                    <div className="mt-3 space-y-2 text-left">
                      {d.offers.map((o, i) => (
                        <div key={o.plan} className={`flex items-center justify-between rounded-2xl p-3 ${i === 0 ? 'border-2 border-green' : 'border border-line'}`}>
                          <span className="text-sm font-semibold">{o.label}</span>
                          <b>{o.price.toLocaleString('fr-FR')} F</b>
                        </div>
                      ))}
                    </div>
                    <button type="button" disabled className="cx-btn mt-3 w-full">Paiement Mobile Money bientôt disponible</button>
                    <p className="mt-2 text-xs text-muted">En attendant, les profils qui répondent à votre annonce apparaissent ci-dessous avec leur contact.</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      <h2 className="mb-2 mt-8 font-display text-lg font-bold">Réponses reçues ({d.replies.length})</h2>
      {d.replies.length === 0 && <p className="rounded-2xl bg-soft p-4 text-sm text-muted">Pas encore de réponse. Les personnes qui peuvent vous aider répondent depuis la page Annonces.</p>}
      <div className="space-y-2">
        {d.replies.map((p) => (
          <div key={p.phone} className="rounded-2xl border border-line bg-white p-3">
            <b>{p.name}</b>
            <p className="text-sm">{p.body}</p>
            <a href={waLink(p.phone, `Bonjour ${p.name}, je vous écris pour mon annonce ConnectlyX « ${r.title} ».`)!} target="_blank" rel="noreferrer" className="mt-2 inline-block rounded-full bg-[#25D366] px-4 py-1.5 text-sm font-semibold text-white">
              Écrire sur WhatsApp
            </a>
          </div>
        ))}
      </div>
      <Link href="/annonces/" className="cx-btn-ghost mt-6 w-full">Voir toutes les annonces</Link>
    </div>
  );
}
