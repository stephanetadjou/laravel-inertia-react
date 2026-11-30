/*
 * Textes de la landing page selon le secteur : accroche animée (« Pour… »),
 * titre du catalogue, « Pourquoi nous » et questions fréquentes. Les
 * entreprises gardent leurs propres slogan, mission et présentation.
 */

export interface SectorCopy {
  for: string[];
  catalogKicker: string;
  catalogTitle: string;
  catalogText: string;
  why: [string, string][];
  faq: [string, string][];
}

const COMMON_FAQ: [string, string][] = [
  ['Comment réserver ?', 'Remplissez la réservation express ou le formulaire de contact : la demande arrive directement sur WhatsApp, avec une confirmation de l’équipe.'],
  ['Le prix est-il confirmé avant ?', 'Oui. Les prix affichés sont indicatifs et l’entreprise vous confirme le tarif sur WhatsApp avant de valider.'],
];

export const SECTOR_COPY: Record<string, SectorCopy> = {
  location: {
    for: ['vos arrivées à l’aéroport', 'vos mariages et cérémonies', 'vos rendez-vous d’affaires', 'vos voyages hors de la ville'],
    catalogKicker: 'Nos véhicules',
    catalogTitle: 'Louez le véhicule qui vous ressemble',
    catalogText: 'Des véhicules propres et entretenus, avec ou sans chauffeur, à la journée ou pour plusieurs jours.',
    why: [['Véhicules récents', 'Propres, climatisés et entretenus régulièrement.'], ['Chauffeurs professionnels', 'Ponctuels, courtois et habitués à la route.'], ['Tarif confirmé avant le départ', 'Le prix vous est envoyé sur WhatsApp avant de confirmer.'], ['Réservation en un message', 'Date, heure, lieu : un message suffit.']],
    faq: [['Le chauffeur est-il inclus ?', 'Selon le véhicule et la formule : précisez-le dans votre demande, l’agence vous répond avec le tarif.'], ['Faut-il une caution ?', 'Les conditions (caution, pièce d’identité, carburant) vous sont précisées à la confirmation.'], ...COMMON_FAQ],
  },
  beaute: {
    for: ['un rendez-vous sans attente', 'votre mariage', 'prendre soin de vous', 'un moment de détente'],
    catalogKicker: 'Nos prestations',
    catalogTitle: 'Choisissez votre prestation',
    catalogText: 'Coiffure, soins, ongles, mise en beauté : réservez votre créneau en quelques secondes.',
    why: [['Sans attente', 'Votre créneau est réservé, on vous attend.'], ['Rappel la veille', 'Un message WhatsApp pour ne rien oublier.'], ['Des mains expertes', 'Une équipe formée et passionnée.'], ['Prix affichés', 'Vous savez ce que vous payez avant de venir.']],
    faq: [['Puis-je choisir ma coiffeuse ou mon esthéticienne ?', 'Indiquez-le dans votre demande : l’équipe fait au mieux selon les disponibilités.'], ['Que faire en cas de retard ?', 'Prévenez sur WhatsApp : votre rendez-vous peut être décalé si un créneau est libre.'], ...COMMON_FAQ],
  },
  sante: {
    for: ['un rendez-vous rapide', 'un suivi régulier', 'toute la famille', 'votre bien-être'],
    catalogKicker: 'Nos soins',
    catalogTitle: 'Soins et consultations',
    catalogText: 'Des professionnels à l’écoute et un suivi personnalisé.',
    why: [['Rendez-vous rapide', 'Un créneau proposé sans relancer.'], ['Suivi personnalisé', 'Vos rendez-vous et rappels au même endroit.'], ['Équipe à l’écoute', 'Des professionnels qui prennent le temps.'], ['Rappel la veille', 'Un message pour ne pas oublier.']],
    faq: [['Faut-il apporter quelque chose ?', 'Vos ordonnances et examens récents si vous en avez : l’équipe vous le rappelle à la confirmation.'], ...COMMON_FAQ],
  },
  sport: {
    for: ['reprendre le sport', 'vos enfants', 'perdre du poids', 'vous dépasser'],
    catalogKicker: 'Nos activités',
    catalogTitle: 'Trouvez votre activité',
    catalogText: 'Cours collectifs, coaching et abonnements, pour tous les niveaux.',
    why: [['Coachs diplômés', 'Un suivi adapté à votre niveau.'], ['Planning clair', 'Les séances de la semaine, places restantes comprises.'], ['Séance d’essai', 'Testez avant de vous engager.'], ['Rappels', 'Un message avant chaque séance.']],
    faq: [['Puis-je faire une séance d’essai ?', 'Oui, demandez-la avec la réservation express : l’équipe vous propose un créneau.'], ['Les enfants sont-ils acceptés ?', 'Selon les activités : les cours enfants sont indiqués dans le planning.'], ...COMMON_FAQ],
  },
  formation: {
    for: ['réussir votre examen', 'apprendre à votre rythme', 'changer de métier', 'vos enfants'],
    catalogKicker: 'Nos formations',
    catalogTitle: 'Choisissez votre formation',
    catalogText: 'Un parcours suivi pas à pas, jusqu’à la réussite.',
    why: [['Formateurs expérimentés', 'Des pédagogues qui connaissent l’examen.'], ['Suivi des progrès', 'Vous savez où vous en êtes.'], ['Paiement en plusieurs fois', 'Des formules adaptées à votre budget.'], ['Rappels', 'Leçons et examens rappelés sur WhatsApp.']],
    faq: [['Peut-on payer en plusieurs fois ?', 'Oui, selon la formation : l’échéancier vous est proposé à l’inscription.'], ...COMMON_FAQ],
  },
  technique: {
    for: ['une panne urgente', 'l’entretien de votre véhicule', 'vos installations', 'un devis rapide'],
    catalogKicker: 'Nos services',
    catalogTitle: 'Ce que nous réparons et entretenons',
    catalogText: 'Diagnostic, entretien, réparation et installation par des techniciens qualifiés.',
    why: [['Devis clair', 'Le prix avant l’intervention.'], ['Techniciens qualifiés', 'Un travail bien fait du premier coup.'], ['Rappel d’entretien', 'On vous prévient quand c’est le moment.'], ['Intervention rapide', 'Un créneau proposé sous peu.']],
    faq: [['Vous déplacez-vous ?', 'Indiquez l’adresse d’intervention dans votre demande : l’équipe vous confirme le déplacement et son coût.'], ...COMMON_FAQ],
  },
  pro: {
    for: ['votre entreprise', 'vos événements', 'votre image', 'vos projets'],
    catalogKicker: 'Nos services',
    catalogTitle: 'Ce que nous faisons pour vous',
    catalogText: 'Un accompagnement de la première idée à la livraison.',
    why: [['Réponse rapide', 'Un devis sous peu sur WhatsApp.'], ['Délais tenus', 'Un planning clair dès le départ.'], ['Un interlocuteur unique', 'Quelqu’un qui suit votre projet.'], ['Prix transparents', 'Pas de surprise à la facture.']],
    faq: [['Comment obtenir un devis ?', 'Décrivez votre projet dans la demande express : vous recevez une proposition sur WhatsApp.'], ...COMMON_FAQ],
  },
  immobilier: {
    for: ['trouver un logement', 'investir', 'vendre votre bien', 'louer en toute sérénité'],
    catalogKicker: 'Nos offres',
    catalogTitle: 'Biens et services',
    catalogText: 'Location, vente et gestion, visites organisées sur rendez-vous.',
    why: [['Biens vérifiés', 'Des annonces à jour.'], ['Visites organisées', 'À l’heure qui vous arrange.'], ['Accompagnement', 'Du premier contact à la remise des clés.'], ['Réponse rapide', 'Sur WhatsApp, sans relancer.']],
    faq: [['Y a-t-il des frais d’agence ?', 'Ils vous sont précisés avant la visite selon le bien.'], ...COMMON_FAQ],
  },
  commerce: {
    for: ['vos achats du quotidien', 'faire plaisir', 'vos événements', 'les bonnes affaires'],
    catalogKicker: 'Notre catalogue',
    catalogTitle: 'Nos produits',
    catalogText: 'Une sélection de qualité, à commander sur WhatsApp.',
    why: [['Qualité choisie', 'Des produits sélectionnés avec soin.'], ['Commande sur WhatsApp', 'Un message suffit.'], ['Livraison ou retrait', 'Comme vous préférez.'], ['Conseils', 'Une équipe qui vous répond.']],
    faq: [['Livrez-vous ?', 'Indiquez votre quartier dans la commande express : la boutique vous confirme la livraison et son coût.'], ...COMMON_FAQ],
  },
};
// Univers de ConnectlyX.
SECTOR_COPY.bien_etre = {
  for: ['un moment de détente', 'évacuer le stress', 'vous faire plaisir', 'offrir un cadeau'],
  catalogKicker: 'Nos soins',
  catalogTitle: 'Choisissez votre moment de bien-être',
  catalogText: 'Massages, spa, soins du corps : réservez votre créneau en quelques secondes.',
  why: [['Un vrai moment pour vous', 'Un cadre calme et des mains expertes.'], ['Créneau réservé', 'On vous attend, sans attente.'], ['Rappel la veille', 'Un message WhatsApp pour ne rien oublier.'], ['Prix affichés', 'Vous savez ce que vous payez avant de venir.']],
  faq: [['Puis-je offrir un soin ?', 'Oui : précisez-le dans votre demande, l’équipe vous propose un bon cadeau.'], ['Que prévoir ?', 'Arrivez 10 minutes avant : l’équipe s’occupe du reste.'], ...COMMON_FAQ],
};
SECTOR_COPY.sante_douce = {
  for: ['soulager une douleur', 'retrouver la forme', 'mieux manger', 'un suivi régulier'],
  catalogKicker: 'Nos séances',
  catalogTitle: 'Séances et accompagnement',
  catalogText: 'Kiné, ostéo, nutrition : un suivi personnalisé, séance après séance.',
  why: [['Suivi personnalisé', 'Vos séances et vos progrès au même endroit.'], ['Rendez-vous rapide', 'Un créneau proposé sans relancer.'], ['Professionnels à l’écoute', 'Des praticiens qui prennent le temps.'], ['Rappel la veille', 'Un message pour ne pas oublier.']],
  faq: [['Faut-il une ordonnance ?', 'Selon la séance : l’équipe vous le précise à la confirmation.'], ...COMMON_FAQ],
};
SECTOR_COPY.photo = {
  for: ['votre mariage', 'vos photos de famille', 'votre portrait pro', 'vos fêtes de fin d’année'],
  catalogKicker: 'Nos prestations',
  catalogTitle: 'Choisissez votre séance',
  catalogText: 'Photo, vidéo, maquillage et coiffure pour vos plus beaux moments.',
  why: [['Des souvenirs qui durent', 'Des images soignées, livrées dans les délais.'], ['Date réservée', 'Votre créneau est bloqué pour vous.'], ['Tout en un', 'Photo, maquillage et coiffure au même endroit.'], ['Prix clairs', 'Le tarif confirmé avant le jour J.']],
  faq: [['En combien de temps sont livrées les photos ?', 'Le délai vous est confirmé à la réservation selon la prestation.'], ['Vous déplacez-vous ?', 'Indiquez le lieu dans votre demande : le studio vous confirme le déplacement et son coût.'], ...COMMON_FAQ],
};
SECTOR_COPY.fitness = SECTOR_COPY.sport;
SECTOR_COPY.eclat = SECTOR_COPY.beaute;
SECTOR_COPY.energie = SECTOR_COPY.sport;
SECTOR_COPY.vitalite = SECTOR_COPY.bien_etre;
SECTOR_COPY.image = SECTOR_COPY.photo;
SECTOR_COPY.vehicules = SECTOR_COPY.location;
SECTOR_COPY.optique = SECTOR_COPY.sante;

export function sectorCopy(sector: string): SectorCopy {
  return SECTOR_COPY[sector] ?? SECTOR_COPY.pro;
}

/** Couleur de fond de la vitrine selon l'univers ConnectlyX (texte blanc lisible dessus). */
const THEME: Record<string, string> = {
  eclat: '#6B1446', beaute: '#6B1446', bien_etre: '#6B1446',
  energie: '#0F4D2A', sport: '#0F4D2A', fitness: '#0F4D2A',
  vitalite: '#0B3D78', sante: '#0B3D78', sante_douce: '#0B3D78', optique: '#0B3D78',
  image: '#7A3A06', photo: '#7A3A06', pro: '#7A3A06',
};

export function sectorTheme(key: string): string {
  return THEME[key] ?? '#2B1A3D';
}
