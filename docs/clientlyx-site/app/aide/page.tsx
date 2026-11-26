import type { Metadata } from 'next';
import { HelpHome } from '@/components/pages/HelpPages';

export const metadata: Metadata = {
  title: 'Centre d’aide',
  description: 'Guides pas à pas pour mettre en place ClientlyX : assistant IA, rendez-vous, WhatsApp, devis, relances et fidélité.',
  alternates: { canonical: '/aide', languages: { fr: '/aide', en: '/en/aide' } },
};

export default function Page() {
  return <HelpHome lang="fr" />;
}
