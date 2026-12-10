import type { MetadataRoute } from 'next';
import { SITE, cityTrades, seoBusinesses } from '@/lib/seo';
import { getTips, tipUrl } from '@/lib/tips';

export const dynamic = 'force-static';

/* Plan du site pour Google : accueil, site pro, vitrines et pages ville × métier. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [businesses, pages, { tips }] = await Promise.all([seoBusinesses(), cityTrades(), getTips()]);

  return [
    { url: `${SITE}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE}/pro/`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE}/pro/tarifs/`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE}/conseils/`, changeFrequency: 'weekly', priority: 0.7 },
    ...tips.map((t) => ({ url: `${SITE}${tipUrl(t.slug)}`, lastModified: t.published_at ?? undefined, changeFrequency: 'monthly' as const, priority: 0.5 })),
    ...pages.map((p) => ({ url: `${SITE}/trouver/${p.ville}/${p.trade.key}/`, changeFrequency: 'daily' as const, priority: 0.7 })),
    ...businesses.map((b) => ({ url: `${SITE}/pros/${b.slug}/`, lastModified: b.updated_at ?? undefined, changeFrequency: 'weekly' as const, priority: 0.6 })),
  ];
}
