import type { Metadata } from 'next';
import { AboutPage } from '@/components/pages/AboutPage';

export const metadata: Metadata = {
  title: "About",
  description: "ClientlyX, by Mercure Solutions: we help African SMEs know their customers better.",
  alternates: { canonical: '/en/a-propos', languages: { fr: '/a-propos', en: '/en/a-propos' } },
};

export default function Page() {
  return <AboutPage lang="en" />;
}
