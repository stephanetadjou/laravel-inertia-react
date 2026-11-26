import type { Metadata } from 'next';
import { SavedList } from '@/components/SavedList';

export const metadata: Metadata = { title: 'Mes RDV' };

export default function Page() {
  return <SavedList kind="rdv" />;
}
