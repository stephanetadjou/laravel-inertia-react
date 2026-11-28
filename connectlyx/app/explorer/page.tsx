import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Directory } from '@/components/Directory';

export const metadata: Metadata = { title: 'Explorer les entreprises' };

/* Explorer : l'annuaire des entreprises, filtres par secteur, ville et recherche. */
export default function Page() {
  return (
    <Suspense fallback={<div className="cx-network h-[420px]" />}>
      <Directory />
    </Suspense>
  );
}
