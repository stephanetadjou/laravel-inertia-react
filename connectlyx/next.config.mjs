/** @type {() => import('next').NextConfig} */
export default function config() {
  const base = {
    trailingSlash: true, // chaque page = dossier/index.html : marche chez tous les hébergeurs
    images: { unoptimized: true },
  };

  // Site 100 % statique : déployé sur Azure Static Web Apps.
  return { ...base, output: 'export' };
}
