/*
 * Les 5 fonctions essentielles de Belyah pour les pros du bien-être, par ordre de
 * priorité (site belyah.com/pro). Contenu fondé sur ce que fait déjà le logiciel
 * (ClientlyX) ; « free » = compris dans la vitrine gratuite.
 */

export type ProFeature = {
  slug: string;
  icon: string; // emoji
  title: string;
  short: string;
  lead: string;
  free: boolean;
  benefits: [string, string][];
  steps: [string, string][];
  image?: string;
};

export const PRO_FEATURES: ProFeature[] = [
  {
    slug: 'vitrine-reservation',
    icon: '🏪',
    title: 'Vitrine et réservation en ligne',
    short: 'Votre page pro en 5 minutes, réservable 24 h/24.',
    lead: 'Vos prestations, vos prix, vos photos et vos horaires sur une vitrine claire, visible sur Belyah. Vos clientes choisissent un créneau libre et réservent seules, même la nuit.',
    free: true,
    benefits: [
      ['Vitrine gratuite', 'Prestations, prix, durées, photos et horaires, sans site web à payer.'],
      ['Réservation sur créneaux réels', 'Seuls les créneaux libres sont proposés, avec l’intervenant de son choix.'],
      ['Un lien à partager', 'Dans votre bio Instagram ou TikTok et votre statut WhatsApp.'],
      ['Chat avec vos clientes', 'Elles vous écrivent depuis votre vitrine, vous répondez depuis votre compte.'],
      ['Visible dans votre quartier', 'Les habitants qui cherchent « coiffure à Louis » vous trouvent sur Belyah.'],
      ['Bons plans aux heures creuses', 'Publiez une offre limitée pour remplir les créneaux vides.'],
    ],
    steps: [
      ['Créez votre vitrine', 'Votre numéro WhatsApp, votre activité, vos prestations et vos prix.'],
      ['Partagez votre lien', 'Bio, statut WhatsApp, QR code au comptoir.'],
      ['Recevez des réservations', 'Chaque demande arrive sur votre WhatsApp.'],
    ],
  },
  {
    slug: 'agenda-rappels',
    icon: '📅',
    title: 'Agenda et rappels WhatsApp',
    short: 'Moins de rendez-vous oubliés, sans passer la journée au téléphone.',
    lead: 'Tous vos rendez-vous au même endroit, par intervenant. La veille, votre cliente reçoit un rappel sur WhatsApp avec les boutons « Je confirme » ou « Déplacer ».',
    free: false,
    benefits: [
      ['Agenda par intervenant', 'Chaque coiffeuse, esthéticienne ou coach a ses horaires et ses prestations.'],
      ['Pauses et fermetures', 'Jours fériés, congés et pause de midi : jamais de réservation sur un créneau fermé.'],
      ['Confirmation automatique', 'La cliente reçoit le récapitulatif dès sa réservation.'],
      ['Rappel la veille', 'Avec les boutons Je confirme / Déplacer : le créneau se libère s’il faut.'],
      ['Alerte au gérant', 'Chaque nouveau rendez-vous arrive sur votre WhatsApp.'],
      ['Sur téléphone et ordinateur', 'La vue complète au salon, le suivi rapide entre deux clientes.'],
    ],
    steps: [
      ['Réglez vos horaires', 'Établissement, intervenants, pauses et fermetures.'],
      ['Recevez les réservations', 'En ligne, sur WhatsApp ou saisies par vous.'],
      ['Laissez partir les rappels', 'Belyah prévient vos clientes la veille.'],
    ],
    image: '/images/pro/agenda-ordinateur.jpg',
  },
  {
    slug: 'assistant-ia',
    icon: '🤖',
    title: 'Assistant IA sur WhatsApp',
    short: 'Il répond à vos clientes et prend les rendez-vous, même la nuit.',
    lead: 'Quand une cliente demande « c’est combien les tresses ? » ou « vous êtes où ? », l’assistant répond tout de suite avec vos vrais prix et horaires, propose un créneau et enregistre le rendez-vous.',
    free: false,
    benefits: [
      ['Réponses tirées de vos fiches', 'Prix, durées, horaires, adresse : jamais d’invention.'],
      ['Rendez-vous dans la conversation', 'Il propose deux créneaux et confirme en un clic.'],
      ['Annuler ou décaler', 'La cliente le fait elle-même, l’agenda se met à jour.'],
      ['Passage à l’équipe', 'Une question compliquée ? Il vous passe la main.'],
      ['Vous reprenez quand vous voulez', '« Prendre la main » coupe l’assistant sur une discussion.'],
      ['Il apprend', 'Les questions sans réponse vous sont signalées pour compléter vos fiches.'],
    ],
    steps: [
      ['Remplissez vos fiches', 'Prestations, prix, horaires, règles du salon.'],
      ['Activez l’assistant', 'Il répond sur WhatsApp à votre place.'],
      ['Suivez les conversations', 'Tout reste visible dans vos discussions.'],
    ],
  },
  {
    slug: 'clients-fidelite',
    icon: '👥',
    title: 'Fiches clients et fidélité',
    short: 'Chaque cliente connue, chaque cliente relancée au bon moment.',
    lead: 'Une fiche par cliente avec ses visites, ses prestations et ce qu’elle dépense. Belyah vous dit chaque jour qui relancer : celles qui ne sont pas revenues, celles qui reviennent souvent, les anniversaires.',
    free: false,
    benefits: [
      ['Fiche unique', 'Historique des rendez-vous et des achats, notes et préférences.'],
      ['Actions du jour', 'La liste des clientes à relancer, avec le message WhatsApp prêt.'],
      ['Clientes à risque', 'Celles qui ne reviennent plus sont repérées avant de partir.'],
      ['Programme de fidélité', 'Des points à chaque passage et des récompenses à échanger.'],
      ['Segments', 'Vos meilleures clientes, les nouvelles, les fidèles, en un coup d’œil.'],
      ['Import facile', 'Votre carnet de clientes importé depuis un fichier Excel.'],
    ],
    steps: [
      ['Vos clientes se créent seules', 'À chaque réservation ou message.'],
      ['Consultez vos actions du jour', 'Qui relancer, et pourquoi.'],
      ['Relancez en un clic', 'Le message part sur WhatsApp.'],
    ],
  },
  {
    slug: 'caisse-statistiques',
    icon: '💰',
    title: 'Caisse, ventes et rapports',
    short: 'Ce que vous encaissez, ce qui marche, chaque soir sur votre téléphone.',
    lead: 'Encaissez une prestation en un clic à la fin du rendez-vous, en espèces ou en Mobile Money. Chaque soir, le rapport du jour arrive sur votre téléphone : rendez-vous, chiffre d’affaires, prestations les plus demandées.',
    free: false,
    benefits: [
      ['Encaisser un rendez-vous', 'Prestations reprises, moyen de paiement noté (espèces, Mobile Money…).'],
      ['Produits vendus', 'Les produits vendus au comptoir sont comptés avec les prestations.'],
      ['Paiement en plusieurs fois', 'Formules et échéanciers suivis, tranches en retard signalées.'],
      ['Rapport du soir', 'Le résumé de la journée envoyé au gérant.'],
      ['Tableau de bord', 'Chiffre d’affaires, panier moyen, top prestations, heures creuses.'],
      ['Formules et abonnements', 'Packs de séances, mensuels ou annuels, avec leur suivi.'],
    ],
    steps: [
      ['Encaissez à la fin du RDV', 'Un bouton, le moyen de paiement, c’est noté.'],
      ['Recevez le rapport du soir', 'Sur votre téléphone.'],
      ['Décidez avec les chiffres', 'Ce qui rapporte, les heures à remplir.'],
    ],
  },
];

export const proFeature = (slug: string) => PRO_FEATURES.find((f) => f.slug === slug);
