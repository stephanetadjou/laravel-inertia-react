// Assemble les deux sites statiques sur un même domaine, comme Fresha :
//   /            → ConnectlyX (marketplace : réserver un pro)
//   /pro/…       → site ClientlyX des professionnels (/pro/tarifs, /pro/demo, /pro/en…)
//
// Usage : node site/assemble.mjs [--build]
//   --build : lance d'abord `npm run build` dans chaque site.
// Dossiers (modifiables par variables d'environnement) :
//   CLIENTLYX_DIR  (défaut apps/site-clientlyx)
//   CONNECTLYX_DIR (défaut apps/marketplace)
// Résultat : tools/site-assembler/out, à déployer tel quel (Azure Static Web Apps).

import { execSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pro = resolve(root, process.env.CLIENTLYX_DIR ?? 'apps/site-clientlyx');
const market = resolve(root, process.env.CONNECTLYX_DIR ?? 'apps/marketplace');
const dest = join(root, 'tools', 'site-assembler', 'out');

for (const dir of [pro, market]) {
  if (!existsSync(join(dir, 'package.json'))) throw new Error(`Site introuvable : ${dir}`);
}

if (process.argv.includes('--build')) {
  // `next build` écrit dans .next, le dossier du serveur de développement : construire
  // pendant qu'un `npm run dev` tourne le casse. On refuse donc tant qu'il répond.
  for (const port of [3000, 3001]) {
    const up = await fetch(`http://localhost:${port}/`, { signal: AbortSignal.timeout(800) }).then(() => true, () => false);
    if (up) throw new Error(`Un serveur de développement tourne sur le port ${port} : arrêtez-le avant --build, puis relancez-le.`);
  }
  for (const dir of [pro, market]) {
    console.log(`→ build ${dir}`);
    execSync('npm run build', { cwd: dir, stdio: 'inherit' });
    // Le serveur de développement repartira d'un dossier propre.
    rmSync(join(dir, '.next'), { recursive: true, force: true });
  }
}

for (const dir of [pro, market]) {
  if (!existsSync(join(dir, 'out', 'index.html'))) throw new Error(`Pas de build dans ${dir}/out : relancez avec --build.`);
}

rmSync(dest, { recursive: true, force: true });

// 1. Site pros (construit avec basePath /pro) dans /pro.
cpSync(join(pro, 'out'), join(dest, 'pro'), { recursive: true });

// 2. Ses fichiers publics aussi à la racine (images, logos, assistant) : quelques pages
//    les appellent par « /images/… ». La marketplace garde la priorité sur les siens.
for (const entry of readdirSync(join(pro, 'public'))) {
  if (entry === 'staticwebapp.config.json') continue;
  cpSync(join(pro, 'public', entry), join(dest, entry), { recursive: true });
}

// 3. Marketplace à la racine, par-dessus.
cpSync(join(market, 'out'), dest, { recursive: true, force: true });

// 4. Azure Static Web Apps : toute adresse inconnue sert 404.html, qui ouvre la vitrine
//    d'un lien court (clientlyx.com/<entreprise>) ou affiche « page introuvable ».
writeFileSync(join(dest, 'staticwebapp.config.json'), JSON.stringify({ responseOverrides: { 404: { rewrite: '/404.html' } } }, null, 2));

console.log(`✓ Site assemblé dans ${dest}`);
console.log('  /  = ConnectlyX   ·   /pro = ClientlyX');
