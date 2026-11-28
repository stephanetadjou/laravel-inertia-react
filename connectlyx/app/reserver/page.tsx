import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BookingFlow } from '@/components/BookingFlow';

export const metadata: Metadata = { title: 'Réserver' };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-72 max-w-xl animate-pulse rounded-2xl bg-soft" />}>
      <BookingFlow />
    </Suspense>
  );
}
