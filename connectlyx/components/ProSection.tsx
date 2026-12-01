import Link from 'next/link';
import { LogoMark } from '@/components/Chrome';
import { PRO_URL } from '@/lib/api';

/*
 * « Belya pour les professionnels » : l'application des pros présentée comme un
 * produit Belya (agenda, vitrine, rappels), avec un aperçu dessiné en HTML.
 * Le logiciel est ClientlyX, mentionné discrètement (« propulsé par »).
 */

const POINTS: [string, string, string][] = [
  ['📅', 'Agenda en ligne 24 h/24', 'Vos clients réservent seuls un créneau libre, avec l’intervenant de leur choix.'],
  ['🔔', 'Rappels WhatsApp', 'Confirmation et rappel la veille envoyés pour vous : moins de rendez-vous oubliés.'],
  ['🏪', 'Votre vitrine sur Belya', 'Prestations, prix, photos et bons plans, visibles par toute la ville.'],
  ['🔥', 'Heures creuses remplies', 'Belya repère vos creux et propose le bon plan à publier.'],
  ['🤖', 'Assistant IA', 'Il répond à vos clients et les pousse à réserver, même la nuit.'],
  ['👥', 'Fiches clients', 'Historique, préférences, fidélité : chaque client connu et relancé.'],
];

const START = ['Vitrine gratuite', 'Sans engagement', 'Prêt en 5 minutes', 'Carte digitale offerte'];

type Rdv = { col: number; top: number; h: number; time: string; who: string; what: string; tone: string };
const RDV: Rdv[] = [
  { col: 0, top: 0, h: 2, time: '9:00 - 10:00', who: 'Aïcha M.', what: 'Tresses', tone: 'bg-[#BBDEFB] text-[#0D2B4E]' },
  { col: 1, top: 0, h: 2, time: '9:00 - 10:00', who: 'Marc O.', what: 'Coupe et barbe', tone: 'bg-[#FFE7A3] text-[#5C4100]' },
  { col: 2, top: 1, h: 2, time: '9:30 - 10:30', who: 'Grâce N.', what: 'Massage', tone: 'bg-[#B9F0E1] text-[#0B4F43]' },
  { col: 1, top: 3, h: 2, time: '10:30 - 11:30', who: 'Kevin A.', what: 'Coaching', tone: 'bg-[#B9F0E1] text-[#0B4F43]' },
  { col: 0, top: 4, h: 2, time: '11:00 - 12:00', who: 'Sarah E.', what: 'Ongles', tone: 'bg-[#FFE7A3] text-[#5C4100]' },
  { col: 2, top: 4, h: 2, time: '11:00 - 12:00', who: 'Paul M.', what: 'Séance photo', tone: 'bg-[#BBDEFB] text-[#0D2B4E]' },
];
const STAFF = [['A', 'Awa', 'bg-[#1E88E5]'], ['J', 'Junior', 'bg-[#FFC93C] text-navy'], ['N', 'Nadia', 'bg-[#22B8A0]']];

function AgendaMock() {
  return (
    <div className="relative">
      {/* Écran d'ordinateur : agenda du jour par intervenant. */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-float">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <LogoMark className="h-6 w-6" />
          <b className="font-display">Belya</b>
          <span className="ml-1 rounded-full bg-green-soft px-2 py-0.5 text-[11px] font-semibold text-green-text">Pro</span>
          <span className="ml-auto rounded-lg border border-line px-2.5 py-1 text-xs font-semibold">Aujourd’hui</span>
          <span className="hidden text-xs font-semibold text-muted sm:inline">mardi 15 décembre</span>
        </div>
        <div className="flex">
          <div className="hidden w-11 shrink-0 flex-col items-center gap-4 bg-navy py-4 text-white/70 sm:flex" aria-hidden>
            {['M3 11l9-7 9 7v9H3z', 'M4 5h16v15H4zM4 9h16M9 3v4M15 3v4', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14s1.5 2 4 2 4-2 4-2', 'M4 5h16v11H8l-4 4z'].map((d) => (
              <svg key={d} viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d={d} /></svg>
            ))}
          </div>
          <div className="min-w-0 flex-1 p-3">
            <div className="grid grid-cols-[34px_repeat(3,minmax(0,1fr))] gap-x-2">
              <span />
              {STAFF.map(([l, n, c]) => (
                <span key={n} className="flex flex-col items-center gap-1 pb-2">
                  <span className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-white ${c}`}>{l}</span>
                  <span className="text-[11px] font-semibold text-muted">{n}</span>
                </span>
              ))}
            </div>
            <div className="relative grid grid-cols-[34px_repeat(3,minmax(0,1fr))] gap-x-2" style={{ gridTemplateRows: 'repeat(6, 34px)' }}>
              {['9:00', '', '10:00', '', '11:00', ''].map((t, r) => (
                <span key={r} className="border-t border-line pt-0.5 text-[10px] font-semibold text-muted" style={{ gridColumn: 1, gridRow: r + 1 }}>{t}</span>
              ))}
              {[0, 1, 2].map((c) => [0, 1, 2, 3, 4, 5].map((r) => <span key={`${c}${r}`} className="border-t border-line" style={{ gridColumn: c + 2, gridRow: r + 1 }} />))}
              {RDV.map((a) => (
                <span key={a.who} className={`z-10 m-0.5 overflow-hidden rounded-lg px-2 py-1 text-[10.5px] leading-tight ${a.tone}`} style={{ gridColumn: a.col + 2, gridRow: `${a.top + 1} / span ${a.h}` }}>
                  {a.time}<b className="block truncate text-[11.5px]">{a.who}</b><span className="block truncate">{a.what}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Téléphone : la vitrine vue par le client. */}
      <div className="absolute -bottom-10 -left-6 hidden w-48 overflow-hidden rounded-[26px] border-[6px] border-navy bg-white shadow-float md:block">
        <div className="h-24 bg-gradient-to-br from-[#1E88E5] to-[#FFC93C]" />
        <div className="space-y-1.5 p-3">
          <b className="block font-display text-sm leading-tight">Salon Kalia Beauté</b>
          <span className="block text-[11px] text-muted">★★★★★ · Libreville, Louis</span>
          <span className="block text-[11px] text-muted">Ouvert · 9 h - 19 h</span>
          <span className="mt-1 block rounded-lg bg-green py-1.5 text-center text-[11px] font-semibold text-white">Réserver</span>
        </div>
      </div>
    </div>
  );
}

export function ProSection({ proHref, hasBusiness }: { proHref: string; hasBusiness: boolean }) {
  return (
    <section className="mt-12 overflow-hidden bg-gradient-to-br from-white via-[#EAF4FD] to-[#FFF6D9]">
      <div className="mx-auto grid max-w-page items-center gap-12 px-4 py-14 md:py-20 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-green-text">Belya Pro</p>
          <h2 className="mt-2 text-balance font-display text-4xl font-bold leading-[1.05] text-ink md:text-6xl">Belya pour les professionnels</h2>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Salons, instituts, spas, coachs et studios : votre agenda, votre vitrine et vos clients au même endroit. Vos clients réservent seuls, les rappels partent tout seuls et vos heures creuses se remplissent.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={proHref} className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 font-semibold text-white transition hover:bg-navy-deep">
              {hasBusiness ? 'Gérer mon espace' : 'Créer mon espace gratuit'} <span aria-hidden>→</span>
            </Link>
            <a href={`${PRO_URL}/?utm_source=belya&utm_medium=accueil`} className="inline-flex items-center rounded-full px-6 py-3.5 font-semibold text-ink ring-1 ring-ink/20 transition hover:bg-white">
              Demander une démo
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            {START.map((t) => <li key={t} className="flex items-center gap-1.5"><span className="font-bold text-green" aria-hidden>✓</span>{t}</li>)}
          </ul>
        </div>
        <AgendaMock />
      </div>

      <div className="mx-auto max-w-page px-4 pb-14 md:pt-6">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POINTS.map(([icon, t1, t2]) => (
            <li key={t1} className="flex gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-green-soft text-xl" aria-hidden>{icon}</span>
              <span className="min-w-0">
                <b className="block font-display text-lg leading-snug">{t1}</b>
                <span className="mt-1 block text-sm text-muted">{t2}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-xs text-muted">Belya Pro est propulsé par ClientlyX, de Mercure Solutions.</p>
      </div>
    </section>
  );
}
