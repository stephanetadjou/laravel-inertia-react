import type { Metadata } from 'next';
import { WhatsAppGuidePage } from '@/components/pages/WhatsAppGuidePage';

export const metadata: Metadata = {
  title: "WhatsApp for small businesses: the 2026 guide",
  description: "WhatsApp Business or Meta’s official API: what your customers write to you, what is allowed, what it costs, and how ClientlyX helps you answer and follow up without spending your days on it.",
  alternates: { canonical: '/en/whatsapp', languages: { fr: '/whatsapp', en: '/en/whatsapp' } },
};

export default function Page() {
  return <WhatsAppGuidePage lang="en" />;
}
