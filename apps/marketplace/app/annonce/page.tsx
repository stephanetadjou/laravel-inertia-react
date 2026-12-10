import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RequestForm } from '@/components/RequestForm';

export const metadata: Metadata = { title: 'Publier une annonce' };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />}>
      <RequestForm />
    </Suspense>
  );
}
