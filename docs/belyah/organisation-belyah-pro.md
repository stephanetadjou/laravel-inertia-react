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

## Offres (alignées sur le site pro et le logiciel, 07/12/2026)
La grille Vitrine / Pro / Business proposée le 04/12 est remplacée par celle du site pro et du logiciel (`Organization::PLANS`, `config/nentix.php`) :

| | Gratuit (vitrine) | Solo | Équipe | Premium | Entreprise |
|---|---|---|---|---|---|
| Prix / mois | 0 | 9 900 FCFA | 24 900 FCFA | 49 900 FCFA | sur devis |
| Vitrine | carte de visite, chat manuel | ✓ | ✓ | ✓ | ✓ |
| Rappels automatiques | non | ✓ | ✓ | ✓ | ✓ |
| Assistant IA WhatsApp | non | 300 réponses / mois | 1 500 / mois | 5 000 / mois | ✓ |
| Messages automatiques inclus | non | 300 / mois | 1 000 / mois | 3 000 / mois | ✓ |
| Essai 14 jours (pack Équipe) | 25 messages automatiques, 50 réponses de l’assistant | | | | |
| Cartes digitales | 1 | 3 | 30 | illimité | illimité |
| Connexion assistée du numéro du pro | non | offerte aux premiers salons, puis 15 000 FCFA une fois | idem | offerte | offerte |

**WhatsApp au lancement (15/12/2026) : deux options, même abonnement.**
- **Numéro Belyah (relais, par défaut)** : les clientes écrivent au numéro Belyah ou depuis la vitrine ; réponses automatiques, assistant IA, rappels au nom du salon, alerte au pro ; le pro garde son WhatsApp Business et voit / reprend les conversations dans Discussions. Belyah paie Meta : quotas de messages et de réponses IA de l'offre. Limite Meta partagée par tous les salons tant que Mercure Solutions n'est pas vérifiée (250 destinataires / 24 h) : priorité aux rappels.
- **Connexion assistée (numéro du pro)** : le pro crée son compte Meta avec l'équipe (environ 45 min, guide de Paramètres › WhatsApp) ; pas besoin des documents de Mercure. Dès Solo, après l'essai ; offerte aux premiers salons (nombre à fixer), puis 15 000 FCFA une fois, toujours offerte en Premium et avec l'abonnement annuel. Sans coexistence (réservée pour l'instant à la connexion en 5 minutes), le numéro quitte l'application WhatsApp Business : proposer un second numéro dédié, ou le numéro seulement dans Belyah. Messages facturés par Meta au pro : pas de quota de messages Belyah (`Store::usesOwnWhatsAppAccount`). Réponses IA : même quota que l'offre.
- Après la vérification de Mercure Solutions : connexion en 5 minutes (inscription intégrée Meta), sans aide de l'équipe.

Essai gratuit de 14 jours de Belyah Pro (pack Équipe), démarré dans Mon offre après la création de l'accès, sans carte bancaire.

## État du code au 07/12/2026 (branche feat/connectlyx)
- **Connexion par WhatsApp seul sur belyah.com (voulu) :** le pro crée sa vitrine en 5 minutes avec son numéro WhatsApp et un code (`marketplace_accounts`, `App\Services\FahberAuth`). La création de la vitrine crée aussi l'entreprise et son compte dans le logiciel (même base).
- **Pont vers le logiciel :** fait. Le bouton « Gérer mon activité » de l'espace Gérer (`connectlyx/components/Manage.tsx`) crée un lien à usage unique de 2 minutes (`POST …/manage/bridge`, `/pont/{token}`, `BelyahBridgeController`). Première fois : page « Créer mon accès » (`/acces`), où le pro choisit son **e-mail ou son numéro** et un **mot de passe**, puis Mon offre (essai ou souscription). Ensuite : page de connexion (e-mail ou numéro), ou directement le logiciel si la session est ouverte.
- **Essai de 14 jours :** démarré par le pro dans Paramètres › Mon offre (`Billing::startTrial` : un seul essai par entreprise, rappels J-3, J-1, J0) ; jamais automatique. Un essai terminé rend l'offre souscrite (`Organization::pack()`).
- **Offres :** noms et prix alignés (tableau ci-dessus). Le contrôle des modules par offre reste désactivé par défaut (`NENTIX_ENFORCE_PACKS`), pour ne pas retirer de modules aux comptes existants.
- **Crédits de messages :** en place (`organizations.message_credits`, recharge dans /admin).
- **Pause de l'IA quand le pro écrit :** faite. Une réponse du pro (Discussions ou chat de la vitrine) coupe l'assistant 2 h sur la discussion (`Contact::pauseBotForHuman`) ; « Prendre la main » garde sa coupure de 30 jours.
- **Paiement Mobile Money :** manuel, sans connexion à Airtel ou Moov. Chaque entreprise a un **code client fixe** (`organizations.client_code`, ex. BY48215), affiché dans Mon offre et dans /admin ; le pro l'indique dans le motif de chaque paiement (référence de la demande : `BY48215-3`), l'équipe valide le paiement dans /admin. Pas de paiement automatique pour l'instant (décision du 07/12/2026).
- **Habillage Belyah de pro.belyah.com :** fait le 06/12/2026 (marque par entreprise).
