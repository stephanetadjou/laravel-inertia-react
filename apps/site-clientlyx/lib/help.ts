// Centre d'aide (/aide, /en/aide). Règle : ne documenter que ce qui existe dans l'application.
// Chaque article : rubrique, offre minimale, résumé et étapes, en français et en anglais.

export type Bi = { fr: string; en: string };
export type HelpCategory = { key: string; icon: string; title: Bi; lead: Bi };
export type HelpArticle = {
  slug: string;
  cat: string;
  plan: 'Gratuit' | 'Solo' | 'Équipe' | 'Premium';
  title: Bi;
  summary: Bi;
  steps: Bi[];
  tip?: Bi;
};

export const PLAN_LABEL: Record<HelpArticle['plan'], Bi> = {
  Gratuit: { fr: 'Gratuit', en: 'Free' },
  Solo: { fr: 'Solo', en: 'Solo' },
  'Équipe': { fr: 'Équipe', en: 'Team' },
  Premium: { fr: 'Premium', en: 'Premium' },
};

export const helpCategories: HelpCategory[] = [
  { key: 'demarrer', icon: 'sparkles', title: { fr: 'Prise en main', en: 'Getting started' }, lead: { fr: 'Créer son compte, importer ses clients, premiers réglages.', en: 'Create your account, import your customers, first settings.' } },
  { key: 'assistant', icon: 'bot', title: { fr: 'Assistant IA', en: 'AI assistant' }, lead: { fr: 'Base de connaissances, RDV sur WhatsApp, questions à apprendre.', en: 'Knowledge base, bookings on WhatsApp, questions to learn.' } },
  { key: 'conversations', icon: 'message', title: { fr: 'Conversations', en: 'Conversations' }, lead: { fr: 'Discussions WhatsApp, réponses automatiques, reprise en main.', en: 'WhatsApp conversations, automatic replies, taking over.' } },
  { key: 'ventes', icon: 'wallet', title: { fr: 'Ventes et prospects', en: 'Sales and leads' }, lead: { fr: 'Catalogue, encaissement, devis et factures, prospects.', en: 'Catalogue, checkout, quotes and invoices, leads.' } },
  { key: 'relances', icon: 'bell', title: { fr: 'Relances et fidélité', en: 'Follow-ups and loyalty' }, lead: { fr: '« À faire », rappels, segments RFM, fidélité, campagnes.', en: '“To do”, reminders, RFM segments, loyalty, campaigns.' } },
  { key: 'pilotage', icon: 'chart', title: { fr: 'Pilotage', en: 'Management' }, lead: { fr: 'Ma journée, rapport du soir, analyses.', en: 'My day, evening report, analytics.' } },
  { key: 'equipe', icon: 'users', title: { fr: 'Équipe et intégrations', en: 'Team and integrations' }, lead: { fr: 'Utilisateurs, établissements, API WhatsApp.', en: 'Users, locations, WhatsApp API.' } },
  { key: 'compte', icon: 'shield', title: { fr: 'Compte et facturation', en: 'Account and billing' }, lead: { fr: 'Offres, paiement, langue de l’interface.', en: 'Plans, payment, interface language.' } },
];

export const GUIDE_SLUG = 'mettre-assistant-en-ligne';

export const helpArticles: HelpArticle[] = [
  // Guide phare
  {
    slug: GUIDE_SLUG, cat: 'assistant', plan: 'Gratuit',
    title: { fr: 'Mettre votre assistant en ligne en 5 étapes', en: 'Put your assistant online in 5 steps' },
    summary: { fr: 'Du compte créé à l’assistant qui répond sur WhatsApp : le parcours complet.', en: 'From account created to an assistant answering on WhatsApp: the full path.' },
    steps: [
      { fr: 'Créez votre compte sur l’inscription et choisissez votre activité puis votre métier : ClientlyX coche les bons modules et prépare l’Assistant IA.', en: 'Create your account at sign-up and choose your industry then your trade: ClientlyX ticks the right modules and prepares the AI assistant.' },
      { fr: 'Remplissez la base de connaissances dans Discussions › Assistant IA : présentation, prestations, horaires, règles et questions fréquentes. Vous pouvez aussi importer le modèle Excel.', en: 'Fill the knowledge base in Conversations › AI assistant: presentation, services, hours, rules and frequent questions. You can also import the Excel template.' },
      { fr: 'Ouvrez la prise de rendez-vous dans Paramètres › Réservation en ligne et cochez « Réservable en ligne » sur vos prestations du catalogue.', en: 'Open booking in Settings › Online booking and tick “Bookable online” on your catalogue services.' },
      { fr: 'Connectez votre numéro WhatsApp dans Paramètres › WhatsApp (API officielle de Meta). Le guide pas à pas et le bouton « Tester » vous accompagnent.', en: 'Connect your WhatsApp number in Settings › WhatsApp (Meta’s official API). The step-by-step guide and the “Test” button walk you through it.' },
      { fr: 'Testez l’assistant depuis l’écran Assistant IA, puis activez-le. Suivez ensuite ses résultats dans l’onglet Suivi.', en: 'Test the assistant from the AI assistant screen, then switch it on. Then follow its results in the Tracking tab.' },
    ],
    tip: { fr: 'L’indicateur de préparation de l’écran Assistant IA vous dit ce qu’il reste à remplir.', en: 'The readiness indicator on the AI assistant screen tells you what is left to fill in.' },
  },
  // Prise en main
  {
    slug: 'creer-son-compte', cat: 'demarrer', plan: 'Gratuit',
    title: { fr: 'Créer votre compte entreprise', en: 'Create your business account' },
    summary: { fr: 'L’inscription en 2 étapes, sans carte bancaire.', en: 'Sign-up in 2 steps, with no bank card.' },
    steps: [
      { fr: 'Ouvrez l’inscription depuis le site (bouton Essai gratuit).', en: 'Open sign-up from the website (Free trial button).' },
      { fr: 'Choisissez votre activité puis votre métier : modules, étapes de suivi et réponses automatiques sont préparés pour vous.', en: 'Choose your industry then your trade: modules, follow-up stages and automatic replies are prepared for you.' },
      { fr: 'Indiquez le nom de l’entreprise, le premier établissement, votre nom, votre e-mail et un mot de passe.', en: 'Enter the business name, the first location, your name, your email and a password.' },
    ],
  },
  {
    slug: 'importer-ses-clients', cat: 'demarrer', plan: 'Gratuit',
    title: { fr: 'Importer vos clients depuis Excel', en: 'Import your customers from Excel' },
    summary: { fr: 'Votre fichier de contacts ou d’achats en quelques minutes.', en: 'Your contacts or purchase file in a few minutes.' },
    steps: [
      { fr: 'Téléchargez le modèle Excel proposé, ou utilisez votre propre fichier.', en: 'Download the suggested Excel template, or use your own file.' },
      { fr: 'Déposez le fichier et associez chaque colonne (nom, téléphone, e-mail…).', en: 'Upload the file and match each column (name, phone, email…).' },
      { fr: 'Vérifiez le résultat : les numéros sont remis au bon format et les doublons repérés.', en: 'Check the result: phone numbers are put in the right format and duplicates spotted.' },
    ],
  },
  {
    slug: 'carte-digitale', cat: 'demarrer', plan: 'Gratuit',
    title: { fr: 'Créer et partager votre carte digitale', en: 'Create and share your digital card' },
    summary: { fr: 'Une carte de visite avec QR code : chaque contact devient une fiche client.', en: 'A business card with a QR code: every contact becomes a customer record.' },
    steps: [
      { fr: 'Ouvrez l’application Carte digitale et créez une carte pour vous ou un collaborateur.', en: 'Open the Digital card app and create a card for yourself or a team member.' },
      { fr: 'Partagez le lien sur WhatsApp, ou imprimez le QR code (format carte 85 × 55 mm dès l’offre Équipe).', en: 'Share the link on WhatsApp, or print the QR code (85 × 55 mm card format from the Team plan).' },
      { fr: 'Chaque personne qui laisse ses coordonnées apparaît dans vos clients et dans « À faire ».', en: 'Everyone who leaves their details appears in your customers and in “To do”.' },
    ],
    tip: { fr: 'Nombre de cartes : 3 en Gratuit, 10 en Solo, 30 en Équipe, illimitées en Premium.', en: 'Number of cards: 3 on Free, 10 on Solo, 30 on Team, unlimited on Premium.' },
  },
  // Assistant
  {
    slug: 'base-de-connaissances', cat: 'assistant', plan: 'Gratuit',
    title: { fr: 'Remplir la base de connaissances', en: 'Fill the knowledge base' },
    summary: { fr: 'Ce que l’assistant sait de votre entreprise, et rien d’autre.', en: 'What the assistant knows about your business, and nothing else.' },
    steps: [
      { fr: 'Dans Discussions › Assistant IA, ajoutez des fiches par rubrique : présentation, prestations, horaires, règles, questions fréquentes, sujets interdits.', en: 'In Conversations › AI assistant, add entries by section: presentation, services, hours, rules, frequent questions, forbidden topics.' },
      { fr: 'Le catalogue et les horaires de vos établissements sont ajoutés d’office.', en: 'Your catalogue and your locations’ hours are added automatically.' },
      { fr: 'L’assistant ne répond qu’à partir de ces fiches : sans réponse, il transmet la question à l’équipe.', en: 'The assistant only answers from these entries: without an answer, it passes the question to the team.' },
    ],
  },
  {
    slug: 'rdv-sur-whatsapp', cat: 'assistant', plan: 'Solo',
    title: { fr: 'Rendez-vous pris par l’assistant sur WhatsApp', en: 'Appointments booked by the assistant on WhatsApp' },
    summary: { fr: 'Créneaux réels proposés par boutons, annulation et décalage.', en: 'Real slots offered with buttons, cancelling and rescheduling.' },
    steps: [
      { fr: 'Le client écrit « RDV » ou sa demande en une phrase (prestation, jour, heure).', en: 'The customer writes “RDV” or their request in one sentence (service, day, time).' },
      { fr: 'L’assistant propose les créneaux vraiment libres, avec les mêmes règles que la réservation en ligne.', en: 'The assistant offers the slots that are really free, with the same rules as online booking.' },
      { fr: 'Le client confirme par bouton ; il peut aussi annuler ou décaler son rendez-vous.', en: 'The customer confirms with a button; they can also cancel or move their appointment.' },
    ],
  },
  {
    slug: 'questions-a-apprendre', cat: 'assistant', plan: 'Gratuit',
    title: { fr: 'Les questions à apprendre', en: 'Questions to learn' },
    summary: { fr: 'Quand l’assistant ne sait pas, votre équipe répond et vous validez.', en: 'When the assistant doesn’t know, your team answers and you approve.' },
    steps: [
      { fr: 'Une question sans réponse crée une tâche « question à apprendre ».', en: 'An unanswered question creates a “question to learn” task.' },
      { fr: 'Répondez au client depuis Discussions : votre réponse est gardée.', en: 'Answer the customer from Conversations: your answer is kept.' },
      { fr: 'Le gérant clique « Ajouter à la base » pour que l’assistant la réutilise.', en: 'The manager clicks “Add to the base” so the assistant reuses it.' },
    ],
  },
  {
    slug: 'suivi-assistant', cat: 'assistant', plan: 'Gratuit',
    title: { fr: 'Suivre les résultats de l’assistant', en: 'Track the assistant’s results' },
    summary: { fr: 'Réponses seules, passages à l’équipe, RDV et demandes obtenus.', en: 'Answers on its own, hand-overs, bookings and requests obtained.' },
    steps: [
      { fr: 'Ouvrez l’onglet Suivi de l’écran Assistant IA.', en: 'Open the Tracking tab of the AI assistant screen.' },
      { fr: 'Comparez les réponses données seul et les conversations reprises par l’équipe.', en: 'Compare the answers given alone and the conversations taken back by the team.' },
    ],
  },
  // Conversations
  {
    slug: 'discussions', cat: 'conversations', plan: 'Solo',
    title: { fr: 'Répondre dans Discussions', en: 'Answer in Conversations' },
    summary: { fr: 'Tous les messages WhatsApp de vos clients, avec leur fiche à côté.', en: 'All your customers’ WhatsApp messages, with their record alongside.' },
    steps: [
      { fr: 'Ouvrez Discussions : chaque conversation affiche la fiche du client.', en: 'Open Conversations: each conversation shows the customer record.' },
      { fr: 'Répondez directement dans la fenêtre de 24 heures ouverte par le client.', en: 'Answer directly within the 24-hour window opened by the customer.' },
      { fr: 'Vos réponses reprennent la main sur l’assistant pour cette conversation.', en: 'Your replies take over from the assistant for this conversation.' },
    ],
  },
  {
    slug: 'reponses-automatiques', cat: 'conversations', plan: 'Solo',
    title: { fr: 'Réponses automatiques et hors horaires', en: 'Automatic and out-of-hours replies' },
    summary: { fr: 'Message d’accueil, message de fermeture et menu à boutons.', en: 'Welcome message, closed message and button menu.' },
    steps: [
      { fr: 'Dans Paramètres › Réponses automatiques, modifiez l’accueil et le message hors horaires.', en: 'In Settings › Automatic replies, edit the welcome and out-of-hours messages.' },
      { fr: 'Le menu propose prix, horaires, rendez-vous et « Parler à quelqu’un ».', en: 'The menu offers prices, hours, booking and “Talk to someone”.' },
      { fr: '« Parler à quelqu’un » crée une demande dans « À faire » et met le robot en pause.', en: '“Talk to someone” creates a request in “To do” and pauses the bot.' },
    ],
  },
  // Ventes
  {
    slug: 'catalogue', cat: 'ventes', plan: 'Gratuit',
    title: { fr: 'Créer votre catalogue', en: 'Create your catalogue' },
    summary: { fr: 'Prestations avec durée et prix, produits vendus.', en: 'Services with duration and price, products sold.' },
    steps: [
      { fr: 'Dans Ventes › Catalogue, ajoutez vos prestations (durée, prix) et vos produits.', en: 'In Sales › Catalogue, add your services (duration, price) and your products.' },
      { fr: 'Cochez « Réservable en ligne » pour les prestations proposées à la réservation.', en: 'Tick “Bookable online” for services offered for booking.' },
    ],
  },
  {
    slug: 'encaisser', cat: 'ventes', plan: 'Gratuit',
    title: { fr: 'Encaisser un rendez-vous', en: 'Check out an appointment' },
    summary: { fr: 'Le rendez-vous terminé devient une vente.', en: 'The finished appointment becomes a sale.' },
    steps: [
      { fr: 'Depuis l’agenda, ouvrez le rendez-vous et cliquez « Encaisser ».', en: 'From the calendar, open the appointment and click “Check out”.' },
      { fr: 'Choisissez le moyen de paiement (espèces, Mobile Money, carte…).', en: 'Choose the payment method (cash, Mobile Money, card…).' },
      { fr: 'La vente rejoint la fiche du client, le chiffre d’affaires et la fidélité.', en: 'The sale joins the customer record, revenue and loyalty.' },
    ],
  },
  {
    slug: 'devis-factures', cat: 'ventes', plan: 'Équipe',
    title: { fr: 'Devis et factures acceptés sur WhatsApp', en: 'Quotes and invoices accepted on WhatsApp' },
    summary: { fr: 'Un lien public que le client accepte en ligne.', en: 'A public link the customer accepts online.' },
    steps: [
      { fr: 'Créez un devis dans Devis et factures, puis envoyez son lien sur WhatsApp.', en: 'Create a quote in Quotes and invoices, then send its link on WhatsApp.' },
      { fr: 'Le client lit et accepte en ligne, sans compte.', en: 'The customer reads and accepts online, without an account.' },
      { fr: 'Facturez ensuite l’acompte puis le solde ; une facture payée devient une vente.', en: 'Then invoice the deposit and the balance; a paid invoice becomes a sale.' },
    ],
  },
  {
    slug: 'prospects', cat: 'ventes', plan: 'Équipe',
    title: { fr: 'Suivre vos prospects par étapes', en: 'Track your leads by stage' },
    summary: { fr: 'Colonnes par étape, délai de relance et tâche automatique.', en: 'Columns by stage, follow-up delay and automatic task.' },
    steps: [
      { fr: 'Ouvrez Clients › Prospects : chaque prospect est dans la colonne de son étape.', en: 'Open Customers › Leads: each lead sits in the column of its stage.' },
      { fr: 'Glissez-déposez pour changer d’étape.', en: 'Drag and drop to change stage.' },
      { fr: 'Passé le délai de l’étape, le prospect apparaît dans « Prospects à relancer ».', en: 'Once the stage delay has passed, the lead appears in “Leads to follow up”.' },
    ],
  },
  // Relances
  {
    slug: 'a-faire', cat: 'relances', plan: 'Gratuit',
    title: { fr: 'Utiliser « À faire » chaque jour', en: 'Use “To do” every day' },
    summary: { fr: 'Les listes de clients à relancer, avec le message prêt.', en: 'The lists of customers to follow up, with the message ready.' },
    steps: [
      { fr: 'Choisissez une liste : demandes, rendez-vous à rappeler, clients à risque…', en: 'Pick a list: requests, appointments to remind, at-risk customers…' },
      { fr: '« Ouvrir WhatsApp » ouvre le message prérempli ; « Fait » note la relance.', en: '“Open WhatsApp” opens the pre-filled message; “Done” records the follow-up.' },
      { fr: 'Cochez plusieurs clients pour les marquer faits, les envoyer à la suite, les ranger dans un groupe ou les exporter.', en: 'Tick several customers to mark them done, send them one after another, add them to a group or export them.' },
    ],
  },
  {
    slug: 'rappel-veille', cat: 'relances', plan: 'Solo',
    title: { fr: 'Le rappel de la veille', en: 'The day-before reminder' },
    summary: { fr: 'Un message la veille avec « Je confirme » et « Je décale ».', en: 'A message the day before with “I confirm” and “I reschedule”.' },
    steps: [
      { fr: 'Le rappel part chaque jour vers 17 h pour les rendez-vous du lendemain.', en: 'The reminder goes out every day around 5 pm for the next day’s appointments.' },
      { fr: 'La réponse du client met le rendez-vous à jour tout seul.', en: 'The customer’s answer updates the appointment on its own.' },
    ],
    tip: { fr: 'Sans l’API WhatsApp, la liste « Rendez-vous à rappeler » de « À faire » prépare les messages.', en: 'Without the WhatsApp API, the “Appointments to remind” list in “To do” prepares the messages.' },
  },
  {
    slug: 'segments-rfm', cat: 'relances', plan: 'Gratuit',
    title: { fr: 'Comprendre les segments RFM et le score', en: 'Understand RFM segments and the score' },
    summary: { fr: '8 segments recalculés chaque nuit, un score de 0 à 100.', en: '8 segments recalculated every night, a score from 0 to 100.' },
    steps: [
      { fr: 'Chaque client est classé selon la récence, la fréquence et le montant de ses achats.', en: 'Each customer is ranked by the recency, frequency and amount of their purchases.' },
      { fr: 'L’alerte de départ se déclenche quand il dépasse son rythme habituel.', en: 'The leaving alert triggers when they go past their usual rhythm.' },
      { fr: 'Filtrez vos fiches clients par segment ou par risque pour cibler une relance.', en: 'Filter your customer records by segment or risk to target a follow-up.' },
    ],
  },
  {
    slug: 'fidelite', cat: 'relances', plan: 'Équipe',
    title: { fr: 'Mettre en place la fidélité', en: 'Set up loyalty' },
    summary: { fr: 'Points à chaque achat, paliers et récompenses.', en: 'Points on every purchase, tiers and rewards.' },
    steps: [
      { fr: 'Dans Paramètres › Fidélité, réglez les points par FCFA et les paliers.', en: 'In Settings › Loyalty, set the points per FCFA and the tiers.' },
      { fr: 'Les points s’ajoutent à chaque encaissement.', en: 'Points are added at each checkout.' },
      { fr: 'Échangez une récompense depuis la fiche du client.', en: 'Redeem a reward from the customer record.' },
    ],
  },
  // Pilotage
  {
    slug: 'ma-journee', cat: 'pilotage', plan: 'Gratuit',
    title: { fr: 'Ma journée', en: 'My day' },
    summary: { fr: 'Les clients du jour et les actions qui vous attendent.', en: 'Today’s customers and the actions waiting for you.' },
    steps: [
      { fr: 'L’accueil montre les clients du jour, les signaux à traiter et vos applications.', en: 'The home page shows today’s customers, the signals to handle and your apps.' },
      { fr: 'Ctrl+K ouvre la recherche rapide d’un client ou d’une application.', en: 'Ctrl+K opens the quick search for a customer or an app.' },
    ],
  },
  {
    slug: 'rapport-du-soir', cat: 'pilotage', plan: 'Solo',
    title: { fr: 'Le rapport du soir', en: 'The evening report' },
    summary: { fr: 'Les chiffres du jour envoyés au dirigeant par e-mail.', en: 'Today’s figures sent to the manager by email.' },
    steps: [
      { fr: 'Dans Paramètres › Rapports, choisissez l’heure et les destinataires.', en: 'In Settings › Reports, choose the time and the recipients.' },
      { fr: 'Le rapport résume ventes, rendez-vous, absences, programme du lendemain et clients à risque.', en: 'The report sums up sales, appointments, no-shows, tomorrow’s schedule and at-risk customers.' },
    ],
  },
  // Équipe
  {
    slug: 'utilisateurs-roles', cat: 'equipe', plan: 'Équipe',
    title: { fr: 'Ajouter des utilisateurs et des rôles', en: 'Add users and roles' },
    summary: { fr: 'Chacun ne voit que ce qui le concerne.', en: 'Everyone only sees what concerns them.' },
    steps: [
      { fr: 'Dans Paramètres › Utilisateurs & rôles, invitez un collaborateur.', en: 'In Settings › Users & roles, invite a team member.' },
      { fr: 'Donnez-lui un rôle et, si besoin, limitez-le à un établissement.', en: 'Give them a role and, if needed, limit them to one location.' },
    ],
  },
  {
    slug: 'connecter-whatsapp', cat: 'equipe', plan: 'Solo',
    title: { fr: 'Connecter l’API WhatsApp', en: 'Connect the WhatsApp API' },
    summary: { fr: 'Votre propre compte WhatsApp Business branché sur ClientlyX.', en: 'Your own WhatsApp Business account connected to ClientlyX.' },
    steps: [
      { fr: 'Créez votre compte Meta Business et ajoutez WhatsApp à une application Meta.', en: 'Create your Meta Business account and add WhatsApp to a Meta app.' },
      { fr: 'Collez vos identifiants dans Paramètres › WhatsApp et cliquez « Tester ».', en: 'Paste your credentials in Settings › WhatsApp and click “Test”.' },
      { fr: 'Copiez l’adresse du webhook affichée chez Meta, puis validez vos modèles de message.', en: 'Copy the webhook address shown into Meta, then get your message templates approved.' },
    ],
    tip: { fr: 'Le guide détaillé est sur la page Guide WhatsApp du site. Les messages de l’API sont facturés par Meta, sur votre compte.', en: 'The detailed guide is on the website’s WhatsApp guide page. API messages are billed by Meta, to your account.' },
  },
  // Compte
  {
    slug: 'offres-paiement', cat: 'compte', plan: 'Gratuit',
    title: { fr: 'Offres et paiement', en: 'Plans and payment' },
    summary: { fr: 'Gratuit, Solo, Équipe, Premium, Entreprise ; paiement Mobile Money.', en: 'Free, Solo, Team, Premium, Enterprise; Mobile Money payment.' },
    steps: [
      { fr: 'L’offre Gratuit est sans limite de durée et sans carte bancaire.', en: 'The Free plan has no time limit and needs no bank card.' },
      { fr: 'Les offres payantes se règlent par mois, par Mobile Money ; l’annuel offre 2 mois.', en: 'Paid plans are billed monthly by Mobile Money; annual payment gives 2 months free.' },
    ],
  },
  {
    slug: 'langue', cat: 'compte', plan: 'Gratuit',
    title: { fr: 'Changer la langue (français ou anglais)', en: 'Change the language (French or English)' },
    summary: { fr: 'Pour vous, pour l’équipe et pour vos clients.', en: 'For you, for the team and for your customers.' },
    steps: [
      { fr: 'Votre langue : menu du compte (rond en haut à droite), FR ou EN.', en: 'Your language: account menu (circle at the top right), FR or EN.' },
      { fr: 'Langue de l’entreprise : Paramètres › Organisation. Elle sert aux pages publiques et aux messages envoyés aux clients.', en: 'Business language: Settings › Organisation. It is used for public pages and messages sent to customers.' },
    ],
  },
];

export const helpFaq: { q: Bi; a: Bi }[] = [
  { q: { fr: 'Faut-il l’API WhatsApp pour commencer ?', en: 'Do I need the WhatsApp API to start?' }, a: { fr: 'Non. Sans l’API, ClientlyX prépare chaque message et vous l’envoyez en un clic depuis votre téléphone. L’API ajoute l’envoi automatique et l’assistant.', en: 'No. Without the API, ClientlyX prepares each message and you send it in one click from your phone. The API adds automatic sending and the assistant.' } },
  { q: { fr: 'L’assistant peut-il inventer une réponse ?', en: 'Can the assistant make up an answer?' }, a: { fr: 'Non : il ne répond qu’à partir de votre base de connaissances, de votre catalogue et de vos horaires. Sinon, il transmet à l’équipe.', en: 'No: it only answers from your knowledge base, catalogue and hours. Otherwise, it passes the question to the team.' } },
  { q: { fr: 'Mes clients doivent-ils installer une application ?', en: 'Do my customers need to install an app?' }, a: { fr: 'Non. Tout passe par WhatsApp et des pages qui s’ouvrent dans le navigateur.', en: 'No. Everything goes through WhatsApp and pages that open in the browser.' } },
  { q: { fr: 'Comment obtenir de l’aide ?', en: 'How do I get help?' }, a: { fr: 'Écrivez-nous sur WhatsApp ou réservez une démo : notre équipe à Libreville vous répond en français ou en anglais.', en: 'Write to us on WhatsApp or book a demo: our team in Libreville answers in French or English.' } },
];
