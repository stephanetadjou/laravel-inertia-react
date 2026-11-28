import type { Metadata } from 'next';
import { AddBusiness } from '@/components/AddBusiness';

export const metadata: Metadata = { title: 'Créer une annonce' };

export default function Page() {
  return (
    <>
      <section className="cx-network text-white">
        <div className="mx-auto max-w-page px-4 pb-20 pt-12">
          <h1 className="max-w-2xl font-display text-4xl font-bold leading-tight">
            Créez l’annonce de votre entreprise, <em className="text-sun">gratuitement</em>.
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/80">
            En quelques minutes, votre vitrine est en ligne sur ConnectlyX et votre espace ClientlyX est prêt : fiches clients, catalogue, demandes reçues sur WhatsApp. Offre Gratuit, sans carte bancaire.
          </p>
        </div>
      </section>
      <AddBusiness />
    </>
  );
}
