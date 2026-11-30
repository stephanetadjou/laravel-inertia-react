'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { DealSwiper } from '@/components/DealSwiper';
import { type FeedItem, KIND_LABEL, feedHref, formatPrice, getFeed, track } from '@/lib/api';
import { useAccount } from '@/lib/auth';
import { type Point, formatKm, km, useGeo } from '@/lib/geo';

/*
 * Accueil : services sponsorisés et bons plans d'abord, puis les services des pros.
 * Un seul appel à l'API (/marketplace/feed, déjà trié : sponsorisés et bons plans
 * d'abord), images chargées au défilement : l'accueil reste léger.
 */

const KIND_STYLE: Record<FeedItem['kind'], string> = {
  sponsored: 'bg-sun text-navy',
  deal: 'bg-green text-white',
  offer: 'bg-blue-soft text-blue-text',
  event: 'bg-navy text-white',
  request: 'bg-emerald-50 text-emerald-700',
};
const GRADIENT: Record<FeedItem['kind'], string> = {
  sponsored: 'from-[#9775FA] to-[#5B3A86]',
  deal: 'from-[#FF922B] to-[#E8590C]',
  offer: 'from-[#FFE066] to-[#F59F00]',
  event: 'from-[#63E6BE] to-[#0CA678]',
  request: 'from-[#74C0FC] to-[#1C7ED6]',
};
const CTA: Record<FeedItem['kind'], string> = { sponsored: 'Voir', deal: 'Voir l’offre', offer: 'Réserver', event: 'S’inscrire', request: 'Je peux aider' };

function daysLeft(date: string | null): string | null {
  if (!date) return null;
  const d = Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
  return d <= 0 ? 'aujourd’hui' : `${d} j`;
}


/** Les 4 univers de ConnectlyX, sous le slogan. */
const UNIVERSES = [
  { key: 'eclat', icon: '💇', label: 'Éclat', text: 'Être beau ou belle' },
  { key: 'energie', icon: '🏋️', label: 'Énergie', text: 'Être en forme' },
  { key: 'vitalite', icon: '🌿', label: 'Vitalité', text: 'Être en bonne santé' },
  { key: 'image', icon: '📸', label: 'Image', text: 'Être vu dans sa ville' },
];

export function FeedCard({ i, onOpen, from }: { i: FeedItem; onOpen?: () => void; from?: Point | null }) {
  const dist = from && i.business.point ? formatKm(km(from, i.business.point)) : null;
  const price = formatPrice(i.price);
  const left = i.kind === 'deal' || i.kind === 'sponsored' ? daysLeft(i.ends_on) : null;
  return (
    <Link href={feedHref(i)} prefetch={false} onClick={onOpen ? (e) => { e.preventDefault(); onOpen(); } : undefined} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition active:scale-[0.99] md:hover:-translate-y-0.5 md:hover:border-green">
      <div className={`relative h-40 bg-gradient-to-br ${GRADIENT[i.kind]}`}>
        {i.image_url && <img src={i.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />}
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold ${KIND_STYLE[i.kind]}`}>{KIND_LABEL[i.kind]}</span>
        {left && <span className="absolute bottom-3 right-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink">⏳ {left}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3.5">
        <div className="flex items-center gap-2">
          <Avatar name={i.business.name} url={i.business.logo_url} size="h-7 w-7 text-[10px]" />
          <span className="truncate text-sm font-semibold">{i.business.name}</span>
          {(dist || i.business.city) && <span className="ml-auto shrink-0 text-xs text-muted">📍 {dist ?? i.business.city}</span>}
        </div>
        <h3 className="font-display text-base font-bold leading-snug">{i.title}</h3>
        {i.text && <p className="line-clamp-2 text-sm text-muted">{i.text}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span>
            {price ? <b className="font-display text-base">{price}</b> : i.budget ? <b className="font-display text-base">{i.budget}</b> : <span className="text-sm text-muted">{i.business.sector_label}</span>}
            {i.old_price ? <s className="ml-1.5 text-xs text-muted">{formatPrice(i.old_price)}</s> : null}
          </span>
          <span className="rounded-lg bg-green px-3 py-1.5 text-xs font-bold text-white">{CTA[i.kind]}</span>
        </div>
      </div>
    </Link>
  );
}

export function HomeFeed() {
  // « Vous êtes un pro ? » reste dans ConnectlyX : gérer son entreprise si on en a une, sinon la créer.
  const [account] = useAccount();
  const firstBiz = account?.businesses[0]?.slug;
  const proHref = firstBiz ? `/gerer/?s=${encodeURIComponent(firstBiz)}` : '/ajouter/';
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [visits, setVisits] = useState<number | undefined>();
  const [error, setError] = useState(false);

  useEffect(() => {
    track('visit');
    getFeed({ country: 'GA' })
      .then((r) => {
        setItems(r.items);
        setVisits(r.visits_today);
      })
      .catch(() => setError(true));
  }, []);

  // Position automatique : bons plans et services les plus proches d'abord (les sponsorisés gardent leur place).
  const geo = useGeo();
  const near = (i: FeedItem) => (geo.pos && i.business.point ? km(geo.pos, i.business.point) : Infinity);
  const sorted = (items ?? []).map((i, n) => ({ i, n })).sort((a, b) => {
    const rank = (x: FeedItem) => (x.kind === 'offer' ? 1 : 0);
    if (rank(a.i) !== rank(b.i)) return rank(a.i) - rank(b.i);
    if (!geo.pos || a.i.kind === 'sponsored' || b.i.kind === 'sponsored') return a.n - b.n;
    return near(a.i) - near(b.i) || a.n - b.n;
  }).map((x) => x.i);
  const deals = sorted.filter((i) => i.kind === 'deal' || i.kind === 'sponsored');
  const stories = deals.slice(0, 10);
  const [swipe, setSwipe] = useState<number | null>(null);

  return (
    <>
      {/* Bandeau : le rôle du site dit en une phrase, puis la recherche ; les pros sans site web juste dessous. */}
      <section className="cx-network text-white">
        <div className="mx-auto max-w-page px-4 pb-5 pt-5 md:pb-10 md:pt-12">
          <p className="text-xs text-white/80 md:text-sm">
            {geo.pos ? `📍 Près de vous${geo.zone ? ` · ${geo.zone}` : ''}` : '● Libreville'}{visits ? ` · ${visits} visites aujourd’hui` : ''}
            {geo.pos && <Link href="/explorer/" className="ml-2 underline decoration-white/40 underline-offset-2">changer de zone</Link>}
          </p>
          <h1 className="mt-1 font-display text-[26px] font-bold leading-tight md:text-5xl">
            Votre meilleure version commence <span className="text-sun">quand vous prenez soin de vous</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/85 md:text-lg">
            Beauté, forme, santé, image : les pros et les coachs près de chez vous, avec leurs prix, leurs créneaux libres et leurs bons plans.
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-xs md:grid-cols-4 md:text-sm">
            {UNIVERSES.map((u) => (
              <li key={u.key}>
                <Link href={`/explorer/?activite=${u.key}`} className="flex h-full items-start gap-2 rounded-2xl bg-white/10 p-2.5 ring-1 ring-white/20 hover:bg-white/20">
                  <span className="text-lg leading-none">{u.icon}</span>
                  <span><b className="block font-semibold">{u.label}</b><span className="text-white/75">{u.text}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/tout/" className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-2 pl-4 text-ink md:max-w-2xl">
            <span className="flex-1 text-sm text-muted md:text-base">Coiffure, massage, coach, photographe…</span>
            <span className="rounded-xl bg-green px-4 py-2.5 text-sm font-semibold text-white md:px-5 md:py-3 md:text-base">Rechercher</span>
          </Link>
        </div>
      </section>
      <Link href={proHref} className="block border-b border-line bg-sun/15">
        <div className="mx-auto flex max-w-page items-center gap-3 px-4 py-2.5 text-sm">
          <span className="text-xl">🏪</span>
          <span className="flex-1">
            {firstBiz ? (
              <><b>Votre vitrine</b> : prestations, horaires, bons plans d’heures creuses.</>
            ) : (
              <><b>Pas de site web ?</b> Votre vitrine gratuite en 5 minutes : prestations, réservation en ligne, bons plans.</>
            )}
          </span>
          <span className="shrink-0 font-semibold text-green-text">{firstBiz ? 'Gérer ›' : 'Créer ›'}</span>
        </div>
      </Link>

      <div className="mx-auto max-w-page px-4">
        {/* Stories des bons plans : réduction en badge, entreprise et offre lisibles, « Voir tout ». */}
        {stories.length > 0 && (
          <section className="md:-mx-4 md:mt-8 md:rounded-3xl md:bg-gradient-to-br md:from-[#FFF4E6] md:to-[#FFE8CC] md:p-6">
            <div className="mt-4 flex items-end justify-between gap-3 md:mt-0">
              <div>
                <h2 className="font-display text-base font-bold md:text-3xl">🔥 Bons plans du jour</h2>
                <p className="hidden md:mt-1 md:block md:text-base md:text-ink/70">Les réductions à profiter aujourd’hui, avant qu’elles partent.</p>
              </div>
              <Link href="/bons-plans/" className="shrink-0 text-sm font-semibold text-green-text md:rounded-xl md:bg-green md:px-4 md:py-2.5 md:text-white"><span className="md:hidden">Voir tout →</span><span className="hidden md:inline">Voir tous les bons plans →</span></Link>
            </div>
            {/* Ordinateur : grandes cartes, réduction bien visible. */}
            <div className="mt-5 hidden gap-4 md:grid md:grid-cols-3 lg:grid-cols-4">
              {stories.slice(0, 4).map((s) => {
                const pct = s.price !== null && s.old_price ? Math.round((1 - s.price / s.old_price) * 100) : null;
                const left = daysLeft(s.ends_on);
                return (
                  <Link key={s.id} href={feedHref(s)} prefetch={false} onClick={(e) => { e.preventDefault(); setSwipe(deals.indexOf(s)); }} className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition hover:-translate-y-1 hover:shadow-float">
                    <div className={`relative h-36 bg-gradient-to-br ${GRADIENT[s.kind]}`}>
                      {s.image_url && <img src={s.image_url} alt="" loading="lazy" className="h-full w-full object-cover" />}
                      {pct ? <span className="absolute left-3 top-3 rounded-xl bg-white px-3 py-1.5 font-display text-2xl font-bold text-[#E8590C] shadow">-{pct} %</span> : null}
                      {s.kind === 'sponsored' && <span className="absolute right-3 top-3 rounded-full bg-sun px-2.5 py-1 text-xs font-bold text-navy">Sponsorisé</span>}
                      {left && <span className="absolute bottom-3 right-3 rounded-full bg-navy/80 px-2.5 py-1 text-xs font-semibold text-white">⏳ encore {left}</span>}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Avatar name={s.business.name} url={s.business.logo_url} size="h-6 w-6 text-[9px]" />
                        <span className="truncate font-semibold">{s.business.name}</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold leading-snug">{s.title}</h3>
                      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                        <span className="flex min-w-0 flex-col leading-tight">
                          {formatPrice(s.price) && <b className="whitespace-nowrap font-display text-xl">{formatPrice(s.price)}</b>}
                          {s.old_price ? <s className="whitespace-nowrap text-sm text-muted">{formatPrice(s.old_price)}</s> : null}
                        </span>
                        <span className="shrink-0 whitespace-nowrap rounded-lg bg-green px-3 py-2 text-sm font-bold text-white group-hover:brightness-110">J’en profite</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 pt-3 [scrollbar-width:none] md:hidden">
              {stories.map((s) => {
                const pct = s.price !== null && s.old_price ? Math.round((1 - s.price / s.old_price) * 100) : null;
                return (
                  <Link key={s.id} href={feedHref(s)} prefetch={false} onClick={(e) => { e.preventDefault(); setSwipe(deals.indexOf(s)); }} className="w-[88px] shrink-0 text-center" title={`${s.business.name} : ${s.title}`}>
                    <span className="relative inline-block rounded-full bg-gradient-to-tr from-green via-sun to-green p-[3px]">
                      <span className="block rounded-full border-[3px] border-white">
                        <Avatar name={s.business.name} url={s.business.logo_url} size="h-16 w-16 text-base !rounded-full" />
                      </span>
                      <span className={`absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold ${s.kind === 'sponsored' ? 'bg-sun text-navy' : 'bg-green text-white'}`}>
                        {pct ? `-${pct} %` : s.kind === 'sponsored' ? 'Pub' : 'Offre'}
                      </span>
                    </span>
                    <span className="mt-2 block truncate text-xs font-semibold">{s.business.name}</span>
                    <span className="block truncate text-[11px] text-muted">{s.title.replace(/^-?\d+\s?%\s?(sur\s)?/i, '') || s.title}</span>
                  </Link>
                );
              })}
              <Link href="/bons-plans/" className="flex w-[88px] shrink-0 flex-col items-center text-center">
                <span className="grid h-[76px] w-[76px] place-items-center rounded-full border-2 border-dashed border-green text-2xl text-green">→</span>
                <span className="mt-2 text-xs font-semibold text-green-text">Voir tout</span>
              </Link>
            </div>
          </section>
        )}

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mt-6">
          {[
            ['/', 'Pour vous', true],
            ['/bons-plans/', 'Bons plans', false],
            ['/tout/?type=offer', 'Services', false],
            ['/explorer/?type=coach', 'Coachs', false],
            ['/explorer/', 'Entreprises', false],
            ['/tout/', 'Voir tout 🗺️', false],
          ].map(([href, label, on]) => (
            <Link key={label as string} href={href as string} className="cx-chip shrink-0" aria-pressed={on as boolean}>
              {label as string}
            </Link>
          ))}
        </div>

        <div className="mb-3 mt-4 flex items-end justify-between">
          <div>
            <h2 className="font-display text-xl font-bold md:text-2xl">✨ Services et bons plans</h2>
            <p className="text-xs text-muted md:text-sm">Services sponsorisés et bons plans d’abord, puis les services des pros près de chez vous.</p>
          </div>
          <Link href="/tout/" className="shrink-0 text-sm font-semibold text-green-text">
            Voir tout →
          </Link>
        </div>

        {error && <p className="rounded-2xl bg-soft p-6 text-center text-muted">Le fil est momentanément indisponible. Réessayez dans un instant.</p>}
        {items === null && !error && (
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="h-72 animate-pulse rounded-2xl bg-soft" />
            ))}
          </div>
        )}
        {items && items.length === 0 && <p className="rounded-2xl bg-soft p-6 text-center text-muted">Pas encore de service dans votre ville. Revenez bientôt !</p>}
        {items && items.length > 0 && (
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
            {sorted.slice(0, 24).map((i) => (
              <FeedCard key={i.id} i={i} from={geo.pos} onOpen={i.kind === 'deal' || i.kind === 'sponsored' ? () => setSwipe(deals.indexOf(i)) : undefined} />
            ))}
          </div>
        )}

        <div className="my-8">
          <Link href={proHref} className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-sun to-[#FFA94D] p-5">
            <span className="text-4xl">🏪</span>
            <span className="flex-1">
              <b className="font-display text-lg">Vous êtes un pro ?</b>
              <span className="block text-sm">{firstBiz ? 'Gérez votre vitrine : prestations, horaires, bons plans, clients.' : 'Pas de site web ? Votre vitrine gratuite en 5 minutes : prestations, réservation en ligne, bons plans d’heures creuses.'}</span>
            </span>
          </Link>
        </div>
      </div>
      {swipe !== null && <DealSwiper deals={deals} start={swipe} onClose={() => setSwipe(null)} />}
    </>
  );
}
