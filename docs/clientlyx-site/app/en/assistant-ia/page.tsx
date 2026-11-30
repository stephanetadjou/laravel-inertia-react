import type { Metadata } from 'next';
import { AssistantPage } from '@/components/pages/AssistantPage';

export const metadata: Metadata = {
  title: 'WhatsApp AI assistant: every message becomes an appointment',
  description: 'The ClientlyX assistant answers your customers on WhatsApp 24/7 with your prices, your hours and your real slots, books appointments and hands over to you when needed.',
  alternates: { canonical: '/pro/en/assistant-ia', languages: { fr: '/pro/assistant-ia', en: '/pro/en/assistant-ia' } },
};

export default function Page() {
  return <AssistantPage lang="en" />;
}
