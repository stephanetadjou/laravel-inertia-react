import type { Metadata } from 'next';
import { PricingPage } from '@/components/pages/PricingPage';

export const metadata: Metadata = {
  title: 'Tarifs',
  description: 'Gratuit, Solo 9 900, Équipe 25 000, Premium 50 000 FCFA par mois, Entreprise sur devis. Essai 14 jours sans carte bancaire, paiement Mobile Money.',
  alternates: { canonical: '/pro/tarifs', languages: { fr: '/pro/tarifs', en: '/pro/en/tarifs' } },
};

export default function Page() {
  return <PricingPage lang="fr" />;
}
