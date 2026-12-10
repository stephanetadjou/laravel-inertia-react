import type { Metadata } from 'next';
import { IndustriesPage } from '@/components/pages/IndustriesPage';

export const metadata: Metadata = {
  title: "Activités",
  description: "Beauté, santé, sport, formation, agences, immobilier, automobile, services à domicile, événementiel : ClientlyX gère les établissements de services et leurs réservations.",
  alternates: { canonical: '/pro/activites', languages: { fr: '/pro/activites', en: '/pro/en/activites' } },
};

export default function Page() {
  return <IndustriesPage lang="fr" />;
}
