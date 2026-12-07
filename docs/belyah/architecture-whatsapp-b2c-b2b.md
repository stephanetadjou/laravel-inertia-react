# Architecture WhatsApp de Belyah : clients (B2C) et pros (B2B) sur le même numéro

Proposition reçue par STEPH2 le 04/12/2026, gardée comme référence. **Rien n'est développé à partir de ce document sans demande de STEPH2.**

## Ce qui existe déjà dans le code (au 04/12/2026)

| Étape proposée | État dans ClientlyX / Belyah |
|---|---|
| Client qui écrit depuis un lien wa.me avec le code du salon | En place : le message prérempli contient « (réf. slug) », `App\Services\FahberRelay` range la discussion chez le bon salon et l'assistant répond (catalogue, horaires) |
| Confirmation au client après réservation | En place (rappel et confirmation, modèles à faire approuver) |
| Alerte au pro à chaque réservation | En place (`AlertFahberManagerJob`, modèle `fahber_alerte_gerant` à faire approuver) |
| Rappel avec boutons Confirmer / Déplacer | En place la veille à 17:00 (`crm:appointment-reminders`) ; **rappel 3 h avant absent** pour les salons |
| Libération du créneau et alerte au pro si le client déplace ou annule | En place pour l'annulation et le report via l'assistant (`bk:cx`, `bk:mv`) ; alerte au pro à vérifier |
| Avis 1 à 5 étoiles après le RDV | **Pas fait**, prévu en V2 (avis clients) |
| Relance fidélité 21 à 30 jours après | En partie : relances par prestation (`catalog_items.return_after_days`) dans « À faire » ; envoi automatique par l'API seulement avec l'offre payante |
| Bienvenue du pro sur WhatsApp à l'inscription | En place (`FAHBER_CREATED_TEMPLATE` : confirmation et lien de la vitrine) |
| Rapport hebdomadaire de valeur au pro | En partie : rapport du soir et rapport mensuel (e-mail / PDF) ; **pas de bilan hebdomadaire WhatsApp** |
| Rappel d'échéance d'abonnement avec lien Mobile Money | **Pas fait** (pas de paiement en ligne) |
| Diffusion d'annonces aux pros | **Pas fait** sur WhatsApp |
| Routage du webhook : pro d'abord, puis client avec code salon, puis concierge marketplace | En partie : les discussions sont rangées par salon ; **pas de mode « pro » qui reconnaît le numéro d'un gérant**, ni de commandes rapides (« bloque mon créneau demain 15 h ») ; le concierge marketplace existe sur le site (Zuri), pas sur WhatsApp |

## La proposition (texte reçu)

L'API WhatsApp de Belyah joue un double rôle : assistant de réception pour les clients finaux (B2C) et outil de pilotage et de fidélisation pour les pros abonnés (B2B). Le webhook doit d'abord vérifier si le numéro entrant appartient à un pro avant de le router vers l'assistant client.

**Étape 1, avant le RDV**
1. Le client clique sur le lien wa.me du salon (code BELYAH-042) et pose une question : l'IA répond dans la fenêtre gratuite de 24 h avec les tarifs et le lien de réservation.
2. Le client réserve sur Belyah avec son numéro WhatsApp : confirmation automatique (modèle Utility) avec prestation, date, heure, quartier et lien d'annulation ou de report.
3. En même temps : alerte au gérant (modèle Utility) avec le client, la prestation et l'heure.

**Étape 2, le jour du RDV**
4. 24 h ou 3 h avant : rappel avec les boutons « ✅ Je confirme » et « 🔄 Déplacer ».
5. Si le client déplace ou annule : le créneau se libère et le pro reçoit une alerte.

**Étape 3, après le RDV**
6. 2 h après : demande de note de 1 à 5 étoiles ; les avis positifs alimentent la fiche du pro.
7. 21 à 30 jours après : relance de fidélité (« Envie de reprendre RDV ? »), fonction premium.

**Étape 4, relation Belyah ↔ pro**
- Bienvenue sur WhatsApp à l'inscription, avec le lien de la vitrine et une aide par chat.
- Bilan chaque lundi : vues, discussions, RDV confirmés, chiffre d'affaires généré (argument anti-désabonnement).
- Rappel 3 jours avant l'échéance de l'abonnement, avec lien de paiement Mobile Money.
- Annonces aux pros : nouveautés, conseils, mises en avant.

**Ordre de routage du webhook**
1. Le numéro est celui d'un pro : mode B2B (support et commandes rapides du gérant).
2. Sinon, message avec un code salon ou session active de moins de 24 h : mode B2C (réceptionniste du salon).
3. Sinon : mode concierge de la marketplace (« Coiffeur à Akwa », « Photographe à Libreville »).
