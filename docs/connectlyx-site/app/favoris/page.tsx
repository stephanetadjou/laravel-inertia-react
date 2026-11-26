import type { Metadata } from 'next';
import { SavedList } from '@/components/SavedList';

export const metadata: Metadata = { title: 'Mes favoris' };

export default function Page() {
  return <SavedList kind="favoris" />;
}
