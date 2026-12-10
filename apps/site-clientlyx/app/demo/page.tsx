import type { Metadata } from 'next';
import { DemoPage } from '@/components/pages/DemoPage';

export const metadata: Metadata = {
  title: "Démo",
  description: "Voyez ClientlyX sur votre activité : démo de 30 minutes, test de l’assistant sur WhatsApp ou essai gratuit.",
  alternates: { canonical: '/pro/demo', languages: { fr: '/pro/demo', en: '/pro/en/demo' } },
};

export default function Page() {
  return <DemoPage lang="fr" />;
}
