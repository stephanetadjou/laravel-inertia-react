import type { Metadata } from 'next';
import { DemoPage } from '@/components/pages/DemoPage';

export const metadata: Metadata = {
  title: "Demo",
  description: "See ClientlyX on your business: a 30-minute demo, try the assistant on WhatsApp, or a free trial.",
  alternates: { canonical: '/en/demo', languages: { fr: '/demo', en: '/en/demo' } },
};

export default function Page() {
  return <DemoPage lang="en" />;
}
