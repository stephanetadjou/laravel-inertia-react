<?php

namespace App\Support;

use App\Models\MarketplaceTip;
use Illuminate\Support\Str;

/**
 * Conseils génériques signés Belyah, en attendant ceux des pros : un ou deux
 * par métier, classés comme l'annuaire (univers, métier) et par thème. Les
 * métiers reprennent connectlyx/lib/universes.ts (clé = libellé en slug).
 * sync() est rejouable : il met à jour les conseils Belyah sans toucher à
 * ceux des pros ni aux compteurs de lecture.
 */
class BelyahTips
{
    public const THEMES = [
        'entretien' => 'Entretien et routine',
        'forme' => 'Rester en forme',
        'sante' => 'Santé et prévention',
        'detente' => 'Détente et anti-stress',
        'preparer' => 'Bien préparer sa séance',
        'choisir' => 'Bien choisir son pro',
        'style' => 'Style et tendances',
        'evenement' => 'Grands jours',
    ];

    /** Métier => [univers, libellé]. */
    public const TRADES = [
        'coiffure' => ['eclat', 'Coiffure'], 'tresses' => ['eclat', 'Tresses'], 'barbier' => ['eclat', 'Barbier'],
        'ongles' => ['eclat', 'Ongles'], 'maquillage' => ['eclat', 'Maquillage'], 'cils-et-sourcils' => ['eclat', 'Cils et sourcils'],
        'institut-de-beaute' => ['eclat', 'Institut de beauté'], 'epilation' => ['eclat', 'Épilation'], 'locks' => ['eclat', 'Locks'],
        'salle-de-sport' => ['energie', 'Salle de sport'], 'coach-sportif' => ['energie', 'Coach sportif'], 'coach-a-domicile' => ['energie', 'Coach à domicile'],
        'danse' => ['energie', 'Danse'], 'yoga-et-pilates' => ['energie', 'Yoga et Pilates'], 'arts-martiaux' => ['energie', 'Arts martiaux'],
        'boxe' => ['energie', 'Boxe'], 'crossfit' => ['energie', 'CrossFit'], 'sport-enfants' => ['energie', 'Sport enfants'],
        'massage-et-spa' => ['vitalite', 'Massage et spa'], 'hammam-et-sauna' => ['vitalite', 'Hammam et sauna'], 'soins-du-corps' => ['vitalite', 'Soins du corps'],
        'kine' => ['vitalite', 'Kiné'], 'osteopathie' => ['vitalite', 'Ostéopathie'], 'dentiste' => ['vitalite', 'Dentiste'],
        'nutrition' => ['vitalite', 'Nutrition'], 'opticien' => ['vitalite', 'Opticien'], 'maman-et-bebe' => ['vitalite', 'Maman et bébé'],
        'photographe' => ['image', 'Photographe'], 'videaste' => ['image', 'Vidéaste'], 'studio-photo' => ['image', 'Studio photo'],
        'contenu-reseaux' => ['image', 'Contenu réseaux'], 'community-manager' => ['image', 'Community manager'], 'styliste' => ['image', 'Styliste'],
        'coiffure-de-mariee' => ['image', 'Coiffure de mariée'], 'wedding-planner' => ['image', 'Wedding planner'], 'maquillage-evenementiel' => ['image', 'Maquillage événementiel'],
    ];

    /** @return list<array{0: string, 1: string, 2: string, 3: string, 4: list<array{0: string, 1: string}>}> */
    public static function all(): array
    {
        return [
            // Éclat
            ['coiffure', 'entretien', 'Comment entretenir ses cheveux crépus au quotidien ?', 'Des cheveux crépus en bonne santé, c’est surtout de l’hydratation, de la douceur et de la régularité. Voici une routine simple à tenir toute la semaine.', [
                ['Hydratez avant de nourrir', 'Vaporisez de l’eau ou un spray hydratant sur les longueurs, puis scellez avec une huile ou un beurre léger (méthode LOC : liquide, huile, crème).'],
                ['Démêlez sur cheveux humides', 'Utilisez les doigts ou un peigne à dents larges, des pointes vers les racines, jamais à sec.'],
                ['Protégez la nuit', 'Dormez avec un bonnet ou une taie en satin : moins de frottements, moins de casse.'],
                ['Espacez la chaleur', 'Fer et lisseur au maximum une fois par semaine, toujours avec un protecteur thermique.'],
                ['Faites un point chez votre coiffeur', 'Une coupe des pointes tous les 2 à 3 mois garde des cheveux sains et aide la pousse.'],
            ]],
            ['coiffure', 'entretien', 'Comment faire pousser ses cheveux plus vite ?', 'Les cheveux poussent d’environ 1 cm par mois : le secret est surtout de garder la longueur en évitant la casse.', [
                ['Massez le cuir chevelu', '5 minutes, deux à trois fois par semaine, pour stimuler la circulation.'],
                ['Limitez les tractions', 'Évitez les coiffures trop serrées qui fragilisent les tempes.'],
                ['Mangez varié', 'Protéines, fer et eau en quantité suffisante nourrissent la fibre.'],
                ['Coupez les pointes abîmées', 'Une fourche remonte le long du cheveu : mieux vaut couper un peu que casser beaucoup.'],
            ]],
            ['tresses', 'entretien', 'Comment faire durer ses tresses plus longtemps ?', 'Des tresses bien entretenues tiennent 4 à 6 semaines sans abîmer vos cheveux naturels.', [
                ['Hydratez le cuir chevelu', 'Un spray léger tous les 2 à 3 jours évite les démangeaisons et les pellicules.'],
                ['Lavez en douceur', 'Shampoing dilué appliqué sur le cuir chevelu, rinçage abondant, séchage complet.'],
                ['Attachez la nuit', 'Un foulard ou un bonnet en satin garde les tresses nettes et limite les frisottis.'],
                ['Ne dépassez pas 8 semaines', 'Au-delà, les racines s’emmêlent et la dépose devient risquée pour vos cheveux.'],
            ]],
            ['tresses', 'preparer', 'Que faire avant un rendez-vous pour des tresses ?', 'Une bonne préparation raccourcit la séance et protège vos cheveux.', [
                ['Arrivez cheveux propres et démêlés', 'Sauf si le salon s’en charge : demandez-le au moment de réserver.'],
                ['Choisissez le modèle à l’avance', 'Envoyez une photo au pro : il vous dira la durée, la quantité de mèches et le prix.'],
                ['Signalez les zones sensibles', 'Tempes fragiles ou cuir chevelu irrité : dites-le pour adapter la tension.'],
                ['Prévoyez le temps qu’il faut', 'Certaines tresses demandent 4 à 8 heures : un en-cas et de l’eau aident.'],
            ]],
            ['barbier', 'entretien', 'Comment entretenir sa barbe entre deux passages chez le barbier ?', 'Une barbe nette, c’est quelques gestes simples et un passage régulier chez votre barbier.', [
                ['Lavez-la deux fois par semaine', 'Avec un savon doux ou un shampoing à barbe, pas avec le gel douche.'],
                ['Huilez chaque jour', 'Quelques gouttes d’huile à barbe adoucissent le poil et calment les démangeaisons.'],
                ['Brossez dans le sens du poil', 'Pour discipliner et répartir l’huile.'],
                ['Retouchez seulement le contour', 'Laissez la forme à votre barbier, toutes les 2 à 3 semaines.'],
            ]],
            ['ongles', 'entretien', 'Comment garder une belle manucure plus longtemps ?', 'Quelques réflexes prolongent votre pose de plusieurs jours.', [
                ['Portez des gants pour le ménage', 'Les produits ménagers attaquent vernis et cuticules.'],
                ['Hydratez les cuticules', 'Une goutte d’huile le soir garde des contours nets.'],
                ['N’utilisez pas vos ongles comme outils', 'Ouvrir une canette ou gratter une étiquette fait sauter la pose.'],
                ['Prévoyez un remplissage', 'Toutes les 3 semaines pour le gel ou la résine.'],
            ]],
            ['maquillage', 'style', 'Comment faire tenir son maquillage avec la chaleur ?', 'Sous un climat chaud et humide, la tenue se prépare dès le soin de la peau.', [
                ['Matifiez la peau', 'Une crème légère non grasse, puis une base matifiante sur la zone T.'],
                ['Misez sur les textures fines', 'Fond de teint fluide ou poudre minérale plutôt que crème épaisse.'],
                ['Fixez', 'Un spray fixateur ou une poudre translucide en fin de maquillage.'],
                ['Gardez des papiers matifiants', 'Ils retirent l’excès de sébum sans toucher au maquillage.'],
            ]],
            ['cils-et-sourcils', 'entretien', 'Comment entretenir ses extensions de cils ?', 'Des extensions bien entretenues tiennent 3 à 4 semaines.', [
                ['Pas d’eau pendant 24 heures', 'La colle doit sécher complètement après la pose.'],
                ['Démaquillez sans huile', 'Les produits huileux décollent les extensions.'],
                ['Brossez chaque matin', 'Avec une petite brosse propre, pour garder la courbure.'],
                ['Prévoyez un remplissage', 'Toutes les 2 à 3 semaines chez votre technicienne.'],
            ]],
            ['institut-de-beaute', 'entretien', 'Quelle routine de soin du visage pour une peau qui brille ?', 'Une routine simple, matin et soir, suffit pour une peau nette et éclatante.', [
                ['Nettoyez matin et soir', 'Un nettoyant doux, sans savon décapant.'],
                ['Hydratez même une peau grasse', 'Une peau déshydratée produit plus de sébum.'],
                ['Protégez du soleil', 'Un écran solaire tous les jours limite les taches.'],
                ['Faites un soin en institut chaque mois', 'Nettoyage en profondeur et conseils adaptés à votre type de peau.'],
            ]],
            ['epilation', 'preparer', 'Comment préparer sa peau avant une épilation ?', 'Une peau bien préparée, c’est une épilation moins douloureuse et sans poils incarnés.', [
                ['Laissez pousser 3 à 5 mm', 'Le poil doit être assez long pour la cire.'],
                ['Gommez deux jours avant', 'Pour libérer les poils et éviter qu’ils s’incarnent.'],
                ['Évitez le soleil et les crèmes le jour J', 'La peau doit être propre et non irritée.'],
                ['Hydratez dès le lendemain', 'Et gommez une fois par semaine ensuite.'],
            ]],
            ['locks', 'entretien', 'Comment entretenir ses locks ?', 'Des locks propres et bien entretenues restent belles et saines pendant des années.', [
                ['Lavez toutes les 1 à 2 semaines', 'Shampoing sans résidus, rinçage abondant, séchage complet pour éviter les odeurs.'],
                ['Hydratez légèrement', 'Un spray à l’eau de rose ou à l’aloe vera, sans produits lourds.'],
                ['Resserrez les racines régulièrement', 'Toutes les 4 à 6 semaines chez votre locticien, pas plus souvent.'],
                ['Protégez la nuit', 'Bonnet en satin pour limiter les peluches.'],
            ]],
            // Énergie
            ['salle-de-sport', 'forme', 'Comment rester en forme quand on travaille beaucoup ?', 'Pas besoin de deux heures par jour : la régularité compte plus que la durée.', [
                ['Visez trois séances de 30 minutes', 'Bloquez-les dans votre agenda comme un rendez-vous.'],
                ['Bougez entre les séances', 'Escaliers, marche, pauses debout : chaque pas compte.'],
                ['Dormez suffisamment', '7 heures de sommeil aident la récupération et la motivation.'],
                ['Faites-vous accompagner au début', 'Un coach ou une salle vous donne un programme adapté et évite les blessures.'],
            ]],
            ['salle-de-sport', 'preparer', 'Comment bien débuter à la salle de sport ?', 'Les premières semaines décident souvent de la suite : commencez doucement et avec un plan.', [
                ['Faites un bilan', 'Demandez une séance découverte pour fixer un objectif réaliste.'],
                ['Échauffez-vous 10 minutes', 'Toujours, même pour une séance courte.'],
                ['Apprenez les bons gestes', 'Mieux vaut une charge légère bien placée qu’une charge lourde mal faite.'],
                ['Notez vos progrès', 'Voir ses progrès est le meilleur moteur pour continuer.'],
            ]],
            ['coach-sportif', 'forme', 'Comment perdre du ventre durablement ?', 'On ne perd pas de graisse à un seul endroit : il faut combiner mouvement, alimentation et patience.', [
                ['Associez renforcement et cardio', 'Deux à trois séances par semaine, avec des exercices pour tout le corps.'],
                ['Réduisez sucres et boissons sucrées', 'C’est souvent le changement le plus efficace.'],
                ['Gainage tous les jours', 'Planche, 3 fois 30 secondes, pour une sangle abdominale solide.'],
                ['Comptez en semaines, pas en jours', 'Des résultats visibles arrivent en 6 à 8 semaines avec un programme suivi.'],
            ]],
            ['coach-a-domicile', 'forme', 'Comment faire du sport à la maison sans matériel ?', 'Votre poids du corps suffit pour un entraînement complet.', [
                ['Squats, pompes, fentes, gainage', '4 exercices, 3 tours, 40 secondes d’effort et 20 secondes de repos.'],
                ['Gardez un créneau fixe', 'Même heure, même endroit : l’habitude s’installe plus vite.'],
                ['Augmentez progressivement', 'Un tour ou quelques répétitions de plus chaque semaine.'],
                ['Un coach à domicile corrige vos gestes', 'Il adapte la séance à votre niveau et à votre espace.'],
            ]],
            ['danse', 'forme', 'La danse, un bon moyen de garder la forme ?', 'Oui : la danse fait travailler cœur, équilibre et mémoire, en s’amusant.', [
                ['Choisissez un style qui vous plaît', 'Afro, salsa, zumba, hip-hop : le plaisir fait revenir.'],
                ['Commencez par un cours d’essai', 'La plupart des écoles en proposent un.'],
                ['Portez des chaussures adaptées', 'Pour protéger genoux et chevilles.'],
                ['Hydratez-vous', 'Une bouteille d’eau à chaque cours.'],
            ]],
            ['yoga-et-pilates', 'detente', 'Comment évacuer le stress avec le yoga ?', 'Quelques minutes de respiration et de postures douces suffisent à faire baisser la tension.', [
                ['Respirez lentement', '4 secondes à l’inspiration, 6 à l’expiration, pendant 3 minutes.'],
                ['Pratiquez des postures simples', 'Posture de l’enfant, chat-vache, jambes contre le mur.'],
                ['Soyez régulier', '10 minutes chaque jour valent mieux qu’une heure par mois.'],
                ['Prenez quelques cours encadrés', 'Un professeur corrige l’alignement et évite les douleurs.'],
            ]],
            ['arts-martiaux', 'choisir', 'Quel art martial choisir pour débuter ?', 'Le bon art martial dépend de votre objectif : forme, défense, discipline ou compétition.', [
                ['Forme et cardio', 'Kick-boxing ou taekwondo.'],
                ['Défense personnelle', 'Krav-maga ou jiu-jitsu.'],
                ['Discipline et concentration', 'Karaté ou judo, très adaptés aussi aux enfants.'],
                ['Essayez avant de vous engager', 'Demandez un cours d’essai et observez l’ambiance du club.'],
            ]],
            ['boxe', 'preparer', 'Que faut-il pour commencer la boxe ?', 'Peu de matériel, mais le bon, pour progresser sans se blesser.', [
                ['Des bandes et des gants', 'Les bandes protègent poignets et articulations.'],
                ['Un protège-dents', 'Indispensable dès qu’il y a de l’opposition.'],
                ['Commencez par la technique', 'Garde, déplacements et coups de base avant les combats.'],
                ['Choisissez un club encadré', 'Un entraîneur diplômé adapte l’intensité à votre niveau.'],
            ]],
            ['crossfit', 'sante', 'Comment éviter les blessures en CrossFit ?', 'Le CrossFit est intense : la technique et la récupération passent avant la performance.', [
                ['Apprenez les mouvements à vide', 'Avant d’ajouter du poids.'],
                ['Adaptez les séances', 'Allégez les charges et les répétitions au début : tout se module.'],
                ['Échauffez-vous et étirez-vous', 'Avant et après chaque séance.'],
                ['Écoutez la douleur', 'Une douleur articulaire n’est pas normale : arrêtez et parlez-en au coach.'],
            ]],
            ['sport-enfants', 'forme', 'Quel sport choisir pour son enfant ?', 'Le meilleur sport est celui qu’il aime : laissez-le essayer.', [
                ['Avant 6 ans, variez', 'Éveil sportif, natation, danse : on développe la motricité.'],
                ['Écoutez ses envies', 'Un enfant motivé progresse et continue.'],
                ['Vérifiez l’encadrement', 'Groupes adaptés à l’âge, éducateurs formés.'],
                ['Faites un essai', 'Un ou deux cours avant de payer l’année.'],
            ]],
            // Vitalité
            ['massage-et-spa', 'detente', 'Quels sont les bienfaits d’un massage régulier ?', 'Un massage régulier détend les muscles, améliore le sommeil et aide à gérer le stress.', [
                ['Choisissez selon votre besoin', 'Relaxant pour décompresser, tonique ou sportif pour les tensions musculaires.'],
                ['Prévenez de vos douleurs', 'Le praticien adapte la pression.'],
                ['Buvez de l’eau après', 'Pour aider le corps à récupérer.'],
                ['Un rythme mensuel', 'Une séance par mois suffit pour sentir la différence dans la durée.'],
            ]],
            ['hammam-et-sauna', 'sante', 'Hammam ou sauna : comment en profiter sans risque ?', 'La chaleur détend et purifie la peau, à condition de respecter quelques règles.', [
                ['Pas plus de 15 minutes d’affilée', 'Puis une pause au frais.'],
                ['Hydratez-vous avant et après', 'On transpire beaucoup.'],
                ['Évitez juste après un repas', 'Attendez au moins une heure.'],
                ['Demandez l’avis de votre médecin', 'En cas de grossesse, de problème cardiaque ou de tension.'],
            ]],
            ['soins-du-corps', 'entretien', 'Comment avoir une peau douce toute l’année ?', 'Gommage, hydratation et protection : le trio pour une peau du corps douce.', [
                ['Gommez une fois par semaine', 'Pour éliminer les peaux mortes.'],
                ['Hydratez après la douche', 'Sur peau encore légèrement humide, avec un beurre ou une huile.'],
                ['Buvez suffisamment', 'La peau se nourrit aussi de l’intérieur.'],
                ['Offrez-vous un soin complet', 'Gommage et enveloppement en institut, une fois par mois.'],
            ]],
            ['kine', 'sante', 'Comment soulager un mal de dos lié au travail assis ?', 'La plupart des douleurs de dos viennent de la posture et du manque de mouvement.', [
                ['Réglez votre poste', 'Écran à hauteur des yeux, pieds à plat, dos appuyé.'],
                ['Levez-vous toutes les heures', 'Deux minutes de marche ou d’étirements.'],
                ['Renforcez le dos et les abdominaux', 'Gainage et exercices doux, plusieurs fois par semaine.'],
                ['Consultez si la douleur dure', 'Au-delà de quelques jours, un kiné ou un médecin fait le point.'],
            ]],
            ['osteopathie', 'sante', 'Quand consulter un ostéopathe ?', 'L’ostéopathe aide en cas de douleurs ou de raideurs, en complément du suivi médical.', [
                ['Douleurs de dos ou de nuque', 'Après un faux mouvement ou une mauvaise posture.'],
                ['Après un effort ou une chute', 'Quand une raideur s’installe.'],
                ['Pendant ou après une grossesse', 'Pour soulager le bassin et le dos.'],
                ['En prévention', 'Une à deux séances par an pour les sportifs.'],
            ]],
            ['dentiste', 'sante', 'Comment garder des dents saines et blanches ?', 'Des dents saines, c’est un brossage soigné et une visite régulière chez le dentiste.', [
                ['Brossez 2 minutes, matin et soir', 'Avec un dentifrice fluoré.'],
                ['Utilisez le fil dentaire', 'Pour nettoyer entre les dents, là où la brosse ne passe pas.'],
                ['Limitez sucres et grignotage', 'Ils nourrissent les bactéries des caries.'],
                ['Un contrôle par an', 'Avec un détartrage, pour prévenir plutôt que soigner.'],
            ]],
            ['nutrition', 'sante', 'Comment bien manger avec un petit budget ?', 'Manger équilibré n’est pas forcément cher : misez sur les produits locaux et de saison.', [
                ['Remplissez la moitié de l’assiette de légumes', 'Feuilles, gombo, aubergines, selon le marché.'],
                ['Variez les protéines', 'Poisson, haricots, œufs, arachides.'],
                ['Préférez l’eau', 'Aux sodas et jus sucrés.'],
                ['Demandez un plan adapté', 'Un nutritionniste tient compte de vos habitudes et de votre santé.'],
            ]],
            ['opticien', 'sante', 'Comment protéger ses yeux des écrans ?', 'Les écrans fatiguent les yeux : quelques habitudes suffisent à les soulager.', [
                ['Appliquez la règle 20-20-20', 'Toutes les 20 minutes, regardez à 6 mètres pendant 20 secondes.'],
                ['Clignez des yeux', 'Pour éviter la sécheresse.'],
                ['Réglez la luminosité', 'Ni trop forte ni trop faible par rapport à la pièce.'],
                ['Contrôlez votre vue', 'Tous les deux ans, ou plus tôt si vous avez mal à la tête.'],
            ]],
            ['maman-et-bebe', 'sante', 'Comment prendre soin de soi pendant la grossesse ?', 'Bouger en douceur, bien manger et se reposer : votre corps et votre bébé en profitent.', [
                ['Restez active en douceur', 'Marche, yoga prénatal, natation, avec l’accord de votre sage-femme ou médecin.'],
                ['Hydratez votre peau', 'Ventre, seins, hanches, pour limiter les vergetures.'],
                ['Reposez-vous', 'Siestes et pauses sont permises.'],
                ['Faites-vous accompagner', 'Massage prénatal, préparation à l’accouchement.'],
            ]],
            // Image
            ['photographe', 'choisir', 'Comment choisir son photographe ?', 'Un bon photographe, c’est un style qui vous plaît et une organisation claire.', [
                ['Regardez son portfolio', 'Le style doit correspondre à ce que vous voulez.'],
                ['Demandez ce qui est compris', 'Nombre de photos, retouches, délai de livraison.'],
                ['Parlez du lieu et de l’heure', 'La lumière de fin de journée est souvent la plus belle.'],
                ['Réservez tôt', 'Surtout pour un mariage ou une période de fêtes.'],
            ]],
            ['studio-photo', 'preparer', 'Comment réussir sa séance photo en studio ?', 'Une séance réussie se prépare : tenue, idées et détente.', [
                ['Préparez 2 ou 3 tenues', 'Unies de préférence, aux couleurs qui vous vont.'],
                ['Montrez des exemples', 'Quelques photos qui vous inspirent.'],
                ['Prenez soin de vous la veille', 'Sommeil, hydratation, coiffure et ongles faits.'],
                ['Laissez-vous guider', 'Le photographe vous aide à trouver les bonnes poses.'],
            ]],
            ['videaste', 'evenement', 'Comment préparer la vidéo de son événement ?', 'Un bon film se prépare avec le vidéaste avant le jour J.', [
                ['Listez les moments clés', 'Arrivée, discours, danse, invités importants.'],
                ['Choisissez le format', 'Film long, résumé de 3 minutes, extraits pour les réseaux.'],
                ['Prévoyez un repérage', 'Le vidéaste connaît la lumière et les accès.'],
                ['Fixez le délai de livraison', 'Et le nombre de versions.'],
            ]],
            ['contenu-reseaux', 'style', 'Comment avoir de belles photos pour ses réseaux sociaux ?', 'Lumière, cadre et régularité font la différence.', [
                ['Utilisez la lumière du jour', 'Face à une fenêtre, jamais à contre-jour.'],
                ['Nettoyez l’objectif', 'Un simple geste qui change tout.'],
                ['Gardez un style cohérent', 'Mêmes tons et même ambiance d’une photo à l’autre.'],
                ['Faites une séance pro', 'Pour constituer une réserve de photos de qualité pour plusieurs mois.'],
            ]],
            ['community-manager', 'choisir', 'Comment faire connaître son activité sur les réseaux sociaux ?', 'Être régulier et montrer son travail attire de nouveaux clients.', [
                ['Publiez 3 fois par semaine', 'Avant, après, coulisses, avis de clients.'],
                ['Répondez vite', 'Aux messages et aux commentaires.'],
                ['Indiquez comment réserver', 'Un lien vers votre vitrine Belyah dans la bio.'],
                ['Déléguez si vous manquez de temps', 'Un community manager planifie et anime pour vous.'],
            ]],
            ['styliste', 'style', 'Comment trouver son style vestimentaire ?', 'Votre style, c’est ce qui vous met à l’aise et vous ressemble.', [
                ['Identifiez vos pièces préférées', 'Celles que vous portez le plus souvent.'],
                ['Connaissez vos couleurs', 'Celles qui illuminent votre teint.'],
                ['Misez sur quelques basiques', 'Faciles à associer.'],
                ['Faites-vous conseiller', 'Un styliste vous aide à composer une garde-robe qui vous ressemble.'],
            ]],
            ['coiffure-de-mariee', 'evenement', 'Comment préparer sa coiffure de mariée ?', 'Une coiffure de mariée se prépare plusieurs semaines avant le jour J.', [
                ['Réservez 3 à 6 mois avant', 'Les bonnes coiffeuses sont vite prises.'],
                ['Faites un essai', 'Avec le voile et les accessoires.'],
                ['Prenez soin de vos cheveux', 'Soins réguliers dans les semaines qui précèdent.'],
                ['Prévoyez la tenue de la journée', 'Et une retouche pour la soirée.'],
            ]],
            ['wedding-planner', 'evenement', 'Par où commencer l’organisation de son mariage ?', 'Un mariage se prépare en étapes : budget, date, puis prestataires.', [
                ['Fixez le budget et le nombre d’invités', 'Tout le reste en dépend.'],
                ['Choisissez la date et le lieu', 'Au moins 8 à 12 mois avant.'],
                ['Réservez les prestataires clés', 'Traiteur, photographe, coiffure et maquillage.'],
                ['Faites-vous accompagner', 'Un wedding planner coordonne tout et vous laisse profiter.'],
            ]],
            ['maquillage-evenementiel', 'evenement', 'Comment avoir un maquillage qui tient toute la nuit ?', 'Pour une soirée ou un mariage, la tenue se joue sur la préparation.', [
                ['Préparez la peau la veille', 'Hydratation et pas de nouveau produit.'],
                ['Faites un essai', 'Avec votre maquilleuse, quelques jours avant.'],
                ['Base, fixateur et poudre', 'Les trois piliers de la tenue.'],
                ['Gardez un kit de retouche', 'Rouge à lèvres, poudre et papiers matifiants.'],
            ]],
        ];
    }

    /** Écrit ou met à jour les conseils Belyah (sans toucher aux compteurs ni aux conseils des pros). */
    public static function sync(): void
    {
        foreach (self::all() as [$trade, $theme, $title, $summary, $steps]) {
            $steps = array_map(fn ($s) => ['title' => $s[0], 'text' => $s[1]], $steps);
            $tip = MarketplaceTip::firstOrNew(['slug' => Str::slug($title)]);
            if ($tip->exists && $tip->organization_id !== null) {
                continue;
            }
            $tip->fill([
                'organization_id' => null, 'univers' => self::TRADES[$trade][0], 'trade' => $trade, 'theme' => $theme,
                'title' => $title, 'summary' => $summary, 'steps' => $steps,
                'reading_minutes' => MarketplaceTip::readingMinutes($summary, $steps),
                'status' => MarketplaceTip::STATUS_PUBLISHED, 'published_at' => $tip->published_at ?? now(),
            ])->save();
        }
    }
}
