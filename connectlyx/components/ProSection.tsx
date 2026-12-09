import Link from 'next/link';
import { LAUNCH_OFFER } from '@/components/pro/LaunchOffer';
import { LogoMark } from '@/components/Chrome';
import { PRO_URL } from '@/lib/api';

/*
 * « Belyah pour les professionnels » : l'application des pros présentée comme un
 * produit Belyah (agenda, vitrine, rappels), avec un aperçu dessiné en HTML.
 * Le logiciel est ClientlyX, mentionné discrètement (« propulsé par »).
 */

const POINTS: [string, string, string][] = [
  ['📅', 'Agenda en ligne 24 h/24', 'Vos clients réservent seuls un créneau libre, avec l’intervenant de leur choix.'],
  ['🔔', 'Rappels WhatsApp', 'Confirmation et rappel la veille envoyés pour vous : moins de rendez-vous oubliés.'],
  ['🏪', 'Votre vitrine sur Belyah', 'Prestations, prix, photos et bons plans, visibles par toute la ville.'],
  ['🔥', 'Heures creuses remplies', 'Belyah repère vos creux et propose le bon plan à publier.'],
  ['🤖', 'Assistant IA', 'Il répond à vos clients et les pousse à réserver, même la nuit.'],
  ['👥', 'Fiches clients', 'Historique, préférences, fidélité : chaque client connu et relancé.'],
];

const START = ['Vitrine gratuite', 'Sans engagement', 'Prêt en 5 minutes', 'Carte digitale offerte'];

type Rdv = { col: number; top: number; h: number; time: string; who: string; what: string; tone: string };
const RDV: Rdv[] = [
  { col: 0, top: 0, h: 2, time: '9:00 - 10:00', who: 'Aïcha M.', what: 'Tresses', tone: 'bg-[#BFE5DF] text-[#0F3D3E]' },
  { col: 1, top: 0, h: 2, time: '9:00 - 10:00', who: 'Marc O.', what: 'Coupe et barbe', tone: 'bg-[#FFE7A3] text-[#5C4100]' },
  { col: 2, top: 1, h: 2, time: '9:30 - 10:30', who: 'Grâce N.', what: 'Massage', tone: 'bg-[#B9F0E1] text-[#0B4F43]' },
  { col: 1, top: 3, h: 2, time: '10:30 - 11:30', who: 'Kevin A.', what: 'Coaching', tone: 'bg-[#B9F0E1] text-[#0B4F43]' },
  { col: 0, top: 4, h: 2, time: '11:00 - 12:00', who: 'Sarah E.', what: 'Ongles', tone: 'bg-[#FFE7A3] text-[#5C4100]' },
  { col: 2, top: 4, h: 2, time: '11:00 - 12:00', who: 'Paul M.', what: 'Séance photo', tone: 'bg-[#BFE5DF] text-[#0F3D3E]' },
];
const STAFF = [['A', 'Awa', 'bg-[#16807A]'], ['J', 'Junior', 'bg-[#F5B400]'], ['N', 'Nadia', 'bg-[#22B8A0]']];

const HEX = { clipPath: 'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0 50%)' };
const RAIL: [string, string][] = [
  ['bg-[#16807A]', 'M3 11l9-7 9 7v9H3z'],
  ['bg-[#22B8A0]', 'M4 5h16v15H4zM4 9h16M9 3v4M15 3v4'],
  ['bg-[#E8C07D]', 'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 21a7 7 0 0 1 14 0'],
  ['bg-[#7C8CF8]', 'M4 5h16v11H8l-4 4z'],
  ['bg-[#F06292]', 'M5 20V10M12 20V4M19 20v-7'],
];
const NAV: [string, string][] = [
  ['Accueil', 'M3 11l9-7 9 7v9H3z'],
  ['Agenda', 'M4 5h16v15H4zM4 9h16M9 3v4M15 3v4'],
  ['Clients', 'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 21a7 7 0 0 1 14 0'],
  ['Messages', 'M4 5h16v11H8l-4 4z'],
];

function Hex({ d, className, size = 'h-9 w-9' }: { d: string; className: string; size?: string }) {
  return (
    <span className={`grid place-items-center ${size} ${className}`} style={HEX}>
      <svg viewBox="0 0 24 24" className="h-[45%] w-[45%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>
    </span>
  );
}

function AgendaMock() {
  return (
    <div className="relative md:pl-40">
      {/* Écran d'ordinateur : agenda du jour, rail d'applications en hexagones (comme ClientlyX). */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-float">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <LogoMark className="h-7 w-7" />
          <b className="font-display text-lg">Belyah</b>
          <span className="ml-1 rounded-full bg-green-soft px-2 py-0.5 text-[11px] font-semibold text-green-text">Pro</span>
          <span className="ml-auto rounded-lg border border-line px-2.5 py-1 text-xs font-semibold">Aujourd’hui</span>
          <span className="hidden text-xs font-semibold text-muted sm:inline">mardi 15 décembre</span>
        </div>
        <div className="flex">
          <div className="hidden w-16 shrink-0 flex-col items-center gap-3 bg-navy py-4 text-white sm:flex" aria-hidden>
            {RAIL.map(([c, d], i) => <Hex key={d} d={d} className={`${c} ${i === 1 ? 'ring-0 scale-110' : 'opacity-90'} ${c.includes('FFC93C') ? 'text-navy' : 'text-white'}`} size="h-10 w-11" />)}
          </div>
          <div className="min-w-0 flex-1 p-4">
            <div className="grid grid-cols-[40px_repeat(3,minmax(0,1fr))] gap-x-2">
              <span />
              {STAFF.map(([l, n, c]) => (
                <span key={n} className="flex flex-col items-center gap-1 pb-3">
                  <span className={`grid h-10 w-11 place-items-center text-sm font-bold text-white ${c}`} style={HEX}>{l}</span>
                  <span className="text-xs font-semibold text-muted">{n}</span>
                </span>
              ))}
            </div>
            <div className="relative grid grid-cols-[40px_repeat(3,minmax(0,1fr))] gap-x-2" style={{ gridTemplateRows: 'repeat(6, 46px)' }}>
              {['9:00', '', '10:00', '', '11:00', ''].map((t, r) => (
                <span key={r} className="border-t border-line pt-0.5 text-[11px] font-semibold text-muted" style={{ gridColumn: 1, gridRow: r + 1 }}>{t}</span>
              ))}
              {[0, 1, 2].map((c) => [0, 1, 2, 3, 4, 5].map((r) => <span key={`${c}${r}`} className="border-t border-line" style={{ gridColumn: c + 2, gridRow: r + 1 }} />))}
              {RDV.map((a) => (
                <span key={a.who} className={`z-10 m-0.5 overflow-hidden rounded-lg px-2.5 py-1.5 text-[11px] leading-tight ${a.tone}`} style={{ gridColumn: a.col + 2, gridRow: `${a.top + 1} / span ${a.h}` }}>
                  {a.time}<b className="block truncate text-[12.5px]">{a.who}</b><span className="block truncate">{a.what}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Téléphone : l'espace pro sur mobile, barre du bas en hexagones. */}
      <div className="absolute -bottom-12 left-0 hidden w-44 overflow-hidden rounded-[28px] border-[6px] border-navy bg-white shadow-float md:block">
        <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
          <LogoMark className="h-5 w-5" /><b className="text-xs">Ma journée</b><span className="ml-auto text-[10px] font-semibold text-green-text">3 RDV</span>
        </div>
        <div className="space-y-1.5 p-2.5">
          {RDV.slice(0, 3).map((a) => (
            <span key={a.who} className={`block rounded-lg px-2 py-1.5 text-[10px] leading-tight ${a.tone}`}>{a.time}<b className="block text-[11px]">{a.who}</b>{a.what}</span>
          ))}
        </div>
        <div className="flex items-end justify-around border-t border-line bg-white px-1 pb-2 pt-1.5">
          {NAV.slice(0, 2).map(([l, d], i) => (
            <span key={l} className="flex flex-col items-center gap-0.5"><Hex d={d} className={i === 1 ? 'bg-green text-white' : 'bg-soft text-muted'} size="h-7 w-8" /><span className="text-[8.5px] font-semibold text-muted">{l}</span></span>
          ))}
          <span className="-mt-3 flex flex-col items-center gap-0.5"><Hex d="M12 5v14M5 12h14" className="bg-sun text-navy" size="h-10 w-11" /><span className="text-[8.5px] font-semibold text-muted">Ajouter</span></span>
          {NAV.slice(2).map(([l, d]) => (
            <span key={l} className="flex flex-col items-center gap-0.5"><Hex d={d} className="bg-soft text-muted" size="h-7 w-8" /><span className="text-[8.5px] font-semibold text-muted">{l}</span></span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Vraies captures de l'espace pro (agenda), ordinateur et téléphone. */
export function AppShots() {
  return (
    <div className="relative md:pl-24 md:pb-10">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-float">
        <div className="flex items-center gap-1.5 border-b border-line bg-soft px-3 py-2" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF6159]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28C941]" />
          <span className="ml-3 truncate rounded-md bg-white px-3 py-0.5 text-[11px] text-muted">pro.belyah.com/agenda</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/pro/agenda-ordinateur.jpg" alt="L’agenda de Belyah Pro sur ordinateur : rendez-vous de la semaine et calendrier du mois" className="block w-full" loading="lazy" />
      </div>
      <div className="absolute bottom-0 left-0 hidden w-40 overflow-hidden rounded-[26px] border-[6px] border-[#0A2B2C] bg-white shadow-float ring-1 ring-white/20 md:block lg:w-44">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/pro/agenda-mobile.jpg" alt="Belyah Pro sur téléphone : les rendez-vous du jour et la barre de navigation en hexagones" className="block w-full" loading="lazy" />
      </div>
    </div>
  );
}

export function ProSection({ proHref, hasBusiness }: { proHref: string; hasBusiness: boolean }) {
  return (
    <section className="mt-12 overflow-hidden bg-navy text-white" style={{ backgroundImage: 'radial-gradient(90% 70% at 85% 10%, rgba(22,128,122,.35), transparent 60%), radial-gradient(60% 50% at 0% 100%, rgba(232,192,125,.12), transparent 60%)' }}>
      <div className="mx-auto grid max-w-page items-center gap-12 px-4 py-14 md:py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-sun">Belyah Pro · Pensé pour l’Afrique</p>
          <h2 className="mt-2 text-balance font-display text-4xl font-bold leading-[1.05] text-white md:text-6xl">Belyah pour les professionnels <span className="text-sun">africains</span></h2>
          <p className="mt-5 max-w-xl text-lg text-white/75">
            De Libreville à Douala, d’Abidjan à Dakar : salons, instituts, spas, coachs et studios gèrent leur agenda, leur vitrine et leurs clients au même endroit. Vos clients réservent seuls, les rappels partent sur WhatsApp, les paiements en espèces ou Mobile Money sont suivis, et vos heures creuses se remplissent.
          </p>
          {!hasBusiness && (
            <p className="mt-5 inline-flex flex-wrap items-center gap-3 rounded-full bg-sun/15 py-1.5 pl-4 pr-1.5 text-sm font-semibold text-sun">
              🎁 Offre de lancement : {LAUNCH_OFFER.text} pour les {LAUNCH_OFFER.seats} premiers pros.
              <Link href="/ajouter/" className="rounded-full bg-sun px-4 py-1.5 font-bold text-navy hover:brightness-95">J’en profite</Link>
            </p>
          )}
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={proHref} className="inline-flex items-center gap-2 rounded-full bg-sun px-6 py-3.5 font-semibold text-navy transition hover:brightness-95">
              {hasBusiness ? 'Gérer mon espace' : 'Créer mon espace gratuit'} <span aria-hidden>→</span>
            </Link>
            <a href={`${PRO_URL}/?utm_source=belya&utm_medium=accueil`} className="inline-flex items-center rounded-full px-6 py-3.5 font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10">
              Demander une démo
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/75">
            {START.map((t) => <li key={t} className="flex items-center gap-1.5"><span className="font-bold text-sun" aria-hidden>✓</span>{t}</li>)}
          </ul>
        </div>
        <AppShots />
      </div>

      <div className="mx-auto max-w-page px-4 pb-14 md:pt-6">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POINTS.map(([icon, t1, t2]) => (
            <li key={t1} className="flex gap-4 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-xl" aria-hidden>{icon}</span>
              <span className="min-w-0">
                <b className="block font-display text-lg leading-snug">{t1}</b>
                <span className="mt-1 block text-sm text-white/70">{t2}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-xs text-white/50">Belyah Pro est propulsé par ClientlyX, de Mercure Solutions.</p>
      </div>
    </section>
  );
}
