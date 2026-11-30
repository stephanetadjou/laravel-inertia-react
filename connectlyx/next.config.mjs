/** @type {import('next').NextConfig} */
const nextConfig = {
  // Site 100 % statique : déployé sur Azure Static Web Apps.
  output: 'export',
  // Build d'assemblage dans un dossier à part : ne casse pas le serveur de développement.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  trailingSlash: true, // chaque page = dossier/index.html : marche chez tous les hébergeurs
  images: { unoptimized: true },
};
export default nextConfig;
