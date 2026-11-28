import type { Metadata } from 'next';
import { Soon } from '@/components/Soon';

export const metadata: Metadata = { title: 'Publier une annonce' };

export default function Page() {
  return <Soon icon="📣" title="Publier une demande" text="Bientôt : décrivez votre besoin (nounou, prof, chambre…), Fahber prévient les profils proches qui y répondent." />;
}
