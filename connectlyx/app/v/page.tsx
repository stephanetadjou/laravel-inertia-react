import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BusinessPage } from '@/components/BusinessPage';

// Mini-site d'un pro : /v/?s={slug}, sa vitrine sans le menu Belyah (plus tard : nom.belyah.com).
export const metadata: Metadata = { title: 'Vitrine', robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto mt-10 h-64 max-w-page animate-pulse rounded-2xl bg-soft" />}>
      <BusinessPage mini />
    </Suspense>
  );
}
