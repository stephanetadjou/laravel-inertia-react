import type { Metadata } from 'next';
import { DigitalCardPage } from '@/components/pages/DigitalCardPage';

export const metadata: Metadata = {
  title: "Free digital business card",
  description: "Create your digital business card for free in 5 minutes: WhatsApp, call, contact, booking and QR code. Every contact becomes a customer record in ClientlyX.",
  alternates: { canonical: '/en/carte-digitale', languages: { fr: '/carte-digitale', en: '/en/carte-digitale' } },
};

export default function Page() {
  return <DigitalCardPage lang="en" />;
}
