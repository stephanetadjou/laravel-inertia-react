import type { Metadata } from 'next';
import { IndustriesPage } from '@/components/pages/IndustriesPage';

export const metadata: Metadata = {
  title: "Industries",
  description: "Beauty, health, fitness, training, agencies, real estate, automotive, home services, events: ClientlyX runs service businesses and their bookings.",
  alternates: { canonical: '/pro/en/activites', languages: { fr: '/pro/activites', en: '/pro/en/activites' } },
};

export default function Page() {
  return <IndustriesPage lang="en" />;
}
