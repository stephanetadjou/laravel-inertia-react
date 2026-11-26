import type { Metadata } from 'next';
import { AllDeals } from '@/components/Deals';

export const metadata: Metadata = { title: 'Bons plans du jour' };

export default function Page() {
  return <AllDeals />;
}
