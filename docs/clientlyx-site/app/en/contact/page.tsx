import type { Metadata } from 'next';
import { ContactPage } from '@/components/pages/ContactPage';

export const metadata: Metadata = {
  title: "Contact",
  description: "A question, a quote, a demo: we answer you on WhatsApp the same day.",
  alternates: { canonical: '/en/contact', languages: { fr: '/contact', en: '/en/contact' } },
};

export default function Page() {
  return <ContactPage lang="en" />;
}
