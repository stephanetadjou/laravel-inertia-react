import type { Metadata } from 'next';
import { FeaturesPage } from '@/components/pages/FeaturesPage';

export const metadata: Metadata = {
  title: 'Fonctionnalités',
  description: 'Agenda, réservation en ligne, fichier client, segments RFM, alertes de départ, relances WhatsApp, encaissement, fidélité et rapport quotidien.',
  alternates: { canonical: '/fonctionnalites', languages: { fr: '/fonctionnalites', en: '/en/fonctionnalites' } },
};

export default function Page() {
  return <FeaturesPage lang="fr" />;
}
