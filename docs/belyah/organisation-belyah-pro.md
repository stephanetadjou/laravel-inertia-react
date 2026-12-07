# Organisation produit : belyah.com (vitrine) et pro.belyah.com (logiciel)

Décision de STEPH2 du 04/12/2026, gardée comme référence. **Rien n'est développé sans demande.**

## La décision
- **belyah.com** : la marketplace, plus un **compte pro léger** pour créer sa vitrine en 5 minutes, gérer son compte et répondre aux messages des clients de la marketplace (chat manuel). Gratuit.
- **pro.belyah.com** : le logiciel complet (Belyah Pro, propulsé par ClientlyX) pour les pros plus engagés : agenda et RDV, suivi client, caisse, assistant IA WhatsApp, tous les modules.

## Les règles retenues (proposition reçue)
1. **Un seul compte et une seule base de données** pour les deux espaces : une prestation ou un prix changé d'un côté l'est aussi de l'autre.
2. **Connexion partagée (SSO)** sur `.belyah.com` : connecté sur belyah.com, le pro arrive déjà connecté sur pro.belyah.com.
3. **Bouton « pont »** dans le compte belyah.com : « Gérer mon activité (agenda, caisse, IA WhatsApp) ». Sans le logiciel : essai gratuit de 14 jours. Avec : accès direct au tableau de bord.
4. **Chat :** sur l'offre gratuite, réponse manuelle du pro ; avec le logiciel, l'assistant IA répond sur le chat de la vitrine et sur WhatsApp, et toutes les conversations remontent dans la boîte de réception de pro.belyah.com. Quand le pro écrit lui-même, l'IA se met en pause sur la discussion.
5. **Offres et paiements gérés uniquement dans pro.belyah.com** (plan, Mobile Money, quota de messages WhatsApp).

## Offres proposées (à valider, prix provisoires)
| | Belyah Vitrine | Belyah Pro | Belyah Business |
|---|---|---|---|
| Prix | gratuit à vie | 10 000 à 15 000 FCFA / mois | 25 000 à 35 000 FCFA / mois |
| Pour qui | indépendants, photographes débutants, coachs solo | salons, instituts, studios (1 à 3 postes) | grands salons, spas, salles de sport |
| Vitrine | 10 photos + tarifs | illimitée, photos HD, vidéos | illimitée + mise en avant dans le quartier |
| RDV | demande de RDV simple | agenda en temps réel | agenda multi-employés / cabines |
| WhatsApp et IA | notifications de base | assistant IA 24/7 + 100 rappels / mois | 300 rappels et relances / mois + campagnes |
| Gestion | non | fichier clients + encaissements de base | caisse complète, équipe, commissions, statistiques |

Essai gratuit de 14 jours de Belyah Pro à l'inscription, sans carte bancaire.

## État du code au 04/12/2026 (écarts à traiter)
- **Comptes séparés (voulu) :** sur belyah.com, le pro se connecte avec son seul numéro WhatsApp et un code, à dessein pour créer sa vitrine en 5 minutes (`marketplace_accounts`, `App\Services\FahberAuth`) ; sur le logiciel, avec un e-mail et un mot de passe (`users`). La création d'une vitrine crée bien l'entreprise dans le logiciel (même base), mais **il n'y a pas de connexion partagée (SSO)** entre les deux.
- **Offres :** le logiciel a déjà des packs (`config/nentix.php` : gratuit, solo, equipe, premium, entreprise ; `Organization::pack()`), à aligner sur Vitrine / Pro / Business. Contrôle par pack désactivé par défaut (`NENTIX_ENFORCE_PACKS`).
- **Crédits de messages :** déjà en place (`organizations.message_credits`, recharge dans /admin).
- **Pause de l'IA quand le pro écrit :** « Prendre la main » existe (robot coupé 30 jours) ; pas de pause automatique de 2 h.
- **Paiement Mobile Money :** pas fait.
- **Habillage Belyah de pro.belyah.com :** fait le 06/12/2026 (marque par entreprise : une entreprise créée depuis une vitrine s'affiche en Belyah, réglage dans l'admin).
