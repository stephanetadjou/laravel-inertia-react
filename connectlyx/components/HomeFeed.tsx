'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { DealSwiper } from '@/components/DealSwiper';
import { HomeSearch } from '@/components/HomeSearch';
import { type Business, type FeedItem, KIND_LABEL, PRO_URL, feedHref, formatPrice, getFeed, listBusinesses, sectorCover, track } from '@/lib/api';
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
  { key: 'eclat', icon: '🌸', label: 'Éclat', text: 'Être beau ou belle', img: '/images/secteurs/beaute.jpg', tint: 'bg-[#FCE7F1]' },
  { key: 'energie', icon: '🏃', label: 'Énergie', text: 'Être en forme', img: '/images/secteurs/sport.jpg', tint: 'bg-[#E6F0FD]' },
  { key: 'vitalite', icon: '💚', label: 'Vitalité', text: 'Être en bonne santé', img: '/images/secteurs/sante.jpg', tint: 'bg-[#E3F6EC]' },
  { key: 'image', icon: '⭐', label: 'Image', text: 'Être vu dans sa ville', img: '/images/secteurs/pro.jpg', tint: 'bg-[#FFF1DC]' },
];
const TRUST: [string, string, string][] = [
  ['🛡️', 'Pros vérifiés', 'Numéro WhatsApp contrôlé'],
  ['📅', 'Réservation en ligne', 'Un créneau libre en 2 clics'],
  ['🏷️', 'Bons plans', 'Moins cher aux heures creuses'],
  ['📍', 'Près de chez vous', 'Par ville et par quartier'],
];
const PRO_POINTS: [string, string, string][] = [
  ['🏪', 'Vitrine gratuite', 'Prête en 5 minutes, sans site web.'],
  ['📅', 'Réservations', 'Vos créneaux libres réservés en ligne.'],
  ['🔥', 'Heures creuses', 'Un bon plan publié remplit votre agenda.'],
  ['💬', 'Suivi client ClientlyX', 'Fiches, rappels WhatsApp, fidélité.'],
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
  const [biz, setBiz] = useState<Business[]>([]);
  useEffect(() => {
    listBusinesses({ country: 'GA' }).then((r) => setBiz(r.businesses)).catch(() => {});
  }, []);
  const top = [...biz].sort((x, y) => Number(!!y.featured) - Number(!!x.featured) || y.services_count - x.services_count).slice(0, 10);
  const cityLinks = [...new Set(biz.flatMap((b) => b.cities))].sort();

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
      {/* Accueil : le slogan, la recherche en trois parties, puis les 4 univers. */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6F1FB] via-white to-white">
        <div className="mx-auto grid max-w-page items-center gap-8 px-4 pb-6 pt-6 xl:grid-cols-[1.15fr_0.85fr] md:pb-10 md:pt-14">
          <div className="min-w-0">
            <p className="text-xs font-medium text-blue md:text-sm">
              {geo.pos ? `📍 Près de vous${geo.zone ? ` · ${geo.zone}` : ''}` : '📍 Libreville'}{visits ? ` · ${visits} visites aujourd’hui` : ''}
              {geo.pos && <Link href="/explorer/" className="ml-2 underline decoration-blue/30 underline-offset-2">changer de zone</Link>}
            </p>
            <h1 className="mt-2 text-balance font-display text-[2.1rem] font-extrabold leading-[1.05] tracking-tight text-ink md:text-[3.6rem]">
              Votre meilleure version <span className="text-[#E9A100]">commence quand vous prenez soin de vous</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-ink/80 md:text-lg">
              <b className="font-semibold text-ink">Beauté, forme, santé, image</b> : les pros et les coachs près de chez vous, avec leurs prix, leurs créneaux libres et leurs bons plans.
            </p>
            <HomeSearch biz={biz} />
          </div>
          <div className="relative hidden xl:block">
            <div className="absolute -right-12 -top-8 h-[112%] w-[112%] rounded-full border-[18px] border-sun/80 [clip-path:inset(0_0_50%_40%)]" aria-hidden />
            <img src="/images/secteurs/beaute.jpg" alt="Une cliente après un soin" className="relative aspect-[4/5] w-full rounded-[2.5rem] object-cover shadow-float" />
          </div>
        </div>

        <div className="mx-auto max-w-page px-4 pb-8">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {UNIVERSES.map((u) => (
              <li key={u.key}>
                <Link href={`/explorer/?activite=${u.key}`} className={`group flex h-full flex-col overflow-hidden rounded-3xl ${u.tint} ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-float`}>
                  <span className="relative block aspect-[16/10]">
                    <span className="block h-full overflow-hidden"><img src={u.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></span>
                    <span className="absolute -bottom-5 left-4 grid h-11 w-11 place-items-center rounded-full bg-white text-xl shadow-card md:h-14 md:w-14 md:text-2xl">{u.icon}</span>
                  </span>
                  <span className="flex flex-1 items-end justify-between gap-2 p-4 pt-7">
                    <span className="min-w-0">
                      <b className="block font-display text-lg font-bold text-ink md:text-2xl">{u.label}</b>
                      <span className="block text-xs text-ink/75 md:text-sm">{u.text}</span>
                    </span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/80 text-ink transition group-hover:bg-navy group-hover:text-white" aria-hidden>→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-5 text-xs text-ink/80 md:grid-cols-4 md:text-sm">
            {TRUST.map(([icon, t1, t2]) => (
              <li key={t1} className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-soft text-base">{icon}</span>
                <span><b className="block font-semibold text-ink">{t1}</b>{t2}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pros à la une : vitrines mises en avant d'abord. */}
      {top.length > 0 && (
        <section className="mx-auto max-w-page px-4 pt-4 md:pt-8">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold md:text-3xl">Pros à la une</h2>
              <p className="text-sm text-muted">Une sélection de professionnels près de chez vous.</p>
            </div>
            <Link href="/explorer/?tri=top" className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-blue ring-1 ring-blue/30 hover:bg-blue-soft">Voir tous les pros →</Link>
          </div>
          <div className="-mx-4 mt-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
            {top.map((b) => (
              <Link key={b.slug} href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} prefetch={false} className="group w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line transition hover:-translate-y-0.5 md:w-[270px]">
                <span className="relative block aspect-[4/3] overflow-hidden bg-blue-soft">
                  <img src={sectorCover(b.univers ?? b.sector)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  {b.featured && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink">À la une</span>}
                  {b.bookable && <span className="absolute bottom-3 left-3 rounded-full bg-navy/85 px-2.5 py-1 text-xs font-semibold text-white">Réservation en ligne</span>}
                </span>
                <span className="flex items-center gap-3 p-3.5">
                  <Avatar name={b.name} url={b.logo_url} size="h-9 w-9 text-[10px]" />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm font-semibold">{b.name}</b>
                    <span className="block truncate text-xs text-muted">{b.sector_label} · {b.cities[0] ?? ''}</span>
                  </span>
                </span>
                {formatPrice(b.price_from) && <span className="block border-t border-line px-3.5 py-2.5 text-xs text-muted">À partir de <b className="text-sm text-ink">{formatPrice(b.price_from)}</b></span>}
              </Link>
            ))}
          </div>
        </section>
      )}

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

      </div>

      {/* Pour les pros : vitrine gratuite sur ConnectlyX, suivi des clients dans ClientlyX. */}
      <section className="mt-12 bg-navy text-white">
        <div className="mx-auto grid max-w-page items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-sun">Pour les professionnels</p>
            <h2 className="mt-2 text-balance font-display text-3xl font-bold leading-tight md:text-5xl">Faites grandir votre activité avec ConnectlyX et ClientlyX</h2>
            <p className="mt-4 max-w-lg text-white/80 md:text-lg">
              Votre vitrine sur ConnectlyX est gratuite : prestations, prix, réservation en ligne et bons plans pour vos heures creuses. Avec ClientlyX, vous suivez ensuite chaque client : fiche, rappels WhatsApp, fidélité et rapport du soir.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={proHref} className="rounded-full bg-sun px-5 py-3 text-sm font-semibold text-navy transition hover:brightness-95">{firstBiz ? 'Gérer ma vitrine' : 'Créer ma vitrine gratuite'}</Link>
              <a href={`${PRO_URL}/?utm_source=connectlyx&utm_medium=accueil`} className="rounded-full px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10">Découvrir ClientlyX →</a>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {PRO_POINTS.map(([icon, t1, t2]) => (
              <li key={t1} className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                <span className="text-2xl">{icon}</span>
                <b className="mt-3 block font-display text-lg">{t1}</b>
                <span className="mt-1 block text-sm text-white/70">{t2}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recherche par ville et par univers. */}
      {cityLinks.length > 0 && (
        <section className="mx-auto max-w-page px-4 py-10">
          <h2 className="font-display text-xl font-bold md:text-2xl">Recherchez par ville</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
            {cityLinks.slice(0, 4).map((c) => (
              <div key={c}>
                <b className="text-sm">{c}</b>
                <ul className="mt-2 space-y-1.5 text-sm text-muted">
                  {UNIVERSES.map((u) => (
                    <li key={u.key}><Link href={`/explorer/?ville=${encodeURIComponent(c)}&activite=${u.key}`} className="hover:text-blue hover:underline">{u.label} à {c}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
      {swipe !== null && <DealSwiper deals={deals} start={swipe} onClose={() => setSwipe(null)} />}
    </>
  );
}
