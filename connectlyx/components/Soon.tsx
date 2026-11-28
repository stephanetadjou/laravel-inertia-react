import Link from 'next/link';

/* Écran d'attente pour une étape du parcours pas encore livrée (pas de faux contenu). */
export function Soon({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <div className="text-5xl">{icon}</div>
      <h1 className="mt-4 font-display text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">{text}</p>
      <Link href="/explorer/" className="cx-btn mt-6">Trouver une entreprise</Link>
    </div>
  );
}
