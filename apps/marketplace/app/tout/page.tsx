import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AllResults } from '@/components/AllResults';

export const metadata: Metadata = { title: 'Tout à Libreville' };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-64 max-w-page animate-pulse rounded-2xl bg-soft" />}>
      <AllResults />
    </Suspense>
  );
}
