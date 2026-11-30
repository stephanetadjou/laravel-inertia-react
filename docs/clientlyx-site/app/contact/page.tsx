import type { Metadata } from 'next';
import { ContactPage } from '@/components/pages/ContactPage';

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question, un devis, une démo : nous vous répondons sur WhatsApp dans la journée.",
  alternates: { canonical: '/pro/contact', languages: { fr: '/pro/contact', en: '/pro/en/contact' } },
};

export default function Page() {
  return <ContactPage lang="fr" />;
}
