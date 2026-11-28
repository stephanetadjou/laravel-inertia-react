import type { Metadata } from 'next';
import { CreateWizard } from '@/components/CreateWizard';

export const metadata: Metadata = { title: 'Créer mon entreprise' };

/* Créer son entreprise en 5 minutes, visible tout de suite sur Fahber. */
export default function Page() {
  return <CreateWizard />;
}
