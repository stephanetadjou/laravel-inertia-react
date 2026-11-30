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


/** Les 4 univers de ConnectlyX : photo, message de réservation et 4 métiers phares. */
const UNIVERSES = [
  { key: 'eclat', label: 'Éclat', text: 'Réservez vos soins beauté', img: '/images/accueil/hero.jpg', flip: true, pos: '30% 30%',
    shade: 'from-[#C2187A]/95 via-[#E64BA0]/60 to-transparent', dot: 'bg-[#E0218A]',
    icon: 'M12 20c-4 0-7-3-7-6 2 0 4 1 5 2-1-3 0-7 2-9 2 2 3 6 2 9 1-1 3-2 5-2 0 3-3 6-7 6Z',
    metiers: [['Coiffure', 'Coiffure'], ['Ongles', 'Manucure'], ['Maquillage', 'Maquillage'], ['Cils et sourcils', 'Cils']] },
  { key: 'energie', label: 'Énergie', text: 'Réservez votre séance de sport', img: '/images/accueil/photos/energie.jpg', flip: false, pos: '70% 30%',
    shade: 'from-[#178A2E]/95 via-[#2FB344]/55 to-transparent', dot: 'bg-[#22B33A]',
    icon: 'M13 4a1.5 1.5 0 1 0 0-.01M10 21l2-6 3 2v4M7 12l3-3 4 1 2 3h3M9 9l-2 4',
    metiers: [['Salle de sport', 'Salle de sport'], ['Coach sportif', 'Coach'], ['Danse', 'Danse'], ['Yoga', 'Yoga']] },
  { key: 'vitalite', label: 'Vitalité', text: 'Réservez votre consultation', img: '/images/accueil/photos/vitalite.jpg', flip: false, pos: '65% 25%',
    shade: 'from-[#0B5FC4]/95 via-[#2B86E8]/55 to-transparent', dot: 'bg-[#1877E6]',
    icon: 'M20 8.5C20 5.5 17.8 4 15.8 4c-1.7 0-3 1-3.8 2.2C11.2 5 9.9 4 8.2 4 6.2 4 4 5.5 4 8.5 4 13 12 20 12 20s8-7 8-11.5ZM4.5 12h4l1.5-2.5 2 5 1.5-2.5h6',
    metiers: [['Massage et spa', 'Massage'], ['Kiné', 'Kiné'], ['Dentiste', 'dentaire'], ['Nutrition', 'Nutrition']] },
  { key: 'image', label: 'Image', text: 'Réservez votre shooting photo', img: '/images/accueil/photos/image.jpg', flip: false, pos: '70% 25%',
    shade: 'from-[#D9680A]/95 via-[#F59F1A]/55 to-transparent', dot: 'bg-[#F28C0F]',
    icon: 'm12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7Z',
    metiers: [['Photographe', 'Photo'], ['Vidéaste', 'Vidéo'], ['Contenu réseaux', 'contenu'], ['Styliste', 'Styliste']] },
] as const;
const TRUST: [string, string, string][] = [
  ['🛡️', 'Pros vérifiés', 'Numéro WhatsApp contrôlé'],
  ['📅', 'Réservation en ligne', 'Un créneau libre en 2 clics'],
  ['🏷️', 'Bons plans', 'Moins cher aux heures creuses'],
  ['📍', 'Près de chez vous', 'Par ville et par quartier'],
];
const PRO_POINTS: [string, string, string][] = [
  ['🏪', 'Votre vitrine en 5 minutes', 'Prestations, prix et horaires en ligne, sans site web.'],
  ['📅', 'Réservations 24 h/24', 'Vos clients choisissent un créneau libre, même la nuit.'],
  ['🔔', 'Rappels WhatsApp', 'Confirmation et rappel la veille envoyés pour vous : moins d’oublis.'],
  ['🤖', 'Assistant IA', 'Il répond aux questions de vos clients et les pousse à réserver.'],
  ['🔥', 'Heures creuses remplies', '« Vérifier mon planning » repère vos creux et propose le bon plan à publier.'],
  ['🪪', 'Carte digitale offerte', 'Un QR code qui ouvre votre vitrine et la prise de RDV.'],
];
const PRO_START: string[] = ['Vitrine gratuite', '1 carte digitale offerte', 'Sans engagement', 'Prêt en 5 minutes'];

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
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6F1FB] to-white">
        <div className="relative mx-auto max-w-page px-4 pb-6 pt-8 md:pb-12 md:pt-20">
          <div className="min-w-0">
            <p className="text-xs font-medium text-blue md:text-sm">
              {geo.pos ? `📍 Près de vous${geo.zone ? ` · ${geo.zone}` : ''}` : '📍 Libreville'}{visits ? ` · ${visits} visites aujourd’hui` : ''}
              {geo.pos && <Link href="/explorer/" className="ml-2 underline decoration-blue/30 underline-offset-2">changer de zone</Link>}
            </p>
            <h1 className="mt-2 text-balance font-display text-[2.4rem] font-extrabold leading-[1.05] tracking-tight text-ink md:text-[4rem] lg:text-[4.6rem]">
              Réservez un <span className="text-[#E9A100]">professionnel</span>
            </h1>
            <p className="mt-3 text-base text-ink/75 md:text-lg">
              Votre meilleure version commence quand vous prenez soin de vous. Nos experts sont disponibles pour votre bien-être.
            </p>
            <HomeSearch biz={biz} />
          </div>
        </div>

        <div className="relative mx-auto max-w-page px-4 pb-8">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5">
            {UNIVERSES.map((u) => (
              <li key={u.key} className="group relative aspect-[4/3] overflow-hidden rounded-3xl shadow-card ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-float sm:aspect-[760/504]">
                <img src={u.img} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] ${u.flip ? '-scale-x-100' : ''}`} style={{ objectPosition: u.pos }} />
                <span className={`absolute inset-0 bg-gradient-to-r ${u.shade}`} aria-hidden />
                <div className="relative flex h-full max-w-[72%] flex-col p-5 text-white md:max-w-[62%] md:p-7">
                  <span className={`grid h-12 w-12 place-items-center rounded-full ${u.dot} shadow-lg md:h-16 md:w-16`} aria-hidden>
                    <svg viewBox="0 0 24 24" className="h-6 w-6 md:h-8 md:w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={u.icon} /></svg>
                  </span>
                  <Link href={`/explorer/?activite=${u.key}`} className="mt-3 after:absolute after:inset-0 md:mt-4">
                    <h3 className="font-display text-3xl font-extrabold leading-none drop-shadow md:text-5xl">{u.label}</h3>
                    <p className="mt-2 text-base font-semibold drop-shadow md:text-xl">{u.text}</p>
                  </Link>
                  <ul className="relative mt-auto flex flex-wrap gap-1.5 pt-3">
                    {u.metiers.map(([label, q]) => (
                      <li key={label}>
                        <Link href={`/explorer/?activite=${u.key}&q=${encodeURIComponent(q)}`} className="block rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink transition hover:bg-white md:text-sm">{label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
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
                  <img src={b.cover_url || sectorCover(b.univers ?? b.sector)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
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

      {/* Pour les professionnels : les avantages concrets dès l'inscription. */}
      <section className="mt-12 bg-navy text-white">
        <div className="mx-auto max-w-page px-4 py-12 md:py-16">
          <div className="grid items-end gap-6 md:grid-cols-[1.1fr_0.9fr]">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-sun">Pour les professionnels</p>
              <h2 className="mt-2 text-balance font-display text-3xl font-bold leading-tight md:text-5xl">Vos clients réservent seuls. ClientlyX s’occupe du reste.</h2>
            </div>
            <p className="text-white/80 md:text-lg">
              Coiffure, coaching, massage, photo : en 5 minutes, votre activité est visible et réservable. Les rappels partent tout seuls et vos heures creuses se remplissent.
            </p>
          </div>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PRO_POINTS.map(([icon, t1, t2]) => (
              <li key={t1} className="flex gap-4 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-xl" aria-hidden>{icon}</span>
                <span className="min-w-0">
                  <b className="block font-display text-lg leading-snug">{t1}</b>
                  <span className="mt-1 block text-sm text-white/70">{t2}</span>
                </span>
              </li>
            ))}
          </ul>

          {/* Coachs et petites structures : l'essentiel sans le logiciel complet. */}
          <div className="mt-4 rounded-2xl bg-sun/10 p-5 ring-1 ring-sun/30 md:flex md:items-center md:gap-6">
            <span className="text-2xl" aria-hidden>🧑‍🏫</span>
            <p className="mt-2 text-sm text-white/85 md:mt-0 md:text-base">
              <b className="text-sun">Coach ou petite structure ?</b> Dans votre compte, suivez les rendez-vous et le parcours de chaque client, et relancez-les par la messagerie du site. Le logiciel complet ClientlyX, quand vous en aurez besoin.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/80">
              {PRO_START.map((t) => <li key={t} className="flex items-center gap-1.5"><span className="text-sun" aria-hidden>✓</span>{t}</li>)}
            </ul>
            <div className="flex flex-wrap gap-3">
              <Link href={proHref} className="rounded-full bg-sun px-6 py-3 text-sm font-semibold text-navy transition hover:brightness-95">{firstBiz ? 'Gérer ma vitrine' : 'Créer ma vitrine gratuite'}</Link>
              <a href={`${PRO_URL}/?utm_source=connectlyx&utm_medium=accueil`} className="rounded-full px-6 py-3 text-sm font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10">Découvrir ClientlyX →</a>
            </div>
          </div>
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
