import type { Metadata } from 'next';
import { CardCreator } from '@/components/pro/CardCreator';

export const metadata: Metadata = {
  title: 'Carte de visite digitale gratuite pour les pros',
  description: 'Créez gratuitement votre carte de visite digitale Belyah : WhatsApp, appel, prise de rendez-vous et QR code personnalisé.',
};

/* Carte digitale : composer sa carte et son QR code, puis créer son compte Belyah. */
export default function Page() {
  return (
    <div className="bg-soft">
      <div className="mx-auto max-w-wide px-4 py-10 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-wider text-green-text">Gratuit · pour tous les pros</p>
        <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-5xl">Votre carte de visite digitale, avec votre QR code</h1>
        <p className="mt-3 max-w-2xl text-muted">WhatsApp, appel, enregistrement du contact et prise de rendez-vous en un geste. Composez votre carte, choisissez le style de votre QR code, puis créez votre compte pour la garder.</p>
        <div className="mt-8"><CardCreator lang="fr" /></div>
      </div>
    </div>
  );
}
