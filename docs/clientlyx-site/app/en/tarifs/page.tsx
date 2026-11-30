import type { Metadata } from 'next';
import { PricingPage } from '@/components/pages/PricingPage';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Free, Solo 9,900, Team 25,000, Premium 50,000 FCFA a month, Enterprise on quote. 14-day trial with no bank card, Mobile Money payment.',
  alternates: { canonical: '/pro/en/tarifs', languages: { fr: '/pro/tarifs', en: '/pro/en/tarifs' } },
};

export default function Page() {
  return <PricingPage lang="en" />;
}
