# ConnectlyX (connect.clientlyx.com)

La vitrine sociale de la ville : les habitants trouvent un professionnel, voient ses offres, réservent et lui écrivent ; les entreprises publient leur vitrine, leurs bons plans et leurs événements.

## Architecture

- Projet **Next.js autonome** à la racine du dépôt (`connectlyx/`), comme le site vitrine ClientlyX. Site statique (`output: 'export'`), mobile first.
- **Aucun accès direct à la base** : tout passe par l'API publique du SaaS ClientlyX (Laravel), `/api/public/v1/marketplace/*` (`app/Http/Controllers/Api/MarketplaceController.php`).
- Le SaaS reste la seule source de vérité (entreprises, catalogue, réservations, fiches clients, discussions).
- Écrire à une entreprise ou publier une annonce demande une connexion par code OTP envoyé sur WhatsApp (via l'API WhatsApp ClientlyX).

```
Habitants / entreprises ──► ConnectlyX (Next.js, CDN) ──HTTPS──► API ClientlyX (Laravel) ──► base unique
                                                                     └─► WhatsApp (OTP, alertes), IA
```

## Démarrer

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL = adresse du SaaS (vide = données d'exemple)
npm install
npm run dev                  # http://localhost:3001
npm run build                # dossier out/ à déployer
```
