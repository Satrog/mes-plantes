import type { ArtworkKey } from '../types/models'

export type CuttingMethod = 'water' | 'sphagnum' | 'soil' | 'division'

export interface SpeciesPropagationGuide {
  bestMethod: CuttingMethod
  bestSeason: string
  whereToCut: string
  rootingDuration: string
  difficulty: 'Très facile' | 'Facile' | 'Intermédiaire'
  idealTemp: string
  keyTip: string
}

export const CUTTING_METHOD_LABELS: Record<
  CuttingMethod,
  { label: string; shortLabel: string; hint: string }
> = {
  water: {
    label: 'Dans l’eau',
    shortLabel: 'Eau',
    hint: 'Idéal pour voir les racines pousser · changer l’eau tous les 4–5 j',
  },
  sphagnum: {
    label: 'Sphaigne ou perlite',
    shortLabel: 'Sphaigne / Perlite',
    hint: 'Humide mais très aéré · limite la pourriture et facilite l’empotage',
  },
  soil: {
    label: 'Terreau léger',
    shortLabel: 'Terreau',
    hint: 'Substrat aéré (terreau + 30 % perlite) pour succulentes et rejets',
  },
  division: {
    label: 'Division / rejet',
    shortLabel: 'Division',
    hint: 'Séparer une touffe ou un rejet déjà muni de racines au rempotage',
  },
}

export const IDEAL_PROPAGATION_CONDITIONS = [
  {
    title: 'Quand bouturer ?',
    detail:
      'Idéalement de mars à septembre (phase de croissance active). En hiver, uniquement si la bouture est placée sous une lampe de croissance LED 10–12 h/j.',
  },
  {
    title: 'Température idéale : 20 – 25 °C',
    detail:
      'La chaleur douce accélère fortement l’apparition des racines. Évitez les rebords de fenêtre froids (< 17 °C) et les courants d’air.',
  },
  {
    title: 'Lumière vive sans soleil direct',
    detail:
      'Près d’une fenêtre voilée ou sous lampe LED (25–40 cm). Le soleil direct chauffe l’eau et grille les jeunes feuilles sans racines.',
  },
  {
    title: 'Humidité ambiante élevée (65 – 80 %)',
    detail:
      'Sans racines, la bouture boit peu : une mini-serre, une cloche ou un sac transparent entrouvert réduit la déshydratation.',
  },
] as const

export const OFTEN_FORGOTTEN_TIPS = [
  {
    title: 'Désinfecter la lame à l’alcool à 70°',
    detail:
      'Avant chaque coupe, passez sécateur ou ciseaux propres à l’alcool pour éviter les bactéries qui font noircir la tige.',
  },
  {
    title: 'Laisser sécher la coupe (cal) sur les grasses',
    detail:
      'Pour Cactus, Succulentes, Kalanchoé, Aloe ou ZZ : laissez sécher 12 à 48 h à l’air libre avant de planter pour éviter la pourriture.',
  },
  {
    title: 'Aucune feuille immergée dans l’eau',
    detail:
      'Retirez les feuilles basses : une feuille qui trempe pourrit en 48 h et pollue toute l’eau du bocal.',
  },
  {
    title: 'Empoter au bon moment (racines de 3 à 5 cm)',
    detail:
      'Trop tôt = la plante peine à reprendre. Trop tard (> 10 cm) = les racines d’eau supportent mal la transition vers le terreau.',
  },
  {
    title: 'Transition douce les 15 premiers jours en terre',
    detail:
      'Après mise en pot (petit pot percé de 7–10 cm), gardez le terreau légèrement plus frais pendant 2 semaines avant d’espacer les arrosages.',
  },
] as const

export const SPECIES_PROPAGATION_GUIDES: Record<
  ArtworkKey,
  SpeciesPropagationGuide
> = {
  pilea: {
    bestMethod: 'division',
    bestSeason: 'Mars – Octobre',
    whereToCut:
      'Détachez un rejet (bébé Pilea) à la base de la plante mère avec un couteau propre, idéalement avec déjà quelques petites racines.',
    rootingDuration: '1 à 3 semaines',
    difficulty: 'Très facile',
    idealTemp: '20 – 24 °C',
    keyTip:
      'Si le rejet n’a pas encore de racines, placez sa tige 10–15 jours dans l’eau (sans mouiller les feuilles) avant de l’empoter.',
  },
  pothos: {
    bestMethod: 'water',
    bestSeason: 'Toute l’année (optimal printemps–été)',
    whereToCut:
      'Coupez une tige 1 à 2 cm sous un nœud (petite bosse brune où naissent les racines aériennes), en gardant 1 à 2 feuilles.',
    rootingDuration: '1 à 3 semaines',
    difficulty: 'Très facile',
    idealTemp: '20 – 26 °C',
    keyTip:
      'Astuce bonus : une bouture de Pothos dans le même verre qu’une bouture plus lente libère des hormones naturelles d’enracinement.',
  },
  monstera: {
    bestMethod: 'water',
    bestSeason: 'Avril – Septembre',
    whereToCut:
      'Coupez impérativement 2 cm sous un nœud muni d’une racine aérienne et d’au moins une feuille saine.',
    rootingDuration: '3 à 6 semaines',
    difficulty: 'Facile',
    idealTemp: '22 – 26 °C',
    keyTip:
      'Un tronçon sans nœud ne fera jamais de nouvelles feuilles. Rincez délicatement la racine aérienne avant de la plonger dans l’eau.',
  },
  philodendron: {
    bestMethod: 'water',
    bestSeason: 'Mars – Septembre',
    whereToCut:
      'Coupez 1 à 2 cm sous un nœud (où la feuille rejoint la tige) en retirant la feuille du bas si elle touche l’eau.',
    rootingDuration: '2 à 4 semaines',
    difficulty: 'Très facile',
    idealTemp: '20 – 25 °C',
    keyTip:
      'Changez l’eau tous les 4–5 jours avec de l’eau à température ambiante (jamais glacée).',
  },
  maranta: {
    bestMethod: 'water',
    bestSeason: 'Avril – Août',
    whereToCut:
      'Coupez juste sous un nœud renflé d’une tige portant 2 à 3 feuilles. Évitez les tiges trop fines.',
    rootingDuration: '2 à 4 semaines',
    difficulty: 'Facile',
    idealTemp: '21 – 25 °C',
    keyTip:
      'Placez-la en lumière douce et à l’abri des courants d’air : les feuilles de Maranta s’enroulent vite si l’air est sec.',
  },
  calathea: {
    bestMethod: 'division',
    bestSeason: 'Avril – Juin (au rempotage)',
    whereToCut:
      'Ne se bouture pas par feuille/tige : séparez délicatement la motte en 2 ou 3 touffes ayant chacune leurs propres racines et 3+ feuilles.',
    rootingDuration: 'Reprise en 2 à 3 semaines',
    difficulty: 'Intermédiaire',
    idealTemp: '21 – 25 °C',
    keyTip:
      'Arrosez à l’eau filtrée/pluie après division et gardez une bonne humidité ambiante pour limiter le stress.',
  },
  anthurium: {
    bestMethod: 'division',
    bestSeason: 'Avril – Août',
    whereToCut:
      'Séparez un rejet latéral au rempotage en conservant un maximum de racines charnues intactes, ou bouturez une tige avec nœud en sphaigne.',
    rootingDuration: '3 à 6 semaines',
    difficulty: 'Intermédiaire',
    idealTemp: '22 – 26 °C',
    keyTip:
      'La sphaigne humide et essorée donne de meilleurs résultats que l’eau pure pour les racines épaisses d’Anthurium.',
  },
  zz: {
    bestMethod: 'division',
    bestSeason: 'Avril – Septembre',
    whereToCut:
      'Méthode la plus rapide : divisez les rhizomes au rempotage. En bouture de tige/foliole dans l’eau ou le terreau, comptez plusieurs mois.',
    rootingDuration: 'Division immédiate · tige : 2 à 5 mois',
    difficulty: 'Facile',
    idealTemp: '21 – 26 °C',
    keyTip:
      'Ne jetez pas une bouture de ZZ trop vite : elle forme d’abord un petit tubercule (rhizome) avant de sortir sa première pousse.',
  },
  spathiphyllum: {
    bestMethod: 'division',
    bestSeason: 'Mars – Juin (au rempotage)',
    whereToCut:
      'Démêlez délicatement la motte et séparez les touffes à la main ou au couteau propre, en gardant au moins 3 feuilles et de belles racines sur chaque éclat.',
    rootingDuration: 'Reprise en 2 à 3 semaines',
    difficulty: 'Très facile',
    idealTemp: '20 – 25 °C',
    keyTip:
      'Ne vous inquiétez pas si le feuillage retombe légèrement 48 h après la division : gardez le terreau frais sans excès et à l’abri du soleil direct.',
  },
  kalanchoe: {
    bestMethod: 'soil',
    bestSeason: 'Mars – Septembre',
    whereToCut:
      'Prélevez une tige non fleurie de 6–8 cm, retirez les feuilles du bas et laissez cicatriser 24 h avant de piquer en terreau drainant.',
    rootingDuration: '2 à 3 semaines',
    difficulty: 'Très facile',
    idealTemp: '20 – 24 °C',
    keyTip:
      'N’arrosez pas pendant les 4–5 premiers jours après la mise en terreau, puis humidifiez très légèrement.',
  },
  ficus: {
    bestMethod: 'water',
    bestSeason: 'Avril – Août',
    whereToCut:
      'Coupez une extrémité semi-ligneuse de 12–15 cm avec 2–3 feuilles. Rincez la sève blanche (latex) à l’eau tiède avant de mettre en eau.',
    rootingDuration: '4 à 8 semaines',
    difficulty: 'Intermédiaire',
    idealTemp: '22 – 26 °C',
    keyTip:
      'Portez des gants si peau sensible (le latex est irritant) et gardez une belle luminosité indirecte.',
  },
  orchidee: {
    bestMethod: 'division',
    bestSeason: 'Printemps (après floraison)',
    whereToCut:
      'Attendez qu’un « keiki » (bébé orchidée apparu sur une hampe) ait au moins 3 racines de 5 cm et 2–3 feuilles avant de le détacher.',
    rootingDuration: 'Reprise directe en écorces fines',
    difficulty: 'Intermédiaire',
    idealTemp: '21 – 25 °C',
    keyTip:
      'N’utilisez jamais de terreau classique : empotez le keiki dans de petites écorces de pin + un peu de sphaigne.',
  },
  fougere: {
    bestMethod: 'division',
    bestSeason: 'Mars – Mai',
    whereToCut:
      'Les fougères se multiplient par division de la motte au printemps (couteau propre) en gardant de belles racines sur chaque moitié.',
    rootingDuration: 'Reprise en 2 à 3 semaines',
    difficulty: 'Facile',
    idealTemp: '19 – 23 °C',
    keyTip:
      'Maintenez le substrat frais (jamais détrempé) et vaporisez légèrement l’air autour pendant la reprise.',
  },
  aloe: {
    bestMethod: 'division',
    bestSeason: 'Avril – Septembre',
    whereToCut:
      'Détachez un rejet apparu à la base du pied mère (avec ses racines si possible) ou laissez sécher la coupe 48 h avant de planter en terreau cactées.',
    rootingDuration: '2 à 4 semaines',
    difficulty: 'Très facile',
    idealTemp: '20 – 26 °C',
    keyTip:
      'N’arrosez pas pendant 5 à 7 jours après la plantation pour éviter tout risque de pourriture de la base.',
  },
  cactus: {
    bestMethod: 'soil',
    bestSeason: 'Mai – Août',
    whereToCut:
      'Détachez un rejet ou coupez un article proprement avec des gants. Laissez sécher 4 à 7 jours à l’ombre jusqu’à formation d’un cal bien sec.',
    rootingDuration: '3 à 6 semaines',
    difficulty: 'Facile',
    idealTemp: '22 – 28 °C',
    keyTip:
      'Plantez dans un mélange très minéral (50 % sable/perlite) et attendez 10 jours avant le tout premier mini-arrosage.',
  },
  palm: {
    bestMethod: 'division',
    bestSeason: 'Avril – Juin',
    whereToCut:
      'Uniquement pour les palmiers cespiteux (multi-tiges) : séparez délicatement 2–3 tiges avec leurs racines au rempotage sans casser le pivot.',
    rootingDuration: 'Reprise en 4 à 6 semaines',
    difficulty: 'Intermédiaire',
    idealTemp: '21 – 25 °C',
    keyTip:
      'Les racines de palmier sont sensibles : manipulez la motte avec douceur et utilisez un pot profond.',
  },
  dracaena: {
    bestMethod: 'water',
    bestSeason: 'Avril – Août',
    whereToCut:
      'Coupez un tronçon de tête de 12–15 cm avec un bouquet de feuilles (la plante mère repartira sur les côtés !). Retirez les feuilles du bas.',
    rootingDuration: '3 à 6 semaines',
    difficulty: 'Facile',
    idealTemp: '21 – 25 °C',
    keyTip:
      'Utilisez de l’eau filtrée ou reposée (les Dracaena craignent le fluor/calcaire) et changez-la tous les 4 jours.',
  },
  sansevieria: {
    bestMethod: 'division',
    bestSeason: 'Avril – Août',
    whereToCut:
      'Divisez les rejets avec un morceau de rhizome au rempotage (ou bouturez un tronçon de feuille de 8 cm en laissant sécher 48 h).',
    rootingDuration: 'Reprise immédiate (division) · 5–8 sem. (feuille)',
    difficulty: 'Facile',
    idealTemp: '20 – 26 °C',
    keyTip:
      'Seule la division du rhizome conserve la bordure jaune panachée (une bouture de feuille revient au vert).',
  },
  oxalis: {
    bestMethod: 'division',
    bestSeason: 'Mars – Juin',
    whereToCut:
      'Séparez délicatement les petits rhizomes (écailles roses) dans le terreau lors du rempotage.',
    rootingDuration: 'Reprise en 2 à 3 semaines',
    difficulty: 'Très facile',
    idealTemp: '18 – 23 °C',
    keyTip:
      'Plantez 4 à 6 rhizomes à 2–3 cm de profondeur dans un terreau léger, sans trop arroser au départ.',
  },
  dieffenbachia: {
    bestMethod: 'water',
    bestSeason: 'Avril – Août',
    whereToCut:
      'Coupez la tête d’une tige dégarnie (10–15 cm) avec des gants, en gardant au moins 2 nœuds.',
    rootingDuration: '3 à 5 semaines',
    difficulty: 'Facile',
    idealTemp: '21 – 25 °C',
    keyTip:
      'Lavez-vous bien les mains après la coupe : la sève du Dieffenbachia est irritante.',
  },
  asparagus: {
    bestMethod: 'division',
    bestSeason: 'Mars – Juin',
    whereToCut:
      'Divisez la touffe au rempotage en séparant les petits tubercules racinaires en deux mottes équilibrées.',
    rootingDuration: 'Reprise en 3 à 4 semaines',
    difficulty: 'Intermédiaire',
    idealTemp: '18 – 23 °C',
    keyTip:
      'L’Asparagus ne se bouture pas par tige : la division de touffe est la seule méthode fiable.',
  },
  sophora: {
    bestMethod: 'soil',
    bestSeason: 'Mai – Juillet',
    whereToCut:
      'Prélevez une extrémité semi-aoûtée de 8–10 cm, retirez les folioles du bas et plantez en terreau très aéré à l’étouffée.',
    rootingDuration: '5 à 8 semaines',
    difficulty: 'Intermédiaire',
    idealTemp: '20 – 24 °C',
    keyTip:
      'Maintenez une atmosphère humide sous cloche transparente aérée 10 min par jour.',
  },
  chlorophytum: {
    bestMethod: 'water',
    bestSeason: 'Mars – Octobre',
    whereToCut:
      'Détachez une petite plantule (« bébé araignée ») au bout d’un stolon lorsqu’elle a déjà des ébauches de racines.',
    rootingDuration: '1 à 2 semaines',
    difficulty: 'Très facile',
    idealTemp: '18 – 24 °C',
    keyTip:
      'C’est l’une des boutures les plus rapides : quelques jours dans un fond d’eau suffisent avant l’empotage.',
  },
  alocasia: {
    bestMethod: 'division',
    bestSeason: 'Avril – Juillet',
    whereToCut:
      'Récupérez les petits bulbilles (cormes) au rempotage et posez-les dans de la sphaigne ou perlite humide sous cloche.',
    rootingDuration: '4 à 8 semaines',
    difficulty: 'Intermédiaire',
    idealTemp: '22 – 26 °C',
    keyTip:
      'Chaleur constante (23–25 °C) et forte humidité sont indispensables pour réveiller les bulbilles.',
  },
  begonia: {
    bestMethod: 'water',
    bestSeason: 'Avril – Septembre',
    whereToCut:
      'Coupez une tige saine de 10 cm juste sous un nœud en conservant 2–3 feuilles en haut.',
    rootingDuration: '2 à 4 semaines',
    difficulty: 'Facile',
    idealTemp: '20 – 24 °C',
    keyTip:
      'Gardez les feuilles bien au sec au-dessus du bocal pour éviter toute pourriture.',
  },
  ceropegia: {
    bestMethod: 'sphagnum',
    bestSeason: 'Avril – Septembre',
    whereToCut:
      'Coupez une liane de 10–15 cm (ou posez les nœuds à plat « en papillon » sur de la sphaigne/terreau humide).',
    rootingDuration: '2 à 3 semaines',
    difficulty: 'Très facile',
    idealTemp: '20 – 25 °C',
    keyTip:
      'Chaque petit tubercule aérien le long de la tige s’enracine très vite au contact d’un substrat légèrement humide.',
  },
  strelitzia: {
    bestMethod: 'division',
    bestSeason: 'Avril – Juin',
    whereToCut:
      'Séparez un rejet latéral déjà doté de ses propres racines épaisses lors du rempotage de printemps.',
    rootingDuration: 'Reprise en 4 à 6 semaines',
    difficulty: 'Intermédiaire',
    idealTemp: '21 – 26 °C',
    keyTip:
      'Utilisez un couteau propre et laissez cicatriser la coupe quelques heures avant de rempoter.',
  },
  crassula: {
    bestMethod: 'soil',
    bestSeason: 'Avril – Septembre',
    whereToCut:
      'Coupez une tige de 6–8 cm (ou détachez une feuille entière) et laissez sécher la plaie 2 à 3 jours à l’air libre.',
    rootingDuration: '3 à 5 semaines',
    difficulty: 'Très facile',
    idealTemp: '20 – 26 °C',
    keyTip:
      'Ne pas arroser pendant la première semaine après plantation en substrat drainant.',
  },
  peperomia: {
    bestMethod: 'water',
    bestSeason: 'Avril – Septembre',
    whereToCut:
      'Prélevez une feuille avec 3–4 cm de pétiole (ou une tige) et placez le pétiole dans 2 cm d’eau ou de sphaigne.',
    rootingDuration: '3 à 5 semaines',
    difficulty: 'Facile',
    idealTemp: '20 – 24 °C',
    keyTip:
      'Ne trempez jamais le limbe de la feuille : seul le bas du pétiole doit toucher l’eau.',
  },
  generic: {
    bestMethod: 'water',
    bestSeason: 'Mars – Septembre',
    whereToCut:
      'Prélevez une tige saine de 10–12 cm juste sous un nœud, en retirant les feuilles basses.',
    rootingDuration: '2 à 5 semaines',
    difficulty: 'Facile',
    idealTemp: '20 – 25 °C',
    keyTip:
      'Lumière douce, eau tempérée changée tous les 4–5 jours et petit pot percé dès que les racines atteignent 3–5 cm.',
  },
}

export function getPropagationGuide(
  key: ArtworkKey,
): SpeciesPropagationGuide {
  return SPECIES_PROPAGATION_GUIDES[key] ?? SPECIES_PROPAGATION_GUIDES.generic
}
