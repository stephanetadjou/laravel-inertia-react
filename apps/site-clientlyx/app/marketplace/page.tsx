import type { Metadata } from 'next';
import { MarketplacePage } from '@/components/pages/MarketplacePage';

export const metadata: Metadata = {
  title: 'Marketplace',
  description: "La marketplace ClientlyX rend votre entreprise visible et permet à vos futurs clients de réserver en ligne.",
  alternates: { canonical: '/pro/marketplace', languages: { fr: '/pro/marketplace', en: '/pro/en/marketplace' } },
};

export default function Page() {
  return <MarketplacePage lang="fr" />;
}
