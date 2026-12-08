import type { Metadata } from 'next';
import Link from 'next/link';
import LineIcon from '@/components/pro/LineIcon';
import { demoUrl } from '@/components/pro/ProChrome';

export const metadata: Metadata = {
  title: 'WhatsApp et Belyah · les 3 façons de connecter votre salon',
  description: 'Sans connexion, numéro connecté par Belyah ou compte Meta à votre nom : comment Belyah utilise WhatsApp pour vos rappels, vos relances et l’assistant IA.',
};

const OPTIONS = [
  {
    tag: 'Vitrine', title: 'Sans connexion', sub: 'Vous gardez votre WhatsApp tel quel',
    how: 'Belyah prépare les messages (rappel, relance, remerciement) et ouvre WhatsApp sur votre téléphone avec le texte déjà écrit. Vous n’avez qu’à appuyer sur « Envoyer ».',
    yes: ['Chat avec vos clientes depuis votre vitrine', 'Relances préparées dans « À faire » (lien WhatsApp en un clic)', 'Aucun réglage, rien à payer à Meta'],
    no: ['Pas d’envoi automatique : c’est vous qui appuyez sur Envoyer', 'Pas d’assistant IA'],
  },
  {
    tag: 'Solo, Équipe et Premium', title: 'Numéro connecté par Belyah', sub: 'Recommandé : les messages partent tout seuls', highlight: true,
    how: 'Nous relions votre numéro WhatsApp Business à Belyah par la connexion officielle de Meta. Vous continuez à utiliser l’application WhatsApp Business sur votre téléphone : les deux fonctionnent ensemble.',
    yes: ['Rappels automatiques la veille avec « Je confirme » / « Déplacer »', 'Assistant IA qui répond et prend les rendez-vous 24 h/24 (dès Solo)', 'Toutes les conversations dans Belyah › Discussions', 'Fiche cliente créée au premier message'],
    no: ['Les messages envoyés à l’initiative du salon (rappels, relances) sont facturés par Meta, selon ses tarifs'],
  },
  {
    tag: 'Entreprise', title: 'Votre propre compte Meta', sub: 'Pour les chaînes et les groupes',
    how: 'Votre entreprise a déjà son compte WhatsApp Business chez Meta (ou un prestataire). Vous saisissez vos identifiants dans Belyah › Paramètres › WhatsApp, établissement par établissement.',
    yes: ['Un numéro par établissement', 'Vous gérez vous-même la facturation Meta et vos modèles de messages', 'Mêmes fonctions que l’option connectée'],
    no: ['Demande un compte Meta vérifié et un peu de technique : nous vous accompagnons'],
  },
];

const STEPS = [
  ['Choisissez votre offre', 'Solo pour les rappels automatiques et l’assistant IA, Équipe ou Premium pour plus de réponses et d’utilisateurs.'],
  ['Préparez votre numéro', 'Un numéro WhatsApp Business actif, de préférence celui que vos clientes connaissent déjà.'],
  ['Connexion avec notre équipe', 'Nous vous guidons sur WhatsApp, en 15 minutes environ : validation chez Meta et test d’envoi.'],
  ['C’est parti', 'Les rappels partent la veille, l’assistant répond, et tout s’affiche dans Discussions.'],
];

export default function Page() {
  return (
    <>
      <section className="bg-soft">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center md:py-20">
          <p className="text-sm font-semibold text-green-text">WhatsApp</p>
          <h1 className="mt-2 text-balance font-display text-4xl font-bold leading-tight text-navy md:text-5xl">Belyah et WhatsApp : 3 façons de travailler</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">Vos clientes sont sur WhatsApp. Selon votre offre, Belyah vous aide à leur écrire en un clic, ou envoie les messages et répond à votre place.</p>
        </div>
      </section>

      <section className="mx-auto max-w-wide px-4 py-12">
        <ul className="grid gap-5 lg:grid-cols-3">
          {OPTIONS.map((o) => (
            <li key={o.title} className={`relative flex flex-col rounded-3xl border bg-white p-6 shadow-card ${o.highlight ? 'border-2 border-green' : 'border-line'}`}>
              {o.highlight && <span className="absolute -top-3 left-6 rounded-full bg-green px-3 py-1 text-xs font-bold text-white">Recommandé</span>}
              <span className="w-fit rounded-full bg-[#E8F4F2] px-3 py-1 text-xs font-bold text-green-text">{o.tag}</span>
              <b className="mt-3 font-display text-2xl text-navy">{o.title}</b>
              <p className="text-sm text-muted">{o.sub}</p>
              <p className="mt-4 text-[15px] text-ink">{o.how}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {o.yes.map((t) => <li key={t} className="flex gap-2"><span className="font-bold text-green-text" aria-hidden>✓</span>{t}</li>)}
                {o.no.map((t) => <li key={t} className="flex gap-2 text-muted"><span aria-hidden>–</span>{t}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-wide px-4 py-14">
          <h2 className="text-center font-display text-3xl font-bold text-navy md:text-4xl">Connecter votre numéro, étape par étape</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl border border-line p-5">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-navy font-display font-bold text-white">{i + 1}</span>
                <b className="mt-3 block text-navy">{t}</b>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-muted">Bon à savoir : c’est la connexion officielle de WhatsApp (Meta). Jamais de QR code WhatsApp Web ni d’outil non officiel qui ferait bloquer votre numéro.</p>
        </div>
      </section>

      <section className="bg-navy text-white">
        <div className="mx-auto flex max-w-wide flex-col items-center gap-5 px-4 py-14 text-center">
          <h2 className="font-display text-3xl font-bold md:text-4xl">Une question sur votre numéro ?</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={demoUrl} target="_blank" rel="noreferrer" className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-green px-7 font-semibold text-white hover:brightness-95"><LineIcon name="whatsapp" /> En parler sur WhatsApp</a>
            <Link href="/pro/tarifs/" className="inline-flex h-[52px] items-center justify-center rounded-full bg-white px-7 font-semibold text-navy hover:bg-sun">Voir les tarifs</Link>
          </div>
        </div>
      </section>
    </>
  );
}
