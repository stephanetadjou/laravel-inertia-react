import type { Metadata } from 'next';
import { MyAppointments } from '@/components/MyAppointments';

export const metadata: Metadata = { title: 'Mes RDV' };

export default function Page() {
  return <MyAppointments />;
}
