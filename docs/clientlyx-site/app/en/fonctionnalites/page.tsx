import type { Metadata } from 'next';
import { FeaturesPage } from '@/components/pages/FeaturesPage';

export const metadata: Metadata = {
  title: 'Features',
  description: 'Calendar, online booking, customer file, RFM segments, leaving alerts, WhatsApp follow-ups, checkout, loyalty and a daily report.',
  alternates: { canonical: '/en/fonctionnalites', languages: { fr: '/fonctionnalites', en: '/en/fonctionnalites' } },
};

export default function Page() {
  return <FeaturesPage lang="en" />;
}
