import type { Metadata } from 'next';
import { DigitalCardPage } from '@/components/pages/DigitalCardPage';

export const metadata: Metadata = {
  title: "Free digital business card",
  description: "Create your digital business card for free in 5 minutes: WhatsApp, call, contact, booking and QR code. Every contact becomes a customer record in ClientlyX.",
  alternates: { canonical: '/pro/en/carte-digitale', languages: { fr: '/pro/carte-digitale', en: '/pro/en/carte-digitale' } },
};

export default function Page() {
  return <DigitalCardPage lang="en" />;
}
