import type { Metadata } from 'next';
import { FeaturesPage } from '@/components/pages/FeaturesPage';

export const metadata: Metadata = {
  title: 'Fonctionnalités',
  description: 'Agenda, réservation en ligne, fichier client, segments RFM, alertes de départ, relances WhatsApp, encaissement, fidélité et rapport quotidien.',
  alternates: { canonical: '/pro/fonctionnalites', languages: { fr: '/pro/fonctionnalites', en: '/pro/en/fonctionnalites' } },
};

export default function Page() {
  return <FeaturesPage lang="fr" />;
}
