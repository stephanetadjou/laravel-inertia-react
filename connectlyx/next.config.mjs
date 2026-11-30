import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {(phase: string) => import('next').NextConfig} */
export default function config(phase) {
  const base = {
    // Build d'assemblage dans un dossier à part : ne casse pas le serveur de développement.
    distDir: process.env.NEXT_DIST_DIR || '.next',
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
          { source: '/pro/:path*', destination: `${pro}/pro/:path*` },
        ];
      },
    };
  }

  // Site 100 % statique : déployé sur Azure Static Web Apps.
  return { ...base, output: 'export' };
}
