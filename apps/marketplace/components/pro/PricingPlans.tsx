'use client';

/*
 * Offres du site pro (lancement : 7 jours gratuits, 1er mois à 2 500 / 5 000 / 10 000 F), alignées sur le logiciel (Organization::PLANS : 9 900 / 24 900 / 49 900 FCFA par mois,
 * 99 000 / 249 000 / 499 000 FCFA par an, soit 2 mois offerts). Interrupteur Mensuel / Annuel.
 */
import Link from 'next/link';
import { useEffect, useState } from 'react';

const fmt = (n: number) => n.toLocaleString('fr-FR').replace(/ | /g, ' ');

const PLANS = [
  { name: 'Solo', launch: 2500, month: 9900, year: 99000, who: 'Indépendants, coachs, petits salons', cta: 'Essayer 7 jours gratuits', highlight: false,
    items: ['Vitrine sur Belyah et site web', 'Agenda et réservation en ligne 24 h/24', 'Rappels WhatsApp automatiques la veille', '300 messages WhatsApp inclus / mois', 'Assistant IA qui répond sur WhatsApp, 24 h/24 (numéro Belyah)', '300 réponses de l’assistant / mois', 'Votre propre numéro WhatsApp : connexion assistée, offerte aux premiers salons', 'Fiches clientes et actions du jour', '3 cartes digitales', '1 utilisateur'] },
  { name: 'Équipe', launch: 5000, month: 24900, year: 249000, who: 'Salons et instituts avec une équipe', cta: 'Essayer 7 jours gratuits', highlight: true,
    items: ['Tout Solo, plus :', 'Agenda de chaque intervenant', '1 000 messages WhatsApp inclus / mois', '1 500 réponses de l’assistant / mois', 'Votre propre numéro WhatsApp : connexion assistée, offerte aux premiers salons', 'Caisse, encaissements et rapport du soir', 'Fidélité et formules', '30 cartes digitales', '5 utilisateurs'] },
  { name: 'Premium', launch: 10000, month: 49900, year: 499000, who: 'Grands salons, spas, salles de sport', cta: 'Nous contacter', highlight: false,
    items: ['Tout Équipe, plus :', 'Plusieurs établissements', '3 000 messages WhatsApp inclus / mois', '5 000 réponses de l’assistant / mois', 'Analyses et rapports avancés', 'Cartes digitales illimitées', '15 utilisateurs', 'Votre propre numéro WhatsApp : connexion assistée toujours offerte', 'Accompagnement prioritaire'] },
];

export default function PricingPlans({ demoUrl }: { demoUrl: string }) {
  const [annual, setAnnual] = useState(false);
  useEffect(() => { if (new URLSearchParams(window.location.search).get('periode') === 'annuel') setAnnual(true); }, []);

  return (
    <>
      <div className="mb-8 flex justify-center">
        <div className="inline-flex items-center rounded-full bg-white p-1 ring-1 ring-line" role="group" aria-label="Période de paiement">
          {[false, true].map((a) => (
            <button key={String(a)} type="button" aria-pressed={annual === a} onClick={() => setAnnual(a)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${annual === a ? 'bg-navy text-white' : 'text-muted hover:text-navy'}`}>
              {a ? <>Annuel <span className={`ml-1 rounded-full px-2 py-0.5 text-[11px] ${annual ? 'bg-sun text-navy' : 'bg-[#E8F4F2] text-green-text'}`}>2 mois offerts</span></> : 'Mensuel'}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto mb-6 max-w-3xl rounded-2xl bg-gradient-to-r from-[#5B1A47] to-[#C2185B] px-5 py-4 text-center text-white shadow-card">
        <p className="font-display text-lg font-bold">🚀 Offre de lancement Belyah · Libreville</p>
        <p className="mt-1 text-sm text-white/90">7 jours gratuits, puis votre 1er mois à partir de <b>2 500 FCFA</b>. Réservée aux <b>50 premiers pros</b>.</p>
      </div>
      <ol className="mx-auto mb-8 flex max-w-3xl flex-wrap items-center justify-center gap-2 text-sm font-semibold text-navy">
        <li className="rounded-full bg-white px-4 py-1.5 ring-1 ring-line">① 7 jours gratuits</li><li aria-hidden>→</li>
        <li className="rounded-full bg-white px-4 py-1.5 ring-1 ring-line">② 1er mois à prix de lancement</li><li aria-hidden>→</li>
        <li className="rounded-full bg-white px-4 py-1.5 ring-1 ring-line">③ Prix normal, sans engagement</li>
      </ol>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PLANS.map((p) => (
          <li key={p.name} className={`relative flex flex-col rounded-3xl border bg-white p-6 shadow-card ${p.highlight ? 'border-2 border-green' : 'border-line'}`}>
            {p.highlight && <span className="absolute -top-3 left-6 rounded-full bg-green px-3 py-1 text-xs font-bold text-white">Le plus choisi</span>}
            <b className="font-display text-2xl">{p.name}</b>
            <p className="text-sm text-muted">{p.who}</p>
            {annual ? (
              <>
                <p className="mt-4 flex items-center gap-2">
                  <span className="text-lg text-muted line-through">{fmt(p.month * 12)}</span>
                  <span className="rounded-full bg-sun px-2.5 py-0.5 text-xs font-bold text-navy">−{Math.round((1 - p.year / (p.month * 12)) * 100)} %</span>
                </p>
                <p><span className="font-display text-4xl font-bold">{fmt(p.year)}</span> <span className="text-sm text-muted">FCFA / an</span></p>
                <p className="mt-1 text-sm text-muted">soit {fmt(Math.round(p.year / 12 / 50) * 50)} F / mois</p>
                <p className="mt-2 rounded-lg bg-[#E8F4F2] px-3 py-1.5 text-sm font-semibold text-green-text">🎁 Vous économisez {fmt(p.month * 12 - p.year)} F, 2 mois offerts</p>
              </>
            ) : (
              <>
                <span className="mt-4 self-start rounded-full bg-[#FCE4EC] px-2.5 py-0.5 text-xs font-bold text-[#C2185B]">Lancement</span>
                <p className="mt-2"><span className="mr-2 text-lg text-muted line-through">{fmt(p.month)}</span><span className="font-display text-4xl font-bold">{fmt(p.launch)}</span> <span className="text-sm text-muted">FCFA le 1er mois</span></p>
                <p className="mt-1 text-sm text-muted">puis {fmt(p.month)} F / mois · ou {fmt(p.year)} F / an</p>
              </>
            )}
            <ul className="mt-5 flex-1 space-y-2 text-sm">
              {p.items.map((t) => <li key={t} className="flex gap-2"><span className="font-bold text-green-text" aria-hidden>✓</span>{t}</li>)}
            </ul>
            {p.cta === 'Nous contacter'
              ? <a href={demoUrl} target="_blank" rel="noreferrer" className="mt-6 rounded-xl border border-line py-3 text-center font-semibold hover:border-navy/40">{p.cta}</a>
              : <Link href="/ajouter/" className={`mt-6 rounded-xl py-3 text-center font-semibold ${p.highlight ? 'bg-navy text-white hover:bg-navy-deep' : 'border border-line hover:border-navy/40'}`}>{p.cta}</Link>}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-sm text-muted">Sans carte bancaire · Paiement par Airtel Money ou Moov Money · Votre vitrine reste en ligne même si vous arrêtez · Annulable à tout moment</p>
    </>
  );
}
