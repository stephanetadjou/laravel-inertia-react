import type { Metadata } from 'next';
import { DigitalCardPage } from '@/components/pages/DigitalCardPage';

export const metadata: Metadata = {
  title: "Carte de visite digitale gratuite",
  description: "Créez gratuitement votre carte de visite digitale en 5 minutes : WhatsApp, appel, contact, prise de rendez-vous et QR code. Chaque contact devient une fiche client dans ClientlyX.",
  alternates: { canonical: '/carte-digitale', languages: { fr: '/carte-digitale', en: '/en/carte-digitale' } },
};

export default function Page() {
  return <DigitalCardPage lang="fr" />;
}
