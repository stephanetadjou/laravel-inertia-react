import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Manage } from '@/components/Manage';

export const metadata: Metadata = { title: 'Gérer mon entreprise' };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-72 max-w-2xl animate-pulse rounded-2xl bg-soft" />}>
      <Manage />
    </Suspense>
  );
}
