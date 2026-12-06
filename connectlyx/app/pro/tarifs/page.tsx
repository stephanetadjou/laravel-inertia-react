import type { Metadata } from 'next';
import Link from 'next/link';
import { demoUrl } from '@/components/pro/ProChrome';

export const metadata: Metadata = {
  title: 'Tarifs Belyah Pro',
  description: 'Vitrine gratuite pour tous les pros. Belyah Pro dès 9 900 FCFA par mois : agenda, rappels WhatsApp, assistant IA, fiches clients et caisse.',
};

/* Tarifs : les offres du logiciel (config/nentix.php : gratuit, solo, equipe, premium). Prix en FCFA par mois. */
const PLANS = [
  { name: 'Vitrine', price: 'Gratuit', unit: 'pour toujours', who: 'Pour démarrer et être visible', cta: 'Créer ma vitrine', highlight: false,
    items: ['Vitrine sur Belyah avec prestations et prix', 'Chat avec vos clientes', 'Gestion de votre compte', '3 cartes digitales avec QR code', '1 utilisateur'] },
  { name: 'Solo', price: '9 900', unit: 'FCFA / mois', who: 'Indépendants, coachs, petits salons', cta: 'Essayer gratuitement', highlight: false,
    items: ['Tout Vitrine, plus :', 'Agenda et réservation en ligne', 'Rappels WhatsApp la veille', 'Fiches clientes et actions du jour', '10 cartes digitales', '1 utilisateur'] },
  { name: 'Équipe', price: '25 000', unit: 'FCFA / mois', who: 'Salons et instituts avec une équipe', cta: 'Essayer gratuitement', highlight: true,
    items: ['Tout Solo, plus :', 'Agenda de chaque intervenant', 'Assistant IA sur WhatsApp', 'Caisse, encaissements et rapport du soir', 'Fidélité et formules', '30 cartes digitales', '5 utilisateurs'] },
  { name: 'Premium', price: '50 000', unit: 'FCFA / mois', who: 'Grands salons, spas, salles de sport', cta: 'Nous contacter', highlight: false,
    items: ['Tout Équipe, plus :', 'Plusieurs établissements', 'Analyses et rapports avancés', 'Cartes digitales illimitées', '15 utilisateurs', 'Accompagnement prioritaire'] },
];

export default function Page() {
  return (
    <>
      <section className="bg-soft">
        <div className="mx-auto max-w-wide px-4 py-14 text-center md:py-20">
          <h1 className="font-display text-4xl font-bold md:text-5xl">Des tarifs simples, en FCFA</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-muted">Votre vitrine est gratuite pour toujours. Passez à une offre payante quand vous voulez l’agenda, les rappels WhatsApp et l’assistant IA. Paiement par Mobile Money, sans engagement.</p>
        </div>
      </section>
      <section className="mx-auto max-w-wide px-4 py-12">
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p) => (
            <li key={p.name} className={`relative flex flex-col rounded-3xl border bg-white p-6 shadow-card ${p.highlight ? 'border-2 border-green' : 'border-line'}`}>
              {p.highlight && <span className="absolute -top-3 left-6 rounded-full bg-green px-3 py-1 text-xs font-bold text-white">Le plus choisi</span>}
              <b className="font-display text-2xl">{p.name}</b>
              <p className="text-sm text-muted">{p.who}</p>
              <p className="mt-4"><span className="font-display text-4xl font-bold">{p.price}</span> <span className="text-sm text-muted">{p.unit}</span></p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {p.items.map((t) => <li key={t} className="flex gap-2"><span className="font-bold text-green-text" aria-hidden>✓</span>{t}</li>)}
              </ul>
              {p.cta === 'Nous contacter'
                ? <a href={demoUrl} target="_blank" rel="noreferrer" className="mt-6 rounded-xl border border-line py-3 text-center font-semibold hover:border-navy/40">{p.cta}</a>
                : <Link href="/ajouter/" className={`mt-6 rounded-xl py-3 text-center font-semibold ${p.highlight ? 'bg-navy text-white hover:bg-navy-deep' : 'border border-line hover:border-navy/40'}`}>{p.cta}</Link>}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-muted">Une chaîne de salons ou un groupe ? <a href={demoUrl} target="_blank" rel="noreferrer" className="font-semibold text-green-text underline">Parlons de votre offre Entreprise</a>.</p>
      </section>
    </>
  );
}
