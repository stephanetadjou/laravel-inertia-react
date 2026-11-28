import type { Metadata } from 'next';
import { Soon } from '@/components/Soon';

export const metadata: Metadata = { title: 'Messages' };

export default function Page() {
  return <Soon icon="💬" title="Vos discussions" text="Bientôt : discutez avec les entreprises et leur assistant IA ici, après une connexion par code WhatsApp. En attendant, écrivez-leur depuis leur fiche." />;
}
