/** @type {import('next').NextConfig} */
const nextConfig = {
  // Site 100 % statique : déployé sur Azure Static Web Apps.
  output: 'export',
  // Site pros sous /pro : la racine du domaine est la marketplace ConnectlyX.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? '/pro',
  trailingSlash: true, // chaque page = dossier/index.html : marche chez tous les hébergeurs
  images: { unoptimized: true },
};
export default nextConfig;
