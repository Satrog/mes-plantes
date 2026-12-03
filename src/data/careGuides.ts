import type { Plant } from '../types/models'

export type BotanicalArtworkKey =
  | 'zz'
  | 'maranta'
  | 'kalanchoe'
  | 'anthurium'
  | 'philodendron'
  | 'generic'

export interface CareGuide {
  artwork: BotanicalArtworkKey
  level: 'Débutant' | 'Intermédiaire'
  wateringPace: 'Faible arrosage' | 'Arrosage modéré' | 'Arrosage régulier'
  lightBadge: string
  petFriendly: boolean
  toxicityLabel: string
  family: string
  origin: string
  temperature: string
  humidity: string
  substrate: string
  story: string
  exposition: string
  arrosage: string
  arrosageTip: string
  rempotage: string
  engrais: string
}

export interface GuideAccordionItem {
  id: string
  title: string
  summary: string
  tips: string[]
}

const CARE_GUIDES: Record<Exclude<BotanicalArtworkKey, 'generic'>, CareGuide> = {
  zz: {
    artwork: 'zz',
    level: 'Débutant',
    wateringPace: 'Faible arrosage',
    lightBadge: 'Indirecte · tolère mi-ombre',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (animaux & enfants)',
    family: 'Aracées',
    origin: 'Afrique de l’Est (Tanzanie, Zanzibar)',
    temperature: '18 – 26 °C (min. 15 °C)',
    humidity: 'Air ambiant normal (redoute l’excès d’humidité)',
    substrate: 'Terreau plantes vertes bien drainant (+ perlite)',
    story:
      'Ses rhizomes souterrains stockent l’eau comme de petites réserves : c’est l’une des plantes les plus tolérantes à l’oubli, tant qu’on évite de la noyer.',
    exposition:
      'Lumière naturelle indirecte sans soleil brûlant direct. Elle supporte très bien un coin moins lumineux de l’appartement, où sa croissance sera simplement plus lente.',
    arrosage:
      'Attendre que le terreau soit sec jusqu’au fond du pot avant d’arroser (souvent toutes les 2 à 3 semaines, et encore moins souvent en hiver).',
    arrosageTip:
      'Videz toujours la soucoupe ou le cache-pot 15 minutes après l’arrosage : l’eau stagnante fait vite pourrir ses rhizomes.',
    rempotage:
      'Uniquement quand les racines déforment le pot ou sortent par les trous de drainage. Choisissez un pot de 2 à 4 cm de diamètre en plus, au printemps ou en été.',
    engrais:
      'Engrais liquide doux pour plantes vertes, 1 fois tous les 2 mois de mars à octobre (jamais en hiver).',
  },
  maranta: {
    artwork: 'maranta',
    level: 'Intermédiaire',
    wateringPace: 'Arrosage régulier',
    lightBadge: 'Lumière douce indirecte',
    petFriendly: true,
    toxicityLabel: 'Non toxique (Pet-friendly)',
    family: 'Marantacées',
    origin: 'Forêts tropicales d’Amérique centrale et du Sud',
    temperature: '18 – 24 °C (éviter les courants d’air froids < 15 °C)',
    humidity: 'Moyenne à élevée (50 – 65 %)',
    substrate: 'Terreau plantes vertes léger et drainant (un peu de perlite)',
    story:
      'Surnommée « plante à prière », elle relève ses feuilles à la tombée du jour grâce à une petite articulation à la base du pétiole, puis les redéploie au matin.',
    exposition:
      'Lumière douce et tamisée, sans soleil direct prolongé qui délaverait ses nervures vert citron. Une pièce lumineuse à 1–2 m d’une fenêtre est idéale.',
    arrosage:
      'Vérifiez le premier centimètre de terreau : arrosez dès qu’il commence à sécher en surface, sans laisser la motte se dessécher complètement. Espacez légèrement en hiver.',
    arrosageTip:
      'Privilégiez une eau filtrée, de pluie ou reposée 24 h (peu calcaire). Le bassinage 15–20 min fonctionne très bien pour réhydrater uniformément.',
    rempotage:
      'Lorsque les racines remplissent bien le pot, passez à un diamètre de 2 à 3 cm supérieur, au printemps ou en été, en évitant la période hivernale.',
    engrais:
      'Engrais doux plantes vertes dilué de moitié, 1 à 2 fois par mois de mars à octobre.',
  },
  kalanchoe: {
    artwork: 'kalanchoe',
    level: 'Débutant',
    wateringPace: 'Faible arrosage',
    lightBadge: 'Fenêtre lumineuse · soleil doux',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (chats & chiens)',
    family: 'Crassulacées',
    origin: 'Madagascar',
    temperature: '16 – 25 °C (rentrer sous 10 °C)',
    humidity: 'Air sec à normal (ne pas brumiser)',
    substrate: 'Terreau Cactus & Plantes grasses (ou terreau + sable/perlite)',
    story:
      'Plante succulente à floraison généreuse, elle stocke l’eau dans ses feuilles charnues. Retirer les fleurs fanées au fur et à mesure prolonge la floraison et garde la plante nette.',
    exposition:
      'Près d’une fenêtre très lumineuse : elle apprécie plusieurs heures de soleil doux (matin ou fin d’après-midi) pour bien fleurir sans s’étioler.',
    arrosage:
      'Attendre que le terreau soit complètement sec avant d’arroser abondamment puis bien égoutter. En hiver, espacez nettement les arrosages.',
    arrosageTip:
      'Évitez de mouiller le feuillage et les fleurs. Arrosez au pied ou par bassinage rapide, puis videz systématiquement l’eau en excès.',
    rempotage:
      'Aime être légèrement à l’étroit : tous les 2 à 3 ans suffit, après la floraison, dans un pot de 2 à 3 cm plus large avec un substrat très drainant.',
    engrais:
      'Engrais spécial plantes grasses ou plantes fleuries, 1 fois par mois de mars à octobre.',
  },
  anthurium: {
    artwork: 'anthurium',
    level: 'Intermédiaire',
    wateringPace: 'Arrosage régulier',
    lightBadge: 'Lumière vive indirecte',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (cristaux d’oxalate)',
    family: 'Aracées',
    origin: 'Forêts humides d’Amérique centrale et du Sud',
    temperature: '18 – 26 °C (min. 16 °C)',
    humidity: 'Hygrométrie appréciée autour de 60 %',
    substrate: 'Mélange aéré type aroïdes (terreau + écorces fines + perlite)',
    story:
      'Son feuillage velouté vert profond parcouru de nervures argentées adore une lumière lumineuse filtrée et une atmosphère stable sans air brûlant de radiateur.',
    exposition:
      'Lumière vive indirecte proche d’une fenêtre (Est ou Ouest idéal, ou Sud voilé). Évitez le soleil direct prolongé qui marque le velours des feuilles.',
    arrosage:
      'Vérifiez les 2 premiers cm de substrat : gardez le terreau légèrement frais sans jamais détremper les racines. En pot à réserve, surveillez le niveau avant de remplir.',
    arrosageTip:
      'Utilisez de préférence une eau peu calcaire (filtrée) pour éviter les dépôts blancs et les pointes brunes. Adaptez le remplissage de la réserve en hiver.',
    rempotage:
      'Au printemps/été lorsque les racines colonisent le pot, dans un pot de 2 à 4 cm supérieur avec un substrat très aéré.',
    engrais:
      'Engrais doux plantes vertes (demi-dose), 1 à 2 fois par mois de mars à octobre.',
  },
  philodendron: {
    artwork: 'philodendron',
    level: 'Débutant',
    wateringPace: 'Arrosage modéré',
    lightBadge: 'Lumière vive indirecte',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (animaux & enfants)',
    family: 'Aracées',
    origin: 'Forêts tropicales d’Amérique centrale et du Sud',
    temperature: '18 – 26 °C (min. 15 °C)',
    humidity: 'Normale à moyenne (45 – 60 %)',
    substrate: 'Terreau plantes vertes aéré (+ un peu de perlite)',
    story:
      'Ses feuilles en cœur panachées de vert forêt et de vert citron sont super faciles à vivre. En suspension il retombe élégamment ; sur un tuteur ses feuilles deviennent plus grandes.',
    exposition:
      'Lumière vive indirecte pour garder de belles panachures jaunes/vert clair. Il tolère la mi-ombre mais ses nouvelles feuilles deviendront alors plus uniformément vertes.',
    arrosage:
      'Arrosez quand les 2 à 3 premiers centimètres du terreau sont secs au toucher. Espacez les vérifications en hiver quand la lumière diminue.',
    arrosageTip:
      'Se bouture très facilement dans l’eau : coupez juste sous un nœud (petite bosse sur la tige) pour densifier le pot ou offrir des pousses.',
    rempotage:
      'Quand les racines sortent du pot, passez à un pot de 2 à 4 cm de diamètre en plus au printemps ou en été.',
    engrais:
      'Engrais liquide plantes vertes, 1 fois par mois de mars à octobre.',
  },
}

const GENERIC_GUIDE: CareGuide = {
  artwork: 'generic',
  level: 'Débutant',
  wateringPace: 'Arrosage modéré',
  lightBadge: 'Lumière indirecte',
  petFriendly: false,
  toxicityLabel: 'À vérifier selon l’espèce',
  family: 'Plante d’intérieur',
  origin: 'Selon l’espèce',
  temperature: '18 – 24 °C en appartement',
  humidity: 'Air ambiant normal (45 – 60 %)',
  substrate: 'Terreau adapté bien drainant',
  story:
    'Observez votre plante au fil des saisons : la vitesse de séchage du terreau dépend de la lumière, du chauffage et de la matière du pot.',
  exposition:
    'Placez la plante selon ses besoins en lumière et tournez légèrement le pot tous les 15 jours pour une croissance équilibrée.',
  arrosage:
    'Fiez-vous toujours au toucher du terreau avant d’arroser plutôt qu’au seul calendrier.',
  arrosageTip:
    'En cas de doute, mieux vaut reporter la vérification de 2 jours que d’arroser un terreau encore humide.',
  rempotage:
    'Rempotez au printemps ou en été dans un pot de 2 à 4 cm de diamètre supplémentaire quand les racines manquent de place.',
  engrais:
    'Apportez un engrais adapté pendant la période de croissance (mars à octobre) sur un terreau déjà légèrement humide.',
}

export function getArtworkKeyForPlant(
  plant: Pick<Plant, 'id' | 'name' | 'botanicalName'>,
): BotanicalArtworkKey {
  if (plant.id === 'starter-zz') return 'zz'
  if (plant.id === 'starter-maranta') return 'maranta'
  if (plant.id === 'starter-kalanchoe') return 'kalanchoe'
  if (plant.id === 'starter-anthurium') return 'anthurium'
  if (plant.id === 'starter-philodendron') return 'philodendron'

  const haystack = `${plant.name} ${plant.botanicalName}`.toLowerCase()
  if (haystack.includes('zamioculcas') || haystack.includes('plante zz') || haystack === 'zz') {
    return 'zz'
  }
  if (haystack.includes('maranta') || haystack.includes('prière')) {
    return 'maranta'
  }
  if (haystack.includes('kalancho')) {
    return 'kalanchoe'
  }
  if (haystack.includes('anthurium')) {
    return 'anthurium'
  }
  if (haystack.includes('philodendron')) {
    return 'philodendron'
  }
  return 'generic'
}

export function getCareGuideForPlant(
  plant: Pick<Plant, 'id' | 'name' | 'botanicalName'>,
): CareGuide {
  const key = getArtworkKeyForPlant(plant)
  if (key === 'generic') return GENERIC_GUIDE
  return CARE_GUIDES[key]
}

export const DAILY_CARE_ACCORDIONS: GuideAccordionItem[] = [
  {
    id: 'finger-test',
    title: 'Tester le terreau au doigt',
    summary:
      'Le calendrier rappelle quand vérifier, jamais quand arroser automatiquement.',
    tips: [
      'Enfoncez un doigt de 2 à 3 cm dans le substrat (ou utilisez un bâtonnet en bois pour les pots profonds).',
      'Si de la terre fraîche colle au doigt, cliquez « Terreau encore humide » et reportez de 2 à 3 jours.',
      'Pesez aussi le pot à la main : un pot sec est nettement plus léger qu’après arrosage.',
    ],
  },
  {
    id: 'bottom-watering',
    title: 'Le bassinage (arrosage par le bas)',
    summary:
      'Idéal pour les plantes sensibles à l’eau sur le feuillage ou les mottes très sèches.',
    tips: [
      'Placez le pot de culture percé dans une bassine ou un évier avec 3 à 4 cm d’eau à température ambiante.',
      'Laissez boire par capillarité pendant 15 à 25 minutes jusqu’à ce que la surface soit légèrement humide.',
      'Laissez toujours bien égoutter avant de remettre dans le cache-pot.',
    ],
  },
  {
    id: 'light-apartment',
    title: 'Lumière et placement en appartement',
    summary:
      'À 2 mètres d’une fenêtre, la luminosité est déjà 3 à 4 fois plus faible qu’au bord de la vitre.',
    tips: [
      'Fenêtre Sud : très lumineux, protégez les feuillages fragiles avec un voilage léger aux heures chaudes.',
      'Fenêtre Est / Ouest : idéal pour la majorité des plantes tropicales (soleil doux quelques heures).',
      'Pièce moins lumineuse ou Nord : réservez-la aux plantes tolérantes comme la Plante ZZ.',
    ],
  },
  {
    id: 'repotting-rules',
    title: 'Réussir un rempotage sans stress',
    summary:
      'Un pot trop grand retient trop d’eau autour des racines et ralentit le séchage.',
    tips: [
      'Augmentez le diamètre du pot de culture de 2 à 4 cm maximum à chaque rempotage.',
      'Privilégiez le printemps ou l’été (évitez l’hiver sauf urgence racines pourries).',
      'Utilisez toujours un pot percé dans un cache-pot ou sur une soucoupe.',
    ],
  },
  {
    id: 'pets-safety',
    title: 'Plantes et animaux de compagnie',
    summary:
      'Parmi vos 5 fiches de départ, seule la Maranta est non toxique en cas de mâchouillage.',
    tips: [
      'Plante ZZ, Anthurium, Philodendron et Kalanchoé sont irritants ou toxiques par ingestion.',
      'Placez les plantes non pet-friendly en hauteur ou sur une étagère inaccessible si un chat/chien vit chez vous.',
    ],
  },
]

export const SOS_ACCORDIONS: GuideAccordionItem[] = [
  {
    id: 'yellow-leaves',
    title: 'Feuilles jaunes',
    summary:
      'Cause n° 1 : excès d’eau ou terreau qui reste humide trop longtemps.',
    tips: [
      'Vérifiez que l’eau ne stagne pas au fond du cache-pot et laissez bien sécher avant le prochain arrosage.',
      'Si c’est uniquement 1 ou 2 vieilles feuilles à la base qui jaunissent lentement, c’est souvent le renouvellement naturel (sénescence).',
      'En hiver, réduisez la fréquence des arrosages quand les journées raccourcissent.',
    ],
  },
  {
    id: 'brown-tips',
    title: 'Pointes sèches ou brunes',
    summary:
      'Air trop sec (radiateur), eau trop calcaire ou oubli d’arrosage ponctuel.',
    tips: [
      'Éloignez la plante des radiateurs et regroupez vos plantes tropicales (Maranta, Anthurium) pour créer un microclimat humide.',
      'Passez à une eau filtrée ou reposée 24 h si votre eau du robinet est très calcaire.',
    ],
  },
  {
    id: 'drooping-curling',
    title: 'Feuilles molles ou qui s’enroulent',
    summary:
      'Réflexe de protection contre la soif, un coup de chaud ou un air trop sec.',
    tips: [
      'Touchez le terreau : s’il est sec, faites un bon arrosage ou un bassinage de 20 minutes.',
      'Si le terreau est déjà très humide, attention : des racines asphyxiées ne boivent plus. Laissez aérer et inspectez les racines.',
    ],
  },
  {
    id: 'fungus-gnats',
    title: 'Petits moucherons dans le terreau',
    summary:
      'Les sciarides pondent dans les premiers centimètres de terreau constamment humide.',
    tips: [
      'Laissez sécher la surface du terreau plus franchement entre deux arrosages.',
      'Passez temporairement à l’arrosage par bassinage pour garder la surface sèche.',
      'Retirez les feuilles mortes posées sur le substrat.',
    ],
  },
  {
    id: 'white-mold',
    title: 'Moisissure blanche sur la terre',
    summary:
      'Champignon de surface généralement bénin, signe d’air stagnant et d’humidité prolongée.',
    tips: [
      'Grattez et retirez délicatement le premier centimètre de terreau touché.',
      'Aérez la pièce, espacez les arrosages et donnez un peu plus de lumière indirecte.',
    ],
  },
  {
    id: 'leaf-spots',
    title: 'Taches sur les feuilles',
    summary:
      'Brûlure de soleil direct, gouttes d’eau restées sur les feuilles ou parasites.',
    tips: [
      'Inspectez toujours le revers des feuilles (cochenilles farineuses, araignées rouges, thrips).',
      'Tache sèche beige/blanche côté fenêtre : éloignez légèrement du soleil direct.',
      'Nettoyez les feuilles poussiéreuses avec un chiffon doux humide (sauf feuillage duveteux).',
    ],
  },
]
