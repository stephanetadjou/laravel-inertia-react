import Link from 'next/link';

/** Offre de lancement pour les pros : 7 jours gratuits puis 1er mois à prix réduit (à ajuster ou retirer ici). */
export const LAUNCH_OFFER = { seats: 50, text: '7 jours gratuits, puis 1er mois dès 2 500 FCFA' };

export function LaunchOffer({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`bg-gradient-to-r from-[#E8C07D] to-[#16807A] text-white ${compact ? 'rounded-2xl' : ''}`}>
      <div className="mx-auto flex max-w-wide flex-col items-center justify-between gap-3 px-4 py-3 text-center sm:flex-row sm:text-left">
        <p className="text-sm font-semibold md:text-base">
          🎁 Offre de lancement : <b>{LAUNCH_OFFER.text}</b> pour les {LAUNCH_OFFER.seats} premiers pros inscrits.
        </p>
        <Link href="/ajouter/" className="shrink-0 rounded-full bg-white px-5 py-2 text-sm font-bold text-navy hover:brightness-95">J’en profite</Link>
      </div>
    </div>
  );
}
