/*
 * Les 4 univers de Belyah et leurs secteurs (liste non exhaustive), partagés par
 * le menu de l'en-tête, l'accueil et la recherche. Un secteur ouvre la recherche
 * filtrée : /explorer/?activite=<univers>&q=<mot cherché>.
 */

export type Sector = { label: string; q: string };
export type Universe = { key: string; label: string; tagline: string; color: string; sectors: Sector[] };

export const UNIVERSES: Universe[] = [
  {
    key: 'eclat', label: 'Éclat', tagline: 'Beauté', color: '#C2187A',
    sectors: [
      { label: 'Coiffure', q: 'Coiffure' }, { label: 'Tresses', q: 'Tresses' }, { label: 'Barbier', q: 'Barbier' },
      { label: 'Ongles', q: 'Manucure' }, { label: 'Maquillage', q: 'Maquillage' }, { label: 'Cils et sourcils', q: 'Cils' },
      { label: 'Institut de beauté', q: 'Institut' }, { label: 'Épilation', q: 'Épilation' }, { label: 'Locks', q: 'Locks' },
    ],
  },
  {
    key: 'energie', label: 'Énergie', tagline: 'Sport et forme', color: '#178A2E',
    sectors: [
      { label: 'Salle de sport', q: 'Salle de sport' }, { label: 'Coach sportif', q: 'Coach' }, { label: 'Coach à domicile', q: 'domicile' },
      { label: 'Danse', q: 'Danse' }, { label: 'Yoga et Pilates', q: 'Yoga' }, { label: 'Arts martiaux', q: 'Arts martiaux' },
      { label: 'Boxe', q: 'Boxe' }, { label: 'CrossFit', q: 'CrossFit' }, { label: 'Sport enfants', q: 'enfants' },
    ],
  },
  {
    key: 'vitalite', label: 'Vitalité', tagline: 'Santé et bien-être', color: '#0B5FC4',
    sectors: [
      { label: 'Massage et spa', q: 'Massage' }, { label: 'Hammam et sauna', q: 'Hammam' }, { label: 'Soins du corps', q: 'Soins du corps' },
      { label: 'Kiné', q: 'Kiné' }, { label: 'Ostéopathie', q: 'Ostéopathie' }, { label: 'Dentiste', q: 'dentaire' },
      { label: 'Nutrition', q: 'Nutrition' }, { label: 'Opticien', q: 'Opticien' }, { label: 'Maman et bébé', q: 'prénatal' },
    ],
  },
  {
    key: 'image', label: 'Image', tagline: 'Photo et style', color: '#D9680A',
    sectors: [
      { label: 'Photographe', q: 'Photo' }, { label: 'Vidéaste', q: 'Vidéo' }, { label: 'Studio photo', q: 'Studio' },
      { label: 'Contenu réseaux', q: 'contenu' }, { label: 'Community manager', q: 'Community' }, { label: 'Styliste', q: 'Styliste' },
      { label: 'Coiffure de mariée', q: 'mariée' }, { label: 'Wedding planner', q: 'Wedding' }, { label: 'Maquillage événementiel', q: 'événementiel' },
    ],
  },
];

export const sectorHref = (u: string, q?: string) => `/explorer/?activite=${u}${q ? `&q=${encodeURIComponent(q)}` : ''}`;

/** Catégories de l'annuaire par univers (mêmes clés que BelyahTags côté API). */
export const UNIVERSE_CATEGORIES: Record<string, [string, string, string][]> = {
  eclat: [['pour', 'femme', '👩🏾 Femme'], ['pour', 'homme', '👨🏾 Homme'], ['pour', 'enfant', '🧒🏾 Enfant'], ['cat', 'coiffure-africaine', 'Coiffure africaine'], ['cat', 'cheveux-naturels', 'Cheveux naturels'], ['cat', 'locks', 'Locks'], ['cat', 'tissages-perruques', 'Tissages et perruques'], ['cat', 'coiffure-libanaise', 'Coiffure libanaise'], ['cat', 'coiffure-indienne', 'Coiffure indienne'], ['cat', 'coupe-homme', 'Coupe homme et dégradé'], ['cat', 'barbe', 'Barbe'], ['cat', 'manucure', 'Manucure et pédicure'], ['cat', 'soins-visage', 'Soins du visage'], ['cat', 'maquillage', 'Maquillage'], ['cat', 'domicile', 'À domicile']],
  energie: [['cat', 'musculation', 'Musculation'], ['cat', 'fitness-cardio', 'Fitness et cardio'], ['cat', 'coaching', 'Coaching personnel'], ['cat', 'cours-collectifs', 'Cours collectifs'], ['cat', 'yoga-pilates', 'Yoga et Pilates'], ['cat', 'boxe', 'Boxe et arts martiaux'], ['cat', 'natation', 'Piscine et natation']],
  vitalite: [['cat', 'massage', 'Massage'], ['cat', 'spa', 'Spa, hammam, sauna'], ['cat', 'soins-corps', 'Soins du corps'], ['cat', 'minceur', 'Minceur']],
  image: [['cat', 'portrait', 'Portrait et shooting'], ['cat', 'mariage-evenement', 'Mariage et événements'], ['cat', 'video', 'Vidéo et films'], ['cat', 'photo-identite', 'Photo d’identité et tirages']],
};
