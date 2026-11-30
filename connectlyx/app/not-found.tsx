'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CardView } from '@/components/CardView';
import { type BusinessDetail, getBusiness } from '@/lib/api';

/*
 * Page introuvable, qui sert aussi de lien court des vitrines :
 * clientlyx.com/salon-kalia ouvre la vitrine de l'entreprise « salon-kalia ».
 * Le site est statique : c'est cette page (404.html) qui reçoit toute adresse inconnue.
 */
export default function NotFound() {
  const router = useRouter();
  const [missing, setMissing] = useState(false);
  const [card, setCard] = useState<BusinessDetail | null>(null);

  useEffect(() => {
    const slug = window.location.pathname.match(/^\/([a-z0-9][a-z0-9-]{1,80})\/?$/i)?.[1]?.toLowerCase();
    if (!slug) {
      setMissing(true);
      return;
    }
    getBusiness(slug)
      .then((b) => {
        if (!b) return setMissing(true);
        // Le lien court affiche la carte digitale de l'entreprise (format téléphone), à la même adresse.
        setCard(b);
      })
      .catch(() => setMissing(true));
  }, [router]);

  if (card) return <CardView b={card} />;

  return (
    <div className="mx-auto max-w-page px-4 py-20 text-center">
      {missing ? (
        <>
          <p className="text-5xl" aria-hidden>🔎</p>
          <h1 className="mt-4 font-display text-2xl font-bold">Cette page n’existe pas</h1>
          <p className="mt-2 text-muted">Le lien est peut-être incomplet, ou la vitrine n’est plus en ligne.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/" className="cx-btn rounded-full px-5">Accueil</Link>
            <Link href="/explorer/" className="cx-btn-ghost rounded-full px-5">Voir les entreprises</Link>
          </div>
        </>
      ) : (
        <p className="text-muted">Ouverture de la vitrine…</p>
      )}
    </div>
  );
}
