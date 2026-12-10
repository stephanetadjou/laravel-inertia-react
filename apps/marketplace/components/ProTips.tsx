'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getTips, type Tip, tipImage, tipUrl } from '@/lib/tips';

/** Vitrine › « Conseils & Astuces » : les conseils publiés par ce pro (rien s'il n'en a pas). */
/** univers : sans conseil du pro, on montre ceux de son univers (mini-site : la page n'est jamais vide). */
export function ProTips({ slug, univers, bare = false }: { slug: string; name?: string; univers?: string | null; bare?: boolean }) {
  const [tips, setTips] = useState<Tip[]>([]);
  useEffect(() => {
    getTips().then((d) => {
      const own = d.tips.filter((t) => t.author?.slug === slug);
      setTips(own.length || !univers ? own : d.tips.filter((t) => t.univers === univers).slice(0, 6));
    });
  }, [slug, univers]);
  if (tips.length === 0) return null;

  return (
    <section id="conseils">
      {!bare && <h2 className="font-display text-2xl font-bold sm:text-3xl">Conseils &amp; Astuces</h2>}
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {tips.map((t) => (
          <li key={t.slug}>
            <Link href={tipUrl(t.slug)} className="block h-full overflow-hidden rounded-2xl bg-white ring-1 ring-line hover:shadow-float">
              <img src={tipImage(t)} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
              <div className="p-4">
                <span className="text-xs font-semibold text-green-text">💡 {t.theme_label} · {t.reading_minutes} min de lecture</span>
                <b className="mt-1 block leading-snug">{t.title}</b>
                <span className="mt-1 line-clamp-2 block text-sm text-muted">{t.summary}</span>
                <span className="mt-2 block text-sm font-semibold text-green-text">Lire l’article →</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
