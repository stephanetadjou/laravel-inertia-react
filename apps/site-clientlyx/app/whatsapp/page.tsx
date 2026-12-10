import type { Metadata } from 'next';
import { WhatsAppGuidePage } from '@/components/pages/WhatsAppGuidePage';

export const metadata: Metadata = {
  title: "WhatsApp pour les PME : le guide 2026",
  description: "WhatsApp Business ou API officielle de Meta : ce que vos clients vous écrivent, ce qui est permis, ce que ça coûte, et comment ClientlyX vous aide à répondre et relancer sans y passer vos journées.",
  alternates: { canonical: '/pro/whatsapp', languages: { fr: '/pro/whatsapp', en: '/pro/en/whatsapp' } },
};

export default function Page() {
  return <WhatsAppGuidePage lang="fr" />;
}
