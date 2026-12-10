'use client';

import { useEffect, useState } from 'react';

/** Lien court de la vitrine : https://clientlyx.com/<slug> (domaine du site en cours en local). */
export function showcaseLink(slug: string): string {
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? (typeof window !== 'undefined' ? window.location.origin : 'https://clientlyx.com')).replace(/\/$/, '');
  return `${site}/${slug}`;
}

/** Copier le lien court, l'envoyer sur WhatsApp ou par le partage du téléphone. */
export function ShareShowcase({ slug, name, dark = false, path }: { slug: string; name: string; dark?: boolean; path?: string }) {
  const [url, setUrl] = useState(`https://clientlyx.com/${slug}`);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    // path : un autre lien que le lien court (ex. la vitrine Belyah /entreprise/?s=…).
    setUrl(path ? `${(process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin).replace(/\/$/, '')}${path}` : showcaseLink(slug));
    setCanShare(typeof navigator !== 'undefined' && 'share' in navigator);
  }, [slug, path]);

  const text = `Découvrez ${name} et réservez en ligne : ${url}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('Copiez ce lien :', url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const box = dark ? 'bg-white/10 text-white ring-white/20' : 'bg-white text-ink ring-line';
  const btn = dark ? 'bg-white text-ink hover:bg-sun' : 'bg-navy text-white hover:bg-blue';

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <span className={`flex min-w-0 flex-1 items-center gap-2 rounded-full px-4 py-2.5 text-sm ring-1 ${box}`}>
        <span aria-hidden>🔗</span>
        <span className="truncate font-semibold">{url.replace(/^https?:\/\//, '')}</span>
      </span>
      <div className="flex gap-2">
        <button type="button" onClick={copy} className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${btn}`}>{copied ? '✓ Copié' : 'Copier'}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white hover:brightness-95">WhatsApp</a>
        {canShare && (
          <button type="button" onClick={() => navigator.share({ title: name, text, url }).catch(() => {})} className={`rounded-full px-4 py-2.5 text-sm font-semibold ring-1 ${box}`}>Partager</button>
        )}
      </div>
    </div>
  );
}
