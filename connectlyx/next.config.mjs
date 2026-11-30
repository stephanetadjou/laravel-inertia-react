import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {(phase: string) => import('next').NextConfig} */
export default function config(phase) {
  const base = {
    trailingSlash: true, // chaque page = dossier/index.html : marche chez tous les hébergeurs
    images: { unoptimized: true },
  };

  // En développement, /pro/… est servi par le site ClientlyX (npm run dev dans docs/clientlyx-site),
  // comme sur le domaine assemblé où ClientlyX vit sous /pro.
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    const pro = process.env.CLIENTLYX_DEV_URL || 'http://localhost:3000';
    return {
      ...base,
      async rewrites() {
        return [
          { source: '/pro', destination: `${pro}/pro/` },
          // Fichiers (scripts, images, données) : tels quels ; pages : avec la barre finale
          // qu'attend le site ClientlyX (trailingSlash), sinon il redirige en boucle.
          { source: '/pro/_next/:path*', destination: `${pro}/pro/_next/:path*` },
          { source: '/pro/:file(.*\\.[a-zA-Z0-9]+)', destination: `${pro}/pro/:file` },
          { source: '/pro/:path*', destination: `${pro}/pro/:path*/` },
        ];
      },
    };
  }

  // Site 100 % statique : déployé sur Azure Static Web Apps.
  return { ...base, output: 'export' };
}
