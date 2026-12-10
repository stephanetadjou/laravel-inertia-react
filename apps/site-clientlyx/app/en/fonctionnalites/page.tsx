import type { Metadata } from 'next';
import { FeaturesPage } from '@/components/pages/FeaturesPage';

export const metadata: Metadata = {
  title: 'Features',
  description: 'Calendar, online booking, customer file, RFM segments, leaving alerts, WhatsApp follow-ups, checkout, loyalty and a daily report.',
  alternates: { canonical: '/pro/en/fonctionnalites', languages: { fr: '/pro/fonctionnalites', en: '/pro/en/fonctionnalites' } },
};

export default function Page() {
  return <FeaturesPage lang="en" />;
}
