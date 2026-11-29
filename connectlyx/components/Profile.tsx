'use client';

import Link from 'next/link';
import { Avatar } from '@/components/Avatar';
import { OtpLogin } from '@/components/OtpLogin';
import { useEffect, useState } from 'react';
import { API_URL, type FeedItem, type PublicRequest, PRO_URL, formatPrice, myRequests, savedDeals, toggleSaved } from '@/lib/api';
import { authHeaders, logout, useAccount } from '@/lib/auth';

/*
 * Profil (maquette) : connexion par code WhatsApp, puis le compte et ses
 * entreprises. Comme des pages : un compte peut en créer plusieurs
 * (ex. un groupe qui ajoute Adidas, Carré, Grand Store).
 */
export function Profile() {
  const [account, reload] = useAccount();
  const [requests, setRequests] = useState<PublicRequest[]>([]);
  useEffect(() => {
    if (account) myRequests().then(setRequests);
  }, [account]);

  if (account === undefined) return <div className="mx-auto mt-10 h-64 max-w-md animate-pulse rounded-2xl bg-soft" />;
  if (account === null) {
    return (
      <>
        <OtpLogin title="Connexion à ConnectlyX" onDone={reload} />
        <div className="mx-auto max-w-2xl px-4 pb-6">
          <SavedDeals />
        </div>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-navy font-display text-2xl font-bold text-white">
          {account.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
        </span>
        <div>
          <h1 className="font-display text-xl font-bold">{account.name}</h1>
          <p className="text-sm text-muted">+{account.phone} · vérifié par WhatsApp ✓</p>
        </div>
      </div>

      <div className="mb-3 mt-8 flex items-end justify-between">
        <h2 className="font-display text-lg font-bold">Mes entreprises</h2>
        <span className="text-xs text-muted">{account.businesses.length} page{account.businesses.length > 1 ? 's' : ''}</span>
      </div>
      {account.businesses.length === 0 && (
        <p className="rounded-2xl bg-soft p-4 text-sm text-muted">Vous n’avez pas encore d’entreprise. Créez votre vitrine gratuite en 5 minutes : elle sera visible tout de suite sur ConnectlyX.</p>
      )}
      <div className="space-y-2">
        {account.businesses.map((b) => (
          <div key={b.slug} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            <Avatar name={b.name} url={b.logo_url} size="h-12 w-12 text-sm" />
            <div className="min-w-0 flex-1">
              <b className="block truncate">{b.name}</b>
              <span className="block truncate text-xs text-muted">
                {b.sector_label}
                {b.city ? ` · ${b.city}` : ''} · {b.listed ? <span className="text-emerald-700">en ligne</span> : 'non publiée'}
              </span>
            </div>
            <LocateButton slug={b.slug} />
            <Link href={`/gerer/?s=${encodeURIComponent(b.slug)}`} prefetch={false} className="cx-btn px-3 py-1.5 text-sm">Gérer</Link>
            <Link href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} prefetch={false} className="cx-btn-ghost hidden px-3 py-1.5 text-sm sm:inline-flex">
              Voir
            </Link>
          </div>
        ))}
      </div>
      <Link href="/ajouter/" className="mt-3 flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-green p-4 font-semibold text-green-text">
        + Ajouter une entreprise
      </Link>
      <p className="mt-2 text-xs text-muted">Un groupe peut ajouter chacune de ses enseignes : chacune a sa vitrine, ses offres et ses réservations.</p>

      <SavedDeals />

      <div className="mb-3 mt-8 flex items-end justify-between">
        <h2 className="font-display text-lg font-bold">Mes annonces</h2>
        <Link href="/annonce/" className="text-sm font-semibold text-green-text">+ Publier</Link>
      </div>
      {requests.length === 0 && <p className="rounded-2xl bg-soft p-4 text-sm text-muted">Besoin d’une coiffeuse, d’un coach, d’un photographe ? Publiez une annonce : les pros proches vous répondent.</p>}
      <div className="space-y-2">
        {requests.map((r) => (
          <Link key={r.id} href={`/annonce/suivi/?id=${r.id}`} prefetch={false} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            <span className="text-2xl">{r.kind === 'demande' ? '🙋' : '🛠️'}</span>
            <span className="min-w-0 flex-1">
              <b className="block truncate">{r.title}</b>
              <span className="text-xs text-muted">{r.open ? `${r.matches_count} profil${r.matches_count > 1 ? 's' : ''} · jusqu’au ${new Date(r.expires_at).toLocaleDateString('fr-FR')}` : 'Terminée'}</span>
            </span>
            ›
          </Link>
        ))}
      </div>

      <a href={`${PRO_URL}/?utm_source=connectlyx`} className="mt-8 block rounded-2xl bg-gradient-to-br from-navy to-blue p-5 text-white">
        <b className="font-display text-lg text-sun">ClientlyX</b>
        <span className="block text-sm text-white/90">Pour mieux gérer et suivre vos clients : fiches, relances, campagnes WhatsApp, fidélité.</span>
      </a>

      <button type="button" onClick={() => logout()} className="cx-btn-ghost mt-6 w-full">
        Se déconnecter
      </button>
    </div>
  );
}

/* Placer l'établissement sur la carte avec la position du téléphone (à faire sur place). */
function LocateButton({ slug }: { slug: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'error'>('idle');
  const locate = () => {
    if (!navigator.geolocation) return setState('error');
    setState('busy');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const res = await fetch(`${API_URL}/api/public/v1/marketplace/me/businesses/${encodeURIComponent(slug)}/location`, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        }).catch(() => null);
        setState(res?.ok ? 'ok' : 'error');
      },
      () => setState('error'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  return (
    <button type="button" onClick={locate} title="Placer sur la carte (à faire depuis l’établissement)" className="cx-btn-ghost px-2.5 py-1.5 text-sm">
      {state === 'busy' ? '…' : state === 'ok' ? '📍 ✓' : state === 'error' ? '📍 !' : '📍'}
    </button>
  );
}


/* Bons plans gardés avec ♥ dans le swiper (gardés dans ce téléphone). */
function SavedDeals() {
  const [list, setList] = useState<FeedItem[]>([]);
  useEffect(() => setList(savedDeals()), []);
  if (list.length === 0) return null;
  return (
    <>
      <div className="mb-3 mt-8 flex items-end justify-between">
        <h2 className="font-display text-lg font-bold">Bons plans gardés</h2>
        <span className="text-xs text-muted">{list.length}</span>
      </div>
      <div className="space-y-2">
        {list.map((d) => (
          <div key={d.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
            <Avatar name={d.business.name} url={d.business.logo_url} size="h-11 w-11 text-sm" />
            <Link href={`/entreprise/?s=${encodeURIComponent(d.business.slug)}${/^d\d+$/.test(d.id) ? `&offre=${d.id.slice(1)}` : ''}`} prefetch={false} className="min-w-0 flex-1">
              <b className="block truncate">{d.title}</b>
              <span className="block truncate text-xs text-muted">{d.business.name}{d.price !== null ? ` · ${formatPrice(d.price)}` : ''}</span>
            </Link>
            <button type="button" aria-label="Retirer" className="text-xl text-red-500" onClick={() => { toggleSaved(d); setList(savedDeals()); }}>♥</button>
          </div>
        ))}
      </div>
    </>
  );
}
