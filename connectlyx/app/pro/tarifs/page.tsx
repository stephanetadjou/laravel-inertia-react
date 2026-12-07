import type { Metadata } from 'next';
import PricingPlans from '@/components/pro/PricingPlans';
import { demoUrl } from '@/components/pro/ProChrome';

export const metadata: Metadata = {
  title: 'Tarifs Belyah Pro',
  description: 'Vitrine gratuite pour tous les pros. Belyah Pro dès 9 900 FCFA par mois, ou 2 mois offerts à l’année : agenda, rappels WhatsApp, assistant IA, fiches clientes et caisse.',
};

const FAQ: [string, string][] = [
  ['La vitrine est-elle vraiment gratuite ?', 'Oui, pour toujours. C’est votre carte de visite en ligne sur Belyah : vos prestations, vos prix, vos photos, et le chat avec vos clientes. Vous la mettez à jour quand vous voulez.'],
  ['Quand l’assistant IA WhatsApp est-il actif ?', 'À partir de l’offre Équipe, dès que votre numéro WhatsApp est connecté à Belyah (Paramètres › WhatsApp). Il répond alors à vos clientes 24 h/24 et prend leurs rendez-vous.'],
  ['Faut-il un compte WhatsApp spécial ?', 'Non. Pour les rappels automatiques et l’assistant, nous connectons votre numéro à WhatsApp en quelques minutes, et vous gardez votre application WhatsApp Business. Un compte Meta à votre nom n’est utile que pour les grands groupes (offre Entreprise).'],
  ['Comment payer ?', 'Par Airtel Money ou Moov Money, au mois ou à l’année (2 mois offerts). Sans engagement : vous pouvez revenir à la vitrine gratuite à tout moment.'],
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
