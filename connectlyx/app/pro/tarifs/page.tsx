import type { Metadata } from 'next';
import PricingPlans from '@/components/pro/PricingPlans';
import { demoUrl } from '@/components/pro/ProChrome';

export const metadata: Metadata = {
  title: 'Tarifs Belyah Pro',
  description: 'Vitrine gratuite pour tous les pros. Belyah Pro dès 9 900 FCFA par mois, ou 2 mois offerts à l’année : agenda, rappels WhatsApp, assistant IA, fiches clientes et caisse.',
};

const FAQ: [string, string][] = [
  ['La vitrine est-elle vraiment gratuite ?', 'Oui, pour toujours. C’est votre carte de visite en ligne sur Belyah : vos prestations, vos prix, vos photos, et le chat avec vos clientes. Vous la mettez à jour quand vous voulez.'],
  ['Quand l’assistant IA WhatsApp est-il actif ?', 'À partir de l’offre Équipe, une fois votre numéro WhatsApp connecté à Belyah avec notre équipe. Il répond alors à vos clientes 24 h/24 et prend leurs rendez-vous. En Solo, le numéro connecté envoie déjà les rappels automatiques de la veille.'],
  ['L’assistant IA coûte-t-il en plus ?', 'Non, il est compris dans votre offre : jusqu’à 1 500 réponses par mois en Équipe et 5 000 en Premium. Les questions simples (prestations, prix, horaires) sont traitées par votre base de connaissances sans entamer ce compteur. Une question à laquelle il ne sait pas répondre est transmise à votre équipe. Au-delà du plafond, l’assistant continue avec les boutons et la prise de rendez-vous.'],
  ['Faut-il un compte WhatsApp spécial ?', 'Non. Il suffit d’un numéro WhatsApp Business. Pour les rappels automatiques et l’assistant, nous le connectons avec vous par la connexion officielle de Meta, et vous gardez votre application. Un compte Meta à votre nom n’est utile que pour les grands groupes (offre Entreprise). Tout est expliqué sur la page WhatsApp.'],
  ['Que comprennent les messages WhatsApp inclus ?', 'Les rappels de la veille et les confirmations de rendez-vous envoyés automatiquement : 300 par mois en Solo, 1 000 en Équipe, 3 000 en Premium. Le compteur repart à zéro chaque mois. Les réponses à vos clientes (et celles de l’assistant IA) ne sont pas décomptées. Au-delà du quota, vos rappels passent en envoi en un clic. Les campagnes promotionnelles se font avec des recharges de messages prépayées.'],
  ['Comment payer ?', 'Dans Belyah › Paramètres › Mon offre, choisissez votre offre : vous recevez une référence de paiement. Envoyez le montant par Airtel Money ou Moov Money en indiquant cette référence ; votre offre est activée dès que nous avons reçu le paiement. Au mois ou à l’année (2 mois offerts), sans engagement.'],
];

export default function Page() {
  return (
    <>
      <section className="bg-soft">
        <div className="mx-auto max-w-wide px-4 py-14 text-center md:py-20">
          <h1 className="font-display text-4xl font-bold md:text-5xl">Des tarifs simples, en FCFA</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-muted">Votre vitrine est gratuite pour toujours. Passez à une offre payante quand vous voulez l’agenda, les rappels WhatsApp et l’assistant IA. 14 jours d’essai, paiement par Mobile Money, sans engagement.</p>
        </div>
      </section>
      <section className="mx-auto max-w-wide px-4 py-12">
        <PricingPlans demoUrl={demoUrl} />
        <p className="mt-6 text-center text-sm text-muted">Une chaîne de salons ou un groupe ? <a href={demoUrl} target="_blank" rel="noreferrer" className="font-semibold text-green-text underline">Parlons de votre offre Entreprise</a>.</p>
      </section>
      <section className="mx-auto max-w-3xl px-4 pb-16">
        <h2 className="text-center font-display text-3xl font-bold text-navy">Questions fréquentes</h2>
        <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy">
                {q}<span className="text-green-text transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-2 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
