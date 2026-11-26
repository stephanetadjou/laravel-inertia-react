import type { Metadata } from 'next';
import { ContactPage } from '@/components/pages/ContactPage';

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question, un devis, une démo : nous vous répondons sur WhatsApp dans la journée.",
  alternates: { canonical: '/contact', languages: { fr: '/contact', en: '/en/contact' } },
};

export default function Page() {
  return <ContactPage lang="fr" />;
}
