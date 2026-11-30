import type { Metadata } from 'next';
import { AssistantPage } from '@/components/pages/AssistantPage';

export const metadata: Metadata = {
  title: 'Assistant IA WhatsApp : chaque message devient un rendez-vous',
  description: 'L’assistant ClientlyX répond à vos clients sur WhatsApp 24 h/24 avec vos prix, vos horaires et vos vrais créneaux, réserve les rendez-vous et vous passe la main quand il le faut.',
  alternates: { canonical: '/pro/assistant-ia', languages: { fr: '/pro/assistant-ia', en: '/pro/en/assistant-ia' } },
};

export default function Page() {
  return <AssistantPage lang="fr" />;
}
