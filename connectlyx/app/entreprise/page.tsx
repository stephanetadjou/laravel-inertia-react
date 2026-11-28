import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BusinessPage } from '@/components/BusinessPage';

// Site statique : la fiche est /entreprise/?s={slug}, chargée depuis l'API au navigateur.
export const metadata: Metadata = { title: 'Fiche entreprise' };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-10 h-64 max-w-page animate-pulse rounded-2xl bg-soft" />}>
      <BusinessPage />
    </Suspense>
  );
}
