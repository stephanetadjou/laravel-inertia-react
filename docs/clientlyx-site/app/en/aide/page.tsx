import type { Metadata } from 'next';
import { HelpHome } from '@/components/pages/HelpPages';

export const metadata: Metadata = {
  title: 'Help centre',
  description: 'Step-by-step guides to set up ClientlyX: AI assistant, bookings, WhatsApp, quotes, follow-ups and loyalty.',
  alternates: { canonical: '/en/aide', languages: { fr: '/aide', en: '/en/aide' } },
};

export default function Page() {
  return <HelpHome lang="en" />;
}
