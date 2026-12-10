import type { Metadata } from 'next';
import { HomePage } from '@/components/pages/HomePage';
import { brand } from '@/lib/en/site';

export const metadata: Metadata = {
  title: { absolute: `ClientlyX · ${brand.promise}` },
  description: brand.description,
  alternates: { canonical: '/pro/en', languages: { fr: '/pro/', en: '/pro/en' } },
  openGraph: { locale: 'en_GB', description: brand.description },
};

export default function HomeEn() {
  return <HomePage lang="en" />;
}
