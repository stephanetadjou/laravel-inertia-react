import type { Metadata } from 'next';
import { AllEvents } from '@/components/Events';

export const metadata: Metadata = { title: 'Événements' };

export default function Page() {
  return <AllEvents />;
}
