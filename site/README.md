# Site public (un seul domaine)

Relie les deux sites existants, sans les réécrire :

| Chemin | Site | Dossier |
|---|---|---|
| `/` | ConnectlyX, la marketplace (réserver un pro) | `connectlyx/` |
| `/pro/…` | ClientlyX, le site des professionnels (`/pro/tarifs`, `/pro/demo`, `/pro/en`…) | `docs/clientlyx-site/` (basePath `/pro`) |

Liens entre les deux : « Pour les entreprises » (ConnectlyX → `/pro`) et « Réserver un pro » (ClientlyX → `/`).

## Assembler

```bash
node site/assemble.mjs --build     # build des deux sites puis assemblage dans site/out
npx serve site/out                 # aperçu local
```

Sans `--build`, le script réutilise les dossiers `out/` déjà construits.
`CONNECTLYX_DIR` et `CLIENTLYX_DIR` changent l'emplacement des sites (ex. le worktree ConnectlyX).

`site/out` se déploie tel quel sur Azure Static Web Apps.
