import type { Metadata } from 'next';
import PricingPlans from '@/components/pro/PricingPlans';
import { demoUrl } from '@/components/pro/ProChrome';
import { LAUNCH_OFFER, LaunchOffer } from '@/components/pro/LaunchOffer';

export const metadata: Metadata = {
  title: 'Tarifs Belyah Pro',
  description: 'Belyah Pro : 7 jours gratuits, puis 1er mois dès 2 500 FCFA (offre de lancement), ensuite dès 9 900 FCFA par mois, ou 2 mois offerts à l’année : agenda, rappels WhatsApp, assistant IA, fiches clientes et caisse.',
};

const FAQ: [string, string][] = [
  ['Comment profiter de l’offre de lancement ?', `Inscrivez-vous parmi les ${LAUNCH_OFFER.seats} premiers pros : après 7 jours d’essai gratuit, votre premier mois coûte 2 500 F (Solo), 5 000 F (Équipe) ou 10 000 F (Premium). Le prix de lancement s’applique tout seul à votre premier paiement, sans code à saisir.`],
  ['Et si j’arrête après l’essai ?', 'Votre vitrine reste en ligne sur Belyah : vos clientes vous trouvent toujours. L’agenda, la caisse, les rappels WhatsApp et l’assistant IA se mettent en pause jusqu’à votre paiement. Vos données sont gardées.'],
  ['Quand l’assistant IA WhatsApp est-il actif ?', 'Dès l’offre Solo, sur le numéro WhatsApp de Belyah : rien à connecter. Il répond à vos clientes 24 h/24 et prend leurs rendez-vous. Pendant l’essai de 7 jours, il répond jusqu’à 50 fois.'],
  ['L’assistant IA coûte-t-il en plus ?', 'Non, il est compris dans votre abonnement. Il peut répondre jusqu’à 300 fois par mois en Solo, 1 500 fois en Équipe et 5 000 fois en Premium : largement assez pour un salon. Les questions simples (prix, horaires, adresse) ne sont pas comptées. S’il ne connaît pas la réponse, il passe la conversation à votre équipe. Si la limite est atteinte, vos clientes peuvent toujours réserver avec les boutons.'],
  ['Faut-il un compte WhatsApp spécial ?', 'Non. Par défaut, vos clientes écrivent au numéro WhatsApp de Belyah : vous gardez votre WhatsApp Business comme avant, et vous voyez et reprenez toutes les conversations dans Belyah. Tout est expliqué sur la page WhatsApp.'],
  ['Et si je veux l’assistant sur mon propre numéro ?', 'C’est la connexion assistée : notre équipe relie votre numéro à Belyah avec vous, en 45 minutes environ, par la connexion officielle de Meta. Elle est offerte aux premiers salons inscrits, puis facturée 15 000 FCFA une fois (toujours offerte en Premium et avec l’abonnement annuel), à partir de Solo, après l’essai. Les étapes et le choix de garder ou non l’application WhatsApp Business sont expliqués sur la page WhatsApp. Vos messages sont alors facturés directement par Meta sur votre carte : plus de quota de messages Belyah. Les réponses de l’assistant IA gardent le quota de votre offre.'],
  ['Que comprennent les messages WhatsApp inclus ?', 'Les rappels de la veille et les confirmations de rendez-vous envoyés automatiquement : 300 par mois en Solo, 1 000 en Équipe, 3 000 en Premium. Le compteur repart à zéro chaque mois (ce quota concerne le numéro Belyah : sur votre propre numéro, c’est Meta qui facture). Vos réponses à vos clientes ne sont pas comptées. Au-delà du quota, vos rappels passent en envoi en un clic. Les campagnes promotionnelles se font avec des recharges de messages prépayées.'],
  ['Comment payer ?', 'Dans Belyah › Paramètres › Mon offre, choisissez votre offre : vous recevez une référence de paiement. Envoyez le montant par Airtel Money ou Moov Money en indiquant cette référence ; votre offre est activée dès que nous avons reçu le paiement. Au mois ou à l’année (2 mois offerts), sans engagement.'],
];

export default function Page() {
  return (
    <>
      <LaunchOffer />
      <section className="bg-soft">
        <div className="mx-auto max-w-wide px-4 py-14 text-center md:py-20">
          <h1 className="font-display text-4xl font-bold md:text-5xl">Des tarifs simples, en FCFA</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-muted">Essayez tout gratuitement pendant 7 jours : agenda, caisse, rappels WhatsApp et assistant IA. Ensuite, profitez du prix de lancement pour votre 1er mois. Paiement par Mobile Money, sans engagement.</p>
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
