import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/seo';

export const dynamic = 'force-static';

/* Moteurs de recherche et assistants IA bienvenus ; espaces personnels exclus. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/gerer/', '/profil/', '/messages/', '/mes-rdv/', '/discussion/'] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
