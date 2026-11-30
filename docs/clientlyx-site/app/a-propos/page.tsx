import type { Metadata } from 'next';
import { AboutPage } from '@/components/pages/AboutPage';

export const metadata: Metadata = {
  title: "À propos",
  description: "ClientlyX, by Mercure Solutions : nous aidons les PME africaines à mieux connaître leurs clients.",
  alternates: { canonical: '/pro/a-propos', languages: { fr: '/pro/a-propos', en: '/pro/en/a-propos' } },
};

export default function Page() {
  return <AboutPage lang="fr" />;
}
