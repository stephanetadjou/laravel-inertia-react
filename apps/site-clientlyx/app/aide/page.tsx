import type { Metadata } from 'next';
import { HelpHome } from '@/components/pages/HelpPages';

export const metadata: Metadata = {
  title: 'Centre d’aide',
  description: 'Guides pas à pas pour mettre en place ClientlyX : assistant IA, rendez-vous, WhatsApp, devis, relances et fidélité.',
  alternates: { canonical: '/pro/aide', languages: { fr: '/pro/aide', en: '/pro/en/aide' } },
};

export default function Page() {
  return <HelpHome lang="fr" />;
}
