'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getTips, type Tip, tipUrl } from '@/lib/tips';

/** Vitrine › « Ses conseils » : les conseils publiés par ce pro (rien s'il n'en a pas). */
export function ProTips({ slug, name }: { slug: string; name: string }) {
  const [tips, setTips] = useState<Tip[]>([]);
  useEffect(() => { getTips().then((d) => setTips(d.tips.filter((t) => t.author?.slug === slug))); }, [slug]);
  if (tips.length === 0) return null;

  return (
    <section id="conseils">
      <h2 className="font-display text-2xl font-bold sm:text-3xl">Les conseils de {name}</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {tips.map((t) => (
          <li key={t.slug}>
            <Link href={tipUrl(t.slug)} className="block h-full rounded-2xl bg-white p-4 ring-1 ring-line hover:shadow-float">
              <span className="text-xs font-semibold text-green-text">💡 {t.theme_label}</span>
              <b className="mt-1 block leading-snug">{t.title}</b>
              <span className="mt-1 line-clamp-2 block text-sm text-muted">{t.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
