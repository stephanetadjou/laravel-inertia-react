import type { Metadata } from 'next';
import Link from 'next/link';
import LineIcon from '@/components/pro/LineIcon';
import { demoUrl } from '@/components/pro/ProChrome';

export const metadata: Metadata = {
  title: 'WhatsApp et Belyah · fonctionnement, métiers et guide de connexion',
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
    tag: 'Disponible dès maintenant', title: 'Le numéro WhatsApp de Belyah', sub: 'Recommandé : rien à connecter', highlight: true,
    how: 'Vos clientes écrivent au numéro WhatsApp de Belyah ou depuis votre vitrine. Belyah répond à partir des informations de votre salon, l’assistant IA réserve, et vous êtes prévenu sur votre WhatsApp dès qu’une demande vous concerne.',
    yes: ['Vous continuez à utiliser votre WhatsApp Business comme avant : rien ne change sur votre téléphone', 'Réponses automatiques : prestations, prix, horaires, adresse', 'Assistant IA qui propose et réserve les créneaux 24 h/24', 'Rappels la veille au nom de votre salon', 'Alerte sur votre WhatsApp : nouvelle réservation, question sans réponse, cliente qui veut vous parler', 'Tout dans Belyah › Discussions, avec la fiche cliente'],
    no: ['Seuls les messages reçus par Belyah (vitrine, numéro Belyah) sont traités automatiquement ; ceux de votre numéro restent sur votre téléphone'],
  },
  {
    tag: 'Bientôt · Solo, Équipe et Premium', title: 'Votre numéro connecté par Belyah', sub: 'Connexion en 5 minutes, en cours d’ouverture',
    how: 'Nous finalisons la vérification de Belyah chez Meta. Ensuite, vous relierez votre propre numéro en 5 minutes, sans rien recopier : nous relions votre numéro WhatsApp Business à Belyah par la connexion officielle de Meta. Vous continuez à utiliser l’application WhatsApp Business sur votre téléphone : les deux fonctionnent ensemble.',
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


const PRINCIPLES = [
  ['💬', 'La fenêtre de 24 heures', 'Quand une cliente vous écrit, vous (et l’assistant) pouvez lui répondre librement pendant 24 h. Ces réponses sont gratuites chez Meta.'],
  ['📝', 'Des modèles approuvés', 'En dehors de ces 24 h (rappel la veille, relance), WhatsApp impose un « modèle » validé par Meta. Belyah vous fournit des modèles prêts à faire approuver.'],
  ['✅', 'Le consentement d’abord', 'Un message promotionnel ne part qu’aux clientes qui ont accepté de vous recevoir. Leur accord est daté sur leur fiche.'],
  ['🛑', '« Stop » respecté', 'Une cliente qui répond « Stop » ne reçoit plus vos promotions, automatiquement. Les rappels de ses rendez-vous continuent.'],
  ['📱', 'Votre téléphone garde la main', 'Avec la coexistence, votre numéro reste dans l’application WhatsApp Business. Vous voyez et répondez aux messages des deux côtés.'],
  ['🙋🏾', 'Un humain quand il faut', 'L’assistant passe la main à votre équipe dès qu’une question le dépasse, et vous pouvez « Prendre la main » sur une discussion à tout moment.'],
];

const TRADES = [
  { icon: '💇🏾‍♀️', title: 'Beauté', who: 'Salons de coiffure, barbiers, ongles, esthétique, maquillage',
    uses: ['Rappel la veille avec « Je confirme » / « Déplacer » : moins de rendez-vous oubliés', 'L’assistant propose un créneau et réserve la prestation demandée', 'Relance « Vos tresses ont 6 semaines » au bon moment'] },
  { icon: '🧖🏾', title: 'Santé et bien-être', who: 'Spas, massages, kinés, cabinets',
    uses: ['Confirmation et rappel de séance', 'Rappel de contrôle ou de cure à la bonne date', 'Réponses aux questions fréquentes (tarifs, durée, préparation)'] },
  { icon: '🏋🏾', title: 'Sport et fitness', who: 'Salles, coachs, studios, clubs',
    uses: ['Rappel d’échéance d’abonnement avant la date', 'Message à l’abonné qui ne vient plus depuis 2 semaines', 'Inscription au cours collectif depuis WhatsApp'] },
  { icon: '📸', title: 'Image, photo et style', who: 'Photographes, studios, stylistes, maquilleuses événementielles',
    uses: ['Devis envoyé et relancé à 24 h puis 72 h', 'Rappel de la séance photo ou de l’essayage', 'Demande d’avis et livraison des photos annoncée'] },
];

const COMPARE: [string, string, string, string, string][] = [
  ['Numéro utilisé', 'Le vôtre, à la main', 'Le numéro Belyah', 'Le vôtre', 'Le vôtre'],
  ['Qui paie Meta ?', 'Personne', 'Compris dans votre offre', 'Compris dans votre offre', 'Vous, directement à Meta'],
  ['Messages automatiques inclus', '—', 'Selon votre offre', 'Solo 300 · Équipe 1 000 · Premium 3 000 / mois', 'Illimités (facturés par Meta)'],
  ['Réponses de l’assistant IA', '—', 'Selon votre offre', 'Solo 300 · Équipe 1 500 · Premium 5 000 / mois', 'Selon votre offre, ou votre propre clé IA'],
  ['Pendant l’essai de 14 jours', '—', '25 messages automatiques et 50 réponses IA', '25 messages automatiques et 50 réponses IA', 'Sans plafond Belyah'],
  ['Mise en place', 'Rien à faire', 'Rien à faire', '5 minutes, bientôt disponible', '1 à 2 heures, plus la vérification Meta'],
  ['Pour qui ?', 'Démarrer gratuitement', 'Tous les salons, dès aujourd’hui', 'Salons qui veulent leur numéro', 'Chaînes, groupes, prestataires'],
];

const GUIDE_BELYAH = [
  'Dans Belyah Pro › Paramètres › WhatsApp, choisissez l’établissement puis « Connecter WhatsApp ».',
  'Une fenêtre Meta s’ouvre : connectez-vous avec le compte Facebook de l’entreprise et choisissez votre numéro WhatsApp Business.',
  'Acceptez la coexistence : votre numéro reste dans l’application WhatsApp Business.',
  'Belyah enregistre le numéro et branche le webhook : rien à copier.',
  'Cliquez « Envoyer un message de test » : vous le recevez sur votre téléphone.',
  'Activez l’assistant dans Discussions › Assistant IA : les rappels de la veille partent tout seuls.',
];

const GUIDE_OWN = [
  ['Compte Meta Business', 'Sur business.facebook.com, créez ou utilisez le portefeuille de votre entreprise et lancez la vérification de l’entreprise (pièces officielles, quelques jours).'],
  ['Application Meta', 'Sur developers.facebook.com, créez une application de type « Entreprise » et ajoutez le produit WhatsApp. Notez le WhatsApp Business Account ID.'],
  ['Numéro', 'Ajoutez votre numéro, vérifiez-le par SMS ou appel, puis notez son Phone Number ID.'],
  ['Jeton permanent', 'Dans Paramètres de l’entreprise › Utilisateurs système, créez un utilisateur « Admin », donnez-lui l’application et le compte WhatsApp, puis générez un jeton avec whatsapp_business_messaging et whatsapp_business_management.'],
  ['App Secret', 'Dans l’application › Paramètres › Général, copiez la clé secrète : elle sert à vérifier que les messages viennent bien de Meta.'],
  ['Saisie dans Belyah', 'Belyah Pro › Paramètres › WhatsApp › Configuration de l’API : jeton, Phone Number ID, WhatsApp Business Account ID et App Secret. Ils sont chiffrés.'],
  ['Webhook', 'Belyah affiche l’adresse de rappel et le jeton de vérification de l’établissement : collez-les dans l’application Meta › WhatsApp › Configuration, puis abonnez-vous au champ « messages ».'],
  ['Modèles et test', 'Synchronisez vos modèles depuis Belyah, faites approuver ceux qui manquent, puis « Envoyer un message de test ».'],
];

const FAQ = [
  ['Mon numéro risque-t-il d’être bloqué ?', 'Non : Belyah utilise uniquement l’API officielle de Meta. Pas de QR code WhatsApp Web, pas d’outil pirate.'],
  ['Puis-je garder mon numéro actuel ?', 'Oui. Avec la coexistence, il reste dans l’application WhatsApp Business de votre téléphone.'],
  ['Que se passe-t-il quand j’atteins mon quota ?', 'Les messages automatiques s’arrêtent jusqu’au mois suivant, vous êtes prévenu, et tout reste possible à la main avec les liens WhatsApp.'],
  ['Et si je n’ai pas d’API ?', 'Belyah fonctionne quand même : la réservation, la discussion sur votre vitrine et les relances préparées en un clic restent disponibles.'],
];

const STEPS = [
  ['Créez votre vitrine', 'Gratuite sur Belyah : vos clientes vous trouvent et vous écrivent depuis votre page.'],
  ['Complétez vos informations', 'Prestations, prix, horaires, adresse : Belyah et l’assistant s’en servent pour répondre à votre place.'],
  ['Choisissez votre offre', 'Dès Solo : rappels automatiques et assistant IA par le numéro Belyah. Essai gratuit de 14 jours.'],
  ['Recevez les alertes', 'Une demande pour vous ? Vous êtes prévenu sur votre WhatsApp et vous répondez dans Discussions.'],
]

export default function Page() {
  return (
    <>
      <section className="bg-soft">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center md:py-20">
          <p className="text-sm font-semibold text-green-text">WhatsApp</p>
          <h1 className="mt-2 text-balance font-display text-4xl font-bold leading-tight text-navy md:text-5xl">Belyah et WhatsApp : comment ça marche</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">Vos clientes sont sur WhatsApp. Selon votre offre, Belyah vous aide à leur écrire en un clic, ou envoie les messages et répond à votre place.</p>
        </div>
      </section>

      <section className="mx-auto max-w-wide px-4 py-12">
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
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
          <h2 className="text-center font-display text-3xl font-bold text-navy md:text-4xl">Les principes de fonctionnement</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted">Les règles de WhatsApp, appliquées pour vous par Belyah.</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map(([icon, t, d]) => (
              <li key={t} className="rounded-2xl border border-line p-5">
                <span className="text-2xl" aria-hidden>{icon}</span>
                <b className="mt-2 block text-navy">{t}</b>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-soft">
        <div className="mx-auto max-w-wide px-4 py-14">
          <h2 className="text-center font-display text-3xl font-bold text-navy md:text-4xl">Ce que WhatsApp fait pour votre métier</h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {TRADES.map((t) => (
              <li key={t.title} className="rounded-3xl border border-line bg-white p-6 shadow-card">
                <div className="flex items-center gap-3"><span className="text-3xl" aria-hidden>{t.icon}</span><div><b className="font-display text-xl text-navy">{t.title}</b><p className="text-sm text-muted">{t.who}</p></div></div>
                <ul className="mt-4 space-y-2 text-sm">
                  {t.uses.map((u) => <li key={u} className="flex gap-2"><span className="font-bold text-green-text" aria-hidden>✓</span>{u}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-wide px-4 py-14">
          <h2 className="text-center font-display text-3xl font-bold text-navy md:text-4xl">Avec ou sans votre propre API</h2>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-navy text-white">
                <tr><th className="p-4" /><th className="p-4">Sans connexion</th><th className="p-4">Numéro Belyah</th><th className="p-4">Votre numéro connecté (bientôt)</th><th className="p-4">Votre propre compte Meta</th></tr>
              </thead>
              <tbody>
                {COMPARE.map(([label, a, r, b, c]) => (
                  <tr key={label} className="border-t border-line">
                    <th className="p-4 font-semibold text-navy">{label}</th><td className="p-4 text-muted">{a}</td><td className="p-4 font-semibold text-green-text">{r}</td><td className="p-4 text-ink">{b}</td><td className="p-4 text-muted">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-center text-sm text-muted">Votre propre clé IA (Anthropic, OpenAI ou Gemini) peut aussi être branchée dans Discussions › Agents IA : le fournisseur vous facture directement.</p>
        </div>
      </section>

      <section className="bg-soft">
        <div className="mx-auto grid max-w-wide gap-6 px-4 py-14 lg:grid-cols-2">
          <div className="rounded-3xl border-2 border-green bg-white p-6 shadow-card">
            <span className="w-fit rounded-full bg-[#E8F4F2] px-3 py-1 text-xs font-bold text-green-text">Guide · Votre numéro connecté (bientôt)</span>
            <h3 className="mt-3 font-display text-2xl font-bold text-navy">Connexion en 5 minutes</h3>
            <ol className="mt-4 space-y-3 text-sm">
              {GUIDE_BELYAH.map((g, i) => <li key={g} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green font-bold text-white">{i + 1}</span><span className="pt-1">{g}</span></li>)}
            </ol>
          </div>
          <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
            <span className="w-fit rounded-full bg-[#E8F4F2] px-3 py-1 text-xs font-bold text-green-text">Guide · Votre propre compte Meta</span>
            <h3 className="mt-3 font-display text-2xl font-bold text-navy">Configuration pas à pas</h3>
            <ol className="mt-4 space-y-3 text-sm">
              {GUIDE_OWN.map(([t, d], i) => <li key={t} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-bold text-white">{i + 1}</span><span className="pt-1"><b className="text-navy">{t}.</b> {d}</span></li>)}
            </ol>
          </div>
        </div>
      </section>
      <section className="bg-white">
        <div className="mx-auto max-w-wide px-4 py-14">
          <h2 className="text-center font-display text-3xl font-bold text-navy md:text-4xl">Démarrer avec WhatsApp, étape par étape</h2>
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


      <section className="bg-soft">
        <div className="mx-auto max-w-3xl px-4 py-14">
          <h2 className="text-center font-display text-3xl font-bold text-navy md:text-4xl">Questions fréquentes</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="rounded-2xl border border-line bg-white p-5">
                <summary className="cursor-pointer font-semibold text-navy">{q}</summary>
                <p className="mt-2 text-sm text-muted">{a}</p>
              </details>
            ))}
          </div>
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
