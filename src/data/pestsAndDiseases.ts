import type { ArtworkKey } from '../types/models'

export type PestCategory = 'parasite' | 'maladie' | 'stress'
export type ContagionLevel = 'Élevée' | 'Modérée' | 'Aucune'

export interface PestOrDiseaseGuide {
  id: string
  name: string
  category: PestCategory
  contagion: ContagionLevel
  signs: string
  naturalProtocol: string[]
  repeatSchedule: string
  affectedSpecies: ArtworkKey[]
}

export interface SpeciesCareHighlights {
  substrateMix: string
  fertilizerWindow: string
  winterNote: string
  watchOuts: string[]
}

export const PESTS_AND_DISEASES: PestOrDiseaseGuide[] = [
  {
    id: 'cochenilles',
    name: 'Cochenilles farineuses',
    category: 'parasite',
    contagion: 'Élevée',
    signs:
      'Petits amas blancs cotonneux à l’aisselle des feuilles ou sous les nervures, miellat collant.',
    naturalProtocol: [
      'Isolez immédiatement la plante à l’écart des autres.',
      'Retirez les amas visibles au coton-tige imbibé d’alcool à 70°.',
      'Pulvérisez un mélange 1 L d’eau + 1 c. à s. de savon noir liquide + 1 c. à c. d’huile végétale (colza ou neem) sous les feuilles.',
    ],
    repeatSchedule: 'Répéter tous les 7 jours pendant 3 semaines.',
    affectedSpecies: ['ficus', 'orchidee', 'monstera', 'philodendron', 'cactus', 'aloe', 'kalanchoe'],
  },
  {
    id: 'thrips',
    name: 'Thrips',
    category: 'parasite',
    contagion: 'Élevée',
    signs:
      'Plages gris-argenté sur les feuilles, minuscules points noirs (déjections) et petits insectes allongés mobiles.',
    naturalProtocol: [
      'Isolez la plante et douchez tout le feuillage (dessus et dessous) à l’eau tiède.',
      'Pulvérisez au savon noir dilué ou huile de neem le soir (jamais en plein soleil).',
      'Posez un piège englué bleu à côté du pot pour surveiller les adultes.',
    ],
    repeatSchedule: 'Traitement tous les 5–7 jours sur 3–4 cycles.',
    affectedSpecies: ['monstera', 'philodendron', 'calathea', 'maranta', 'anthurium', 'ficus', 'pilea'],
  },
  {
    id: 'araignees-rouges',
    name: 'Araignées rouges (acariens)',
    category: 'parasite',
    contagion: 'Élevée',
    signs:
      'Fines toiles sous les feuilles ou aux jonctions de tiges, feuillage moucheté terne. Favorisées par l’air chaud et sec.',
    naturalProtocol: [
      'Douchez abondamment le dessous des feuilles (les acariens détestent l’eau et l’humidité).',
      'Essuyez chaque feuille avec un chiffon imbibé d’eau + savon noir.',
      'Éloignez du radiateur et augmentez l’humidité ambiante (plateau de billes d’argile).',
    ],
    repeatSchedule: 'Douche + savon noir tous les 5 jours pendant 2–3 semaines.',
    affectedSpecies: ['calathea', 'maranta', 'palm', 'aloe', 'ficus', 'dracaena', 'fougere'],
  },
  {
    id: 'moucherons',
    name: 'Moucherons de terreau (sciarides)',
    category: 'parasite',
    contagion: 'Modérée',
    signs:
      'Petits moucherons noirs qui volètent autour du pot et courent sur le terreau humide.',
    naturalProtocol: [
      'Laissez sécher les 3–4 premiers centimètres de terreau entre deux arrosages.',
      'Placez des pièges jaunes englués pour capturer les adultes.',
      'Surfaçage avec 1 cm de sable grossier ou pouzzolane, ou arrosage aux nématodes SF en cas d’invasion.',
    ],
    repeatSchedule: 'Contrôle sur 2–3 semaines jusqu’à disparition complète.',
    affectedSpecies: ['pilea', 'pothos', 'spathiphyllum', 'fougere', 'calathea', 'monstera'],
  },
  {
    id: 'pucerons',
    name: 'Pucerons',
    category: 'parasite',
    contagion: 'Modérée',
    signs:
      'Petits insectes verts, noirs ou jaunes regroupés sur les jeunes pousses tendres et boutons floraux.',
    naturalProtocol: [
      'Rincez les jeunes pousses sous un filet d’eau fraîche ou essuyez à la main.',
      'Pulvérisez de l’eau savonneuse (savon noir 15 ml / L) sur les zones atteintes.',
      'Vérifiez les plantes voisines et évitez l’excès d’engrais azoté.',
    ],
    repeatSchedule: 'Répéter à J+4 puis J+8 si besoin.',
    affectedSpecies: ['kalanchoe', 'anthurium', 'pilea', 'spathiphyllum'],
  },
  {
    id: 'oidium',
    name: 'Oïdium (feutrage blanc)',
    category: 'maladie',
    contagion: 'Modérée',
    signs:
      'Poudre blanche farineuse sur le dessus des feuilles (champignon favorisé par manque d’air et écarts de température).',
    naturalProtocol: [
      'Coupez les feuilles les plus touchées avec un sécateur désinfecté à l’alcool.',
      'Pulvérisez une solution de 1 L d’eau + 1 c. à c. de bicarbonate de soude + 1 c. à c. de savon noir.',
      'Aérez davantage la pièce et ne mouillez jamais le feuillage le soir.',
    ],
    repeatSchedule: '1 application par semaine pendant 2 semaines.',
    affectedSpecies: ['kalanchoe', 'pilea', 'ficus', 'generic'],
  },
  {
    id: 'pourriture-racines',
    name: 'Pourriture des racines',
    category: 'maladie',
    contagion: 'Aucune',
    signs:
      'Feuilles qui jaunissent et ramollissent malgré un terreau humide, tige noire à la base, odeur de vase.',
    naturalProtocol: [
      'Dépotez la plante et rincez doucement les racines à l’eau tiède.',
      'Coupez toutes les racines molles, brunes ou noires avec un outil désinfecté.',
      'Rempotez dans un pot percé propre avec un substrat neuf très drainant (+ perlite) et attendez 5–7 j avant un arrosage léger.',
    ],
    repeatSchedule: 'Observation hebdomadaire pendant 4 semaines.',
    affectedSpecies: ['zz', 'cactus', 'aloe', 'kalanchoe', 'orchidee', 'monstera', 'pilea', 'ficus'],
  },
  {
    id: 'brulure-solaire',
    name: 'Brûlure solaire / choc thermique',
    category: 'stress',
    contagion: 'Aucune',
    signs:
      'Taches blanches puis brunes sèches sur les feuilles les plus exposées à la vitre ou près d’un radiateur.',
    naturalProtocol: [
      'Reculez la plante de 1 à 2 m de la vitre ou filtrez avec un voilage léger.',
      'Ne coupez que les parties totalement sèches (les zones encore vertes nourrissent la plante).',
      'Évitez les courants d’air froid en hiver lors de l’aération.',
    ],
    repeatSchedule: 'Vérifier l’évolution au bout de 10 jours au nouvel emplacement.',
    affectedSpecies: ['calathea', 'maranta', 'fougere', 'spathiphyllum', 'anthurium', 'orchidee', 'pothos'],
  },
]

export const SPECIES_CARE_HIGHLIGHTS: Record<ArtworkKey, SpeciesCareHighlights> = {
  zz: {
    substrateMix: '50 % terreau plantes vertes · 30 % perlite · 20 % sable ou pouzzolane',
    fertilizerWindow: 'Avril – Août (1× / mois, demi-dose)',
    winterNote: 'Repos complet oct.–mars · espacer fortement l’arrosage.',
    watchOuts: ['Pourriture des rhizomes si excès d’eau', 'Cochenilles rares en air confiné'],
  },
  maranta: {
    substrateMix: '60 % terreau léger · 20 % fibre de coco · 20 % perlite',
    fertilizerWindow: 'Avril – Septembre (tous les 15–20 j, demi-dose)',
    winterNote: 'Pause engrais en hiver · surveiller l’air sec du chauffage.',
    watchOuts: ['Araignées rouges si air trop sec', 'Pointes brunes à l’eau calcaire'],
  },
  kalanchoe: {
    substrateMix: '60 % terreau cactées/succulentes · 40 % perlite ou sable grossier',
    fertilizerWindow: 'Avril – Août (1× / mois spécial succulentes)',
    winterNote: 'Arrosages très espacés en hiver pour favoriser la refloraison.',
    watchOuts: ['Oïdium si air stagnant', 'Pourriture de la tige si eau stagnante'],
  },
  anthurium: {
    substrateMix: '40 % terreau · 35 % écorces fines · 25 % perlite / sphaigne',
    fertilizerWindow: 'Mars – Septembre (tous les 15 j, engrais plantes fleuries)',
    winterNote: 'Réduire à 1× / mois l’hiver si croissance active.',
    watchOuts: ['Thrips sur jeunes feuilles', 'Racines étouffées en terreau trop compact'],
  },
  philodendron: {
    substrateMix: '55 % terreau · 25 % écorces de pin · 20 % perlite',
    fertilizerWindow: 'Mars – Septembre (tous les 15 j)',
    winterNote: 'Pause engrais oct.–fév. · laisser sécher davantage en surface.',
    watchOuts: ['Thrips et cochenilles', 'Feuilles jaunes en cas de terreau détrempé'],
  },
  monstera: {
    substrateMix: '50 % terreau · 30 % écorces de pin · 20 % perlite',
    fertilizerWindow: 'Mars – Septembre (tous les 15 j)',
    winterNote: 'Pause engrais en hiver · dépoussiérer les grandes feuilles.',
    watchOuts: ['Thrips (inspecter le revers des feuilles)', 'Pourriture racinaire si pot trop grand'],
  },
  pothos: {
    substrateMix: '70 % terreau plantes vertes · 30 % perlite',
    fertilizerWindow: 'Avril – Septembre (1× / mois)',
    winterNote: 'Pause engrais oct.–mars · très tolérant en hiver.',
    watchOuts: ['Moucherons si substrat constamment humide', 'Perte de panachure si trop sombre'],
  },
  ficus: {
    substrateMix: '65 % terreau · 20 % perlite · 15 % écorces fines',
    fertilizerWindow: 'Avril – Septembre (tous les 15 j)',
    winterNote: 'Ne pas déplacer l’hiver · éviter les courants d’air froid.',
    watchOuts: ['Chute de feuilles après changement de place', 'Cochenilles & araignées rouges'],
  },
  calathea: {
    substrateMix: '55 % terreau léger · 25 % fibre de coco · 20 % perlite',
    fertilizerWindow: 'Avril – Août (1× / mois, engrais doux dilué)',
    winterNote: 'Eau filtrée/pluie toute l’année · humidité > 55 %.',
    watchOuts: ['Araignées rouges (ennemi n° 1)', 'Feuilles enroulées si air sec ou soif'],
  },
  pilea: {
    substrateMix: '70 % terreau léger · 30 % perlite',
    fertilizerWindow: 'Mars – Septembre (tous les 15–20 j)',
    winterNote: 'Tourner le pot d’un quart chaque semaine vers la lumière.',
    watchOuts: ['Moucherons de terreau', 'Feuilles bombées/tombantes si excès d’eau'],
  },
  spathiphyllum: {
    substrateMix: '70 % terreau universel léger · 20 % perlite · 10 % écorces fines',
    fertilizerWindow: 'Avril – Septembre (tous les 15–20 j)',
    winterNote: 'Pause engrais en hiver · garder le terreau juste frais.',
    watchOuts: ['Moucherons si soucoupe pleine', 'Pointes brunes si air sec ou eau calcaire'],
  },
  aloe: {
    substrateMix: '50 % terreau cactées · 50 % sable grossier / pouzzolane / perlite',
    fertilizerWindow: 'Mai – Août (1× / mois max, spécial cactées)',
    winterNote: 'Quasi au sec tout l’hiver (1 petit arrosage / mois).',
    watchOuts: ['Pourriture du cœur si eau dans la rosette', 'Cochenilles à la base'],
  },
  fougere: {
    substrateMix: '60 % terreau léger · 25 % fibre de coco · 15 % perlite',
    fertilizerWindow: 'Avril – Août (1× / mois, demi-dose)',
    winterNote: 'Ne jamais laisser la motte sécher complètement · éloigner des radiateurs.',
    watchOuts: ['Fronde sèche si air < 50 %', 'Araignées rouges en atmosphère sèche'],
  },
  cactus: {
    substrateMix: '40 % terreau cactées · 60 % minéral (pouzzolane, sable grossier, perlite)',
    fertilizerWindow: 'Mai – Août (1× / mois spécial cactées)',
    winterNote: 'Repos hivernal quasi sec (oct.–mars) au frais si possible.',
    watchOuts: ['Pourriture de la base (excès d’eau)', 'Cochenilles farineuses dans les aréoles'],
  },
  orchidee: {
    substrateMix: '80 % écorces de pin calibrées · 20 % sphaigne ou billes d’argile',
    fertilizerWindow: 'Mars – Octobre (1 bassinage sur 2, engrais orchidées dilué)',
    winterNote: 'Arroser uniquement quand les racines deviennent gris argenté.',
    watchOuts: ['Eau stagnante au cœur des feuilles', 'Cochenilles sur les hampes florales'],
  },
  palm: {
    substrateMix: '65 % terreau plantes vertes · 20 % perlite · 15 % sable grossier',
    fertilizerWindow: 'Avril – Septembre (tous les 20–30 j)',
    winterNote: 'Pause engrais oct.–mars · brumiser occasionnellement si air sec.',
    watchOuts: ['Araignées rouges sous les palmes', 'Pointes brunes (air sec / calcaire)'],
  },
  dracaena: {
    substrateMix: '70 % terreau · 30 % perlite ou sable grossier',
    fertilizerWindow: 'Avril – Septembre (1× / mois)',
    winterNote: 'Réduire nettement les arrosages en hiver.',
    watchOuts: ['Sensible au fluor/calcaire (eau reposée)', 'Araignées rouges en hiver'],
  },
  sansevieria: {
    substrateMix: '50 % terreau · 50 % perlite / sable grossier ou pouzzolane',
    fertilizerWindow: 'Mai – Août (1× / 2 mois spécial succulentes)',
    winterNote: 'Arrosage très espacé (toutes les 3–5 semaines).',
    watchOuts: ['Pourriture du collet si excès d’eau', 'Ne jamais mouiller le cœur de la rosette'],
  },
  oxalis: {
    substrateMix: '70 % terreau léger · 30 % perlite',
    fertilizerWindow: 'Avril – Septembre (tous les 20–30 j, demi-dose)',
    winterNote: 'Peut entrer en dormance hivernale : laissez sécher puis arrosez au printemps.',
    watchOuts: ['Excès d’eau sur les rhizomes', 'Manque de lumière (tiges filantes)'],
  },
  dieffenbachia: {
    substrateMix: '70 % terreau plantes vertes · 30 % perlite',
    fertilizerWindow: 'Avril – Septembre (tous les 15–20 j)',
    winterNote: 'Espacer les arrosages · attention à la sève irritante lors de la taille.',
    watchOuts: ['Sève irritante (porter des gants)', 'Araignées rouges et excès d’eau'],
  },
  asparagus: {
    substrateMix: '75 % terreau riche léger · 25 % perlite',
    fertilizerWindow: 'Avril – Septembre (tous les 15–20 j)',
    winterNote: 'Garder une légère fraîcheur sans détremper ; éloigner des radiateurs.',
    watchOuts: ['Jaunissement des rameaux si air trop sec', 'Petites épines sur les tiges âgées'],
  },
  sophora: {
    substrateMix: '65 % terreau léger · 35 % perlite ou sable grossier',
    fertilizerWindow: 'Avril – Septembre (1× / mois engrais doux)',
    winterNote: 'Ne pas laisser sécher complètement la motte, même en hiver.',
    watchOuts: ['Chute rapide des folioles si motte desséchée', 'Radiateur trop proche'],
  },
  chlorophytum: {
    substrateMix: '75 % terreau plantes vertes · 25 % perlite',
    fertilizerWindow: 'Avril – Septembre (tous les 20 j)',
    winterNote: 'Arrosage plus espacé · ses racines charnues stockent l’eau.',
    watchOuts: ['Pointes brunes si eau très calcaire/fluorée', 'Pot vite rempli de racines'],
  },
  alocasia: {
    substrateMix: '50 % terreau · 25 % perlite · 25 % écorces fines',
    fertilizerWindow: 'Avril – Septembre (tous les 15 j, riche)',
    winterNote: 'Repos possible en hiver : réduire fortement l’eau sans noyer le bulbe.',
    watchOuts: ['Araignées rouges sous les feuilles', 'Pourriture du bulbe si terreau froid'],
  },
  begonia: {
    substrateMix: '65 % terreau léger · 35 % perlite',
    fertilizerWindow: 'Avril – Septembre (tous les 20 j)',
    winterNote: 'Ne jamais brumiser le feuillage (risque d’oïdium).',
    watchOuts: ['Oïdium (feutrage blanc) si feuilles mouillées', 'Pointes sèches si air très sec'],
  },
  ceropegia: {
    substrateMix: '50 % terreau cactées · 50 % perlite / pierre ponce',
    fertilizerWindow: 'Mai – Août (1× / mois dilué)',
    winterNote: 'Très sobre en hiver : attendre que les feuilles s’assouplissent légèrement.',
    watchOuts: ['Pourriture des tubercules si excès d’eau', 'Manque de lumière sur le haut du pot'],
  },
  strelitzia: {
    substrateMix: '65 % terreau riche · 20 % perlite · 15 % écorces fines',
    fertilizerWindow: 'Avril – Septembre (tous les 15 j)',
    winterNote: 'Beaucoup de lumière vive · réduire l’arrosage de moitié.',
    watchOuts: ['Cochenilles à carapace sur les nervures', 'Manque de lumière (feuilles peu dressées)'],
  },
  crassula: {
    substrateMix: '50 % terreau cactées · 50 % perlite / sable grossier',
    fertilizerWindow: 'Mai – Août (1× / mois engrais succulentes)',
    winterNote: 'Arrosage très espacé (3–4 semaines) dans une pièce lumineuse.',
    watchOuts: ['Chute de feuilles molles si excès d’eau', 'Cochenilles farineuses'],
  },
  peperomia: {
    substrateMix: '60 % terreau léger · 40 % perlite / écorces fines',
    fertilizerWindow: 'Avril – Septembre (1× / mois, demi-dose)',
    winterNote: 'Laisser sécher sur les 2/3 du pot avant d’arroser.',
    watchOuts: ['Pourriture rapide des tiges si excès d’eau', 'Taches si eau froide sur les feuilles'],
  },
  generic: {
    substrateMix: '70 % terreau plantes d’intérieur · 30 % perlite',
    fertilizerWindow: 'Avril – Septembre (tous les 15–20 j)',
    winterNote: 'Pause engrais oct.–fév. et arrosages plus espacés.',
    watchOuts: ['Excès d’eau stagnante dans le cache-pot', 'Inspecter régulièrement le revers des feuilles'],
  },
}

export function getSpeciesCareHighlights(
  key: ArtworkKey,
): SpeciesCareHighlights {
  return SPECIES_CARE_HIGHLIGHTS[key] ?? SPECIES_CARE_HIGHLIGHTS.generic
}
