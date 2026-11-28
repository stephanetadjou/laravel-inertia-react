import type { Metadata } from 'next';
import { Soon } from '@/components/Soon';

export const metadata: Metadata = { title: 'Profil' };

export default function Page() {
  return <Soon icon="👤" title="Votre profil" text="Bientôt : connexion par code WhatsApp, vos annonces, vos entreprises suivies et l’espace pour gérer votre entreprise." />;
}
