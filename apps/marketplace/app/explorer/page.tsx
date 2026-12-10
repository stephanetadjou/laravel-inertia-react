import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BusinessList } from '@/components/BusinessList';

export const metadata: Metadata = { title: 'Entreprises et coachs' };

/* Entreprises : la liste des pros, la carte à côté, recherche et filtres. */
export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-72 max-w-page animate-pulse rounded-2xl bg-soft" />}>
      <BusinessList />
    </Suspense>
  );
}
