import type { Metadata } from 'next';
import { MarketplacePage } from '@/components/pages/MarketplacePage';

export const metadata: Metadata = {
  title: 'Marketplace',
  description: "The ClientlyX marketplace makes your business visible and lets your future customers book online.",
  alternates: { canonical: '/en/marketplace', languages: { fr: '/marketplace', en: '/en/marketplace' } },
};

export default function Page() {
  return <MarketplacePage lang="en" />;
}
