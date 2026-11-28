import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RequestFollow } from '@/components/RequestFollow';

export const metadata: Metadata = { title: 'Votre annonce' };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />}>
      <RequestFollow />
    </Suspense>
  );
}
