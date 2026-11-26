# ConnectlyX (connect.clientlyx.com)

Annuaire public des entreprises ClientlyX : recherche par pays, ville et activité, fiche entreprise (prestations, produits, adresses), demande de contact et prise de rendez-vous.

- Next.js 15, site 100 % statique (`output: 'export'`), même thème que `docs/clientlyx-site`.
- Données : uniquement l'API publique du SaaS (`/api/public/v1/marketplace`, `App\Http\Controllers\Api\MarketplaceController`), jamais la base en direct. Voir `lib/api.ts`.
- Fiche : `/entreprise/?s={slug}`. Rendez-vous : page `/rdv/{slug}?utm_source=connectlyx` du SaaS (fiche client créée avec la source « marketplace »).
- Une entreprise apparaît quand elle publie sa vitrine (SaaS › Paramètres › Ma page en ligne › Ma vitrine sur ConnectlyX).

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL vide = entreprises d'exemple
npm install
npm run dev                  # http://localhost:3001
npm run build                # dossier out/ à déployer
```
