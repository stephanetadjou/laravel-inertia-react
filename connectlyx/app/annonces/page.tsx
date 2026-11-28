import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RequestList } from '@/components/RequestList';

export const metadata: Metadata = { title: 'Annonces' };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />}>
      <RequestList />
    </Suspense>
  );
}
