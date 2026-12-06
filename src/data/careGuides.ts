import { ARTWORK_KEYS, isArtworkKey, type ArtworkKey, type Plant } from '../types/models'

export type BotanicalArtworkKey = ArtworkKey
export type { ArtworkKey }

export interface SpeciesPreset {
  key: ArtworkKey
  label: string
  botanicalHint: string
}

export const SPECIES_PRESETS: SpeciesPreset[] = [
  { key: 'zz', label: 'Plante ZZ', botanicalHint: 'Zamioculcas zamiifolia' },
  { key: 'maranta', label: 'Maranta', botanicalHint: 'Maranta leuconeura' },
  { key: 'kalanchoe', label: 'Kalanchoé', botanicalHint: 'Kalanchoe blossfeldiana' },
  { key: 'anthurium', label: 'Anthurium', botanicalHint: 'Anthurium crystallinum / andreanum' },
  { key: 'philodendron', label: 'Philodendron', botanicalHint: 'Philodendron hederaceum' },
  { key: 'monstera', label: 'Monstera', botanicalHint: 'Monstera deliciosa / adansonii' },
  { key: 'pothos', label: 'Pothos', botanicalHint: 'Epipremnum aureum' },
  { key: 'ficus', label: 'Ficus', botanicalHint: 'Ficus elastica, lyrata, benjamina' },
  { key: 'calathea', label: 'Calathea', botanicalHint: 'Calathea / Goeppertia' },
  { key: 'pilea', label: 'Pilea', botanicalHint: 'Pilea peperomioides' },
  { key: 'spathiphyllum', label: 'Fleur de lune', botanicalHint: 'Spathiphyllum' },
  { key: 'aloe', label: 'Aloès', botanicalHint: 'Aloe vera' },
  { key: 'fougere', label: 'Fougère', botanicalHint: 'Nephrolepis, Asplenium' },
  { key: 'cactus', label: 'Cactus', botanicalHint: 'Cactées & oponces' },
  { key: 'orchidee', label: 'Orchidée', botanicalHint: 'Phalaenopsis' },
  { key: 'palm', label: 'Palmier', botanicalHint: 'Areca, Kentia, Chamaedorea' },
  { key: 'dracaena', label: 'Dracaena', botanicalHint: 'Dracaena marginata / fragrans' },
  { key: 'generic', label: 'Autre plante', botanicalHint: 'Illustration herbier générique' },
]

export type GaugeLevel = 1 | 2 | 3
export type SafetyBadge = 'safe' | 'toxic' | 'spines'

export interface QuickRhythm {
  daily: string
  weekly: string
  seasonal: string
}

export interface CareGuide {
  artwork: ArtworkKey
  level: 'Débutant' | 'Intermédiaire'
  wateringPace: 'Faible arrosage' | 'Arrosage modéré' | 'Arrosage régulier'
  waterLevel: GaugeLevel
  lightLevel: GaugeLevel
  humidityLevel: GaugeLevel
  safetyBadge: SafetyBadge
  soilDryCue: string
  quickRhythm: QuickRhythm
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

export const CARE_GUIDES: Record<Exclude<ArtworkKey, 'generic'>, CareGuide> = {
  zz: {
    artwork: 'zz',
    level: 'Débutant',
    wateringPace: 'Faible arrosage',
    waterLevel: 1,
    lightLevel: 1,
    humidityLevel: 1,
    safetyBadge: 'toxic',
    soilDryCue: 'Sec jusqu’au fond',
    quickRhythm: {
      daily: 'Toucher le fond sec avant tout arrosage',
      weekly: 'Dépoussiérer les tiges, vider la soucoupe',
      seasonal: 'Engrais doux 1×/2 mois (mars–oct.)',
    },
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
    waterLevel: 3,
    lightLevel: 2,
    humidityLevel: 3,
    safetyBadge: 'safe',
    soilDryCue: 'Surface sèche (1 cm)',
    quickRhythm: {
      daily: 'Garder le terreau frais, eau filtrée',
      weekly: 'Observer les pointes, regrouper les pots',
      seasonal: 'Engrais demi-dose 1–2×/mois (mars–oct.)',
    },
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
    waterLevel: 1,
    lightLevel: 3,
    humidityLevel: 1,
    safetyBadge: 'toxic',
    soilDryCue: 'Sec complet',
    quickRhythm: {
      daily: 'Laisser sécher à fond, eau au pied',
      weekly: 'Retirer les fleurs fanées, plein jour',
      seasonal: 'Engrais grasses 1×/mois, repos en hiver',
    },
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
    waterLevel: 3,
    lightLevel: 2,
    humidityLevel: 3,
    safetyBadge: 'toxic',
    soilDryCue: 'Sec sur 2 cm',
    quickRhythm: {
      daily: 'Contrôler 2 cm ou niveau de réserve',
      weekly: 'Vérifier l’air humide, eau peu calcaire',
      seasonal: 'Engrais demi-dose mars–oct., terreau aéré',
    },
    lightBadge: 'Lumière vive indirecte',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (cristaux d’oxalate)',
    family: 'Aracées',
    origin: 'Forêts humides d’Amérique centrale et du Sud',
    temperature: '18 – 26 °C (min. 16 °C)',
    humidity: 'Hygrométrie appréciée autour de 60 %',
    substrate: 'Mélange aéré type aroïdes (terreau + écorces fines + perlite)',
    story:
      'Son feuillage velouté vert profond parcouru de nervures argentées adore une lumière vive et filtrée et une atmosphère stable sans air brûlant de radiateur.',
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
    waterLevel: 2,
    lightLevel: 2,
    humidityLevel: 2,
    safetyBadge: 'toxic',
    soilDryCue: 'Sec sur 2–3 cm',
    quickRhythm: {
      daily: 'Tester sur 2–3 cm avant d’arroser',
      weekly: 'Tourner le pot 1/4, vérifier les tiges',
      seasonal: 'Engrais 1×/mois mars–oct., boutures au printemps',
    },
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
  monstera: {
    artwork: 'monstera',
    level: 'Débutant',
    wateringPace: 'Arrosage modéré',
    waterLevel: 2,
    lightLevel: 2,
    humidityLevel: 2,
    safetyBadge: 'toxic',
    soilDryCue: 'Sec sur 3–4 cm',
    quickRhythm: {
      daily: 'Attendre 3–4 cm secs puis bien égoutter',
      weekly: 'Dépoussiérer les feuilles, guider les racines',
      seasonal: 'Engrais toutes les 3–4 sem. (avr.–sept.)',
    },
    lightBadge: 'Lumière vive indirecte',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (cristaux d’oxalate)',
    family: 'Aracées',
    origin: 'Forêts tropicales du Mexique et d’Amérique centrale',
    temperature: '18 – 27 °C (min. 14 °C)',
    humidity: 'Moyenne (45 – 65 %)',
    substrate: 'Mélange aéré aroïdes (terreau + perlite + écorces de pin)',
    story:
      'Ses grandes feuilles découpées (fenestrations) lui permettent dans la nature de laisser passer le vent et la lumière vers les feuilles du bas. Un tuteur en mousse l’aide à grimper.',
    exposition:
      'Lumière vive indirecte indispensable pour obtenir de belles découpes sur les nouvelles feuilles. Évitez le soleil brûlant d’été derrière une vitre.',
    arrosage:
      'Laissez sécher les 3 à 4 premiers centimètres du terreau avant d’arroser généreusement, puis videz bien la soucoupe.',
    arrosageTip:
      'Dépoussiérez ses grandes feuilles avec un chiffon humide tous les mois pour optimiser sa photosynthèse ; ne coupez jamais ses racines aériennes, guidez-les vers le pot.',
    rempotage:
      'Tous les 1 à 2 ans au printemps dans un pot percé de 3 à 4 cm plus grand avec un tuteur bien ancré.',
    engrais:
      'Engrais liquide plantes vertes équilibré, 1 fois toutes les 3 à 4 semaines d’avril à septembre.',
  },
  pothos: {
    artwork: 'pothos',
    level: 'Débutant',
    wateringPace: 'Arrosage modéré',
    waterLevel: 2,
    lightLevel: 2,
    humidityLevel: 2,
    safetyBadge: 'toxic',
    soilDryCue: 'Moitié haute sèche',
    quickRhythm: {
      daily: 'Arroser quand la moitié haute est sèche',
      weekly: 'Guetter les feuilles qui s’abaissent',
      seasonal: 'Engrais 1×/mois mars–oct., taille au printemps',
    },
    lightBadge: 'Indirecte · très adaptable',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (chats & chiens)',
    family: 'Aracées',
    origin: 'Îles Salomon (Polynésie)',
    temperature: '17 – 27 °C (min. 13 °C)',
    humidity: 'Air ambiant normal (40 – 60 %)',
    substrate: 'Terreau plantes vertes drainant (+ un peu de perlite)',
    story:
      'Liane vigoureuse à feuillage marbré d’or ou de crème, le pothos indique lui-même sa soif en abaissant légèrement ses feuilles juste avant de souffrir.',
    exposition:
      'Lumière moyenne à vive indirecte pour conserver ses marbrures dorées. Il tolère les pièces plus ombragées, où son feuillage deviendra plus vert uni.',
    arrosage:
      'Attendez que la moitié supérieure du terreau sèche entre deux arrosages. Il préfère un léger oubli à un substrat constamment détrempé.',
    arrosageTip:
      'Taillez les tiges trop dégarnies au printemps : vous pouvez bouturer chaque tronçon comportant un nœud dans un verre d’eau pour replanter au pied.',
    rempotage:
      'Tous les 2 ans au printemps dans un pot de 2 à 3 cm plus large, ou simple surfaçage en changeant les premiers centimètres de terreau.',
    engrais:
      'Engrais plantes vertes dilué, 1 fois par mois de mars à octobre.',
  },
  ficus: {
    artwork: 'ficus',
    level: 'Intermédiaire',
    wateringPace: 'Arrosage modéré',
    waterLevel: 2,
    lightLevel: 3,
    humidityLevel: 2,
    safetyBadge: 'toxic',
    soilDryCue: 'Sec sur 3 cm',
    quickRhythm: {
      daily: 'Laisser sécher sur 3 cm, sans excès d’eau',
      weekly: 'Tourner le pot, éviter courants d’air',
      seasonal: 'Engrais toutes les 3 sem. avr.–sept.',
    },
    lightBadge: 'Lumière vive sans courants d’air',
    petFriendly: false,
    toxicityLabel: 'Sève irritante & toxique par ingestion',
    family: 'Moracées',
    origin: 'Asie tropicale et Afrique de l’Ouest selon les espèces',
    temperature: '18 – 25 °C (redoute les écarts brusques)',
    humidity: 'Normale à moyenne (45 – 60 %)',
    substrate: 'Terreau plantes vertes structuré et drainant (+ perlite)',
    story:
      'Qu’il soit caoutchouc (Ficus elastica) aux feuilles vernissées ou figuier lyre, le ficus aime la stabilité : une fois sa place lumineuse trouvée, évitez de le déplacer souvent.',
    exposition:
      'Très bonne luminosité indirecte, près d’une fenêtre Est, Ouest ou Sud légèrement voilée. Tournez le pot d’un quart de tour toutes les 2 semaines pour garder un port droit.',
    arrosage:
      'Laissez sécher les 3 premiers centimètres de substrat entre deux arrosages. En hiver, réduisez nettement les apports d’eau.',
    arrosageTip:
      'Une perte soudaine de feuilles vient souvent d’un courant d’air froid, d’un changement brutal de place ou d’un excès d’eau stagnante.',
    rempotage:
      'Tous les 2 à 3 ans au printemps ; pour les grands sujets, un simple surfaçage annuel du terreau supérieur suffit souvent.',
    engrais:
      'Engrais plantes vertes riche en azote, 1 fois toutes les 3 semaines d’avril à septembre.',
  },
  calathea: {
    artwork: 'calathea',
    level: 'Intermédiaire',
    wateringPace: 'Arrosage régulier',
    waterLevel: 3,
    lightLevel: 1,
    humidityLevel: 3,
    safetyBadge: 'safe',
    soilDryCue: 'Motte fraîche',
    quickRhythm: {
      daily: 'Terreau frais comme une éponge essorée',
      weekly: 'Eau filtrée, surveiller revers des feuilles',
      seasonal: 'Engrais doux demi-dose 1×/mois (print.–été)',
    },
    lightBadge: 'Lumière tamisée · sans soleil direct',
    petFriendly: true,
    toxicityLabel: 'Non toxique (Pet-friendly)',
    family: 'Marantacées',
    origin: 'Sous-bois tropicaux d’Amérique du Sud',
    temperature: '19 – 25 °C (min. 16 °C)',
    humidity: 'Élevée souhaitée (55 – 70 %)',
    substrate: 'Terreau léger, souple et aéré (fibre de coco + perlite)',
    story:
      'Ses feuilles graphiques souvent doublées de pourpre au revers se redressent chaque soir en bruissant doucement : une vraie plante vivante sans danger pour les chats.',
    exposition:
      'Lumière douce et filtrée, à l’abri des rayons directs du soleil qui brûlent et décolorent les motifs du feuillage.',
    arrosage:
      'Maintenez le terreau fraîchement humide comme une éponge essorée, sans jamais laisser d’eau croupir au fond du pot.',
    arrosageTip:
      'Sensible au chlore et au calcaire : utilisez de l’eau filtrée, de source faiblement minéralisée ou de pluie pour limiter les pointes sèches.',
    rempotage:
      'Au printemps tous les 18 à 24 mois dans un pot à peine plus large (2 cm), car elle n’aime pas être noyée dans un trop grand volume de terre.',
    engrais:
      'Engrais organique doux demi-dose, 1 fois par mois de printemps à fin d’été.',
  },
  pilea: {
    artwork: 'pilea',
    level: 'Débutant',
    wateringPace: 'Arrosage modéré',
    waterLevel: 2,
    lightLevel: 3,
    humidityLevel: 1,
    safetyBadge: 'safe',
    soilDryCue: 'Sec sur 2–3 cm',
    quickRhythm: {
      daily: 'Arroser dès 2–3 cm secs ou feuilles souples',
      weekly: 'Tourner d’un quart de tour vers la lumière',
      seasonal: 'Engrais 1×/mois mars–sept., séparer rejets',
    },
    lightBadge: 'Lumière vive sans soleil brûlant',
    petFriendly: true,
    toxicityLabel: 'Non toxique (Pet-friendly)',
    family: 'Urticacées',
    origin: 'Province du Yunnan (Sud-Ouest de la Chine)',
    temperature: '16 – 24 °C (tolère une fraîcheur hivernale)',
    humidity: 'Air ambiant normal (40 – 55 %)',
    substrate: 'Terreau léger et très drainant (+ 20 % perlite)',
    story:
      'Surnommée « plante à monnaie chinoise » ou « plante du missionnaire », elle produit généreusement de petits rejets au pied faciles à partager avec ses proches.',
    exposition:
      'Lumière vive indirecte ; tournez le pot chaque semaine car ses pétioles s’orientent très vite vers la fenêtre.',
    arrosage:
      'Attendez que les 2 à 3 premiers centimètres du terreau sèchent. Ses feuilles souples s’affaissent légèrement quand elle a soif.',
    arrosageTip:
      'Ne vous inquiétez pas si les plus vieilles feuilles du bas jaunissent et tombent : le Pilea forme naturellement un petit tronc avec l’âge.',
    rempotage:
      'Chaque printemps dans un pot légèrement plus grand ; profitez-en pour séparer les rejets dotés de racines si vous souhaitez la multiplier.',
    engrais:
      'Engrais doux plantes vertes, 1 fois par mois de mars à septembre.',
  },
  spathiphyllum: {
    artwork: 'spathiphyllum',
    level: 'Débutant',
    wateringPace: 'Arrosage régulier',
    waterLevel: 3,
    lightLevel: 1,
    humidityLevel: 3,
    safetyBadge: 'toxic',
    soilDryCue: 'Sec sur 1–2 cm',
    quickRhythm: {
      daily: 'Arroser dès 1–2 cm secs, vider soucoupe',
      weekly: 'Couper fleurs fanées, essuyer feuilles',
      seasonal: 'Engrais 1×/3 sem. avr.–sept., division printemps',
    },
    lightBadge: 'Lumière indirecte · tolère mi-ombre',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (cristaux d’oxalate)',
    family: 'Aracées',
    origin: 'Forêts tropicales d’Amérique centrale et du Sud',
    temperature: '18 – 25 °C (min. 15 °C)',
    humidity: 'Moyenne à élevée (50 – 65 %)',
    substrate: 'Terreau plantes vertes riche mais drainant',
    story:
      'Surnommée « fleur de lune », ses spathes blanches élégantes éclairent même les pièces modérément lumineuses. Elle abaisse visiblement ses feuilles dès qu’elle manque d’eau.',
    exposition:
      'Lumière indirecte douce ou mi-ombre claire ; un emplacement trop sombre réduit toutefois la floraison blanche.',
    arrosage:
      'Gardez la motte légèrement fraîche au toucher : arrosez dès que la surface sèche sur 1 à 2 cm, et videz toujours l’excédent de soucoupe.',
    arrosageTip:
      'Coupez les tiges florales à la base dès que les spathes deviennent vertes ou brunes pour stimuler de nouvelles floraisons.',
    rempotage:
      'Tous les 1 à 2 ans au printemps dans un pot de 2 à 3 cm plus large ; la motte peut être divisée si elle devient très dense.',
    engrais:
      'Engrais plantes fleuries ou plantes vertes dilué, 1 fois toutes les 3 semaines d’avril à septembre.',
  },
  aloe: {
    artwork: 'aloe',
    level: 'Débutant',
    wateringPace: 'Faible arrosage',
    waterLevel: 1,
    lightLevel: 3,
    humidityLevel: 1,
    safetyBadge: 'toxic',
    soilDryCue: 'Sec en profondeur',
    quickRhythm: {
      daily: 'Attendre séchage total, pot terre cuite',
      weekly: 'Vérifier soleil doux et collet bien sec',
      seasonal: 'Engrais cactées 1–2× été, presque sec hiver',
    },
    lightBadge: 'Plein jour · soleil doux apprécié',
    petFriendly: false,
    toxicityLabel: 'Légèrement toxique par ingestion (animaux)',
    family: 'Asphodélacées',
    origin: 'Péninsule arabique & zones arides',
    temperature: '15 – 28 °C (protéger du gel)',
    humidity: 'Air sec (ne jamais brumiser)',
    substrate: 'Terreau spécial cactus très drainant (+ sable/pouzzolane)',
    story:
      'Ses feuilles charnues et dentelées renferment un gel gorgé d’eau qui lui permet de traverser de longues périodes sèches sans broncher.',
    exposition:
      'Place très lumineuse près d’une fenêtre, avec quelques heures de soleil doux. Un manque de lumière fait s’allonger et s’affaisser les feuilles.',
    arrosage:
      'Arrosez copieusement uniquement quand tout le substrat est sec en profondeur (toutes les 2 à 4 semaines), puis laissez sécher complètement en hiver.',
    arrosageTip:
      'Un pot en terre cuite non vernissée aide beaucoup à évacuer l’humidité en excès et évite la pourriture du collet.',
    rempotage:
      'Tous les 2 à 3 ans au printemps dans un pot peu profond et percé, avec une couche de graviers ou billes drainantes au fond.',
    engrais:
      'Engrais cactées dilué, 1 à 2 fois seulement entre mai et août.',
  },
  fougere: {
    artwork: 'fougere',
    level: 'Intermédiaire',
    wateringPace: 'Arrosage régulier',
    waterLevel: 3,
    lightLevel: 1,
    humidityLevel: 3,
    safetyBadge: 'safe',
    soilDryCue: 'Toujours frais',
    quickRhythm: {
      daily: 'Ne jamais laisser sécher le cœur',
      weekly: 'Vérifier billes humides, couper frondes sèches',
      seasonal: 'Engrais quart de dose 1×/mois (avr.–sept.)',
    },
    lightBadge: 'Lumière douce · sans soleil direct',
    petFriendly: true,
    toxicityLabel: 'Non toxique (Pet-friendly)',
    family: 'Néphrolépidacées / Polypodiacées',
    origin: 'Sous-bois humides tropicaux et tempérés',
    temperature: '16 – 23 °C (éviter l’air chaud des radiateurs)',
    humidity: 'Élevée appréciée (55 – 75 %)',
    substrate: 'Terreau léger humifère et souple (avec fibre de coco)',
    story:
      'Ses frondes plumeuses se déploient en petites crosses vert tendre depuis le cœur : elle adore les salles de bain lumineuses et une fraîcheur régulière.',
    exposition:
      'Lumière douce et diffuse, idéalement fenêtre Nord ou Est, loin du soleil direct qui grille ses fines frondes.',
    arrosage:
      'Ne laissez jamais la motte sécher à cœur : gardez le terreau constamment frais (mais non détrempé) grâce à des arrosages réguliers ou un bassinage doux.',
    arrosageTip:
      'Posez le pot sur un lit de billes d’argile humides (sans que le fond du pot trempe dans l’eau) pour maintenir une bonne hygrométrie locale.',
    rempotage:
      'Au printemps lorsque les racines saturent le pot, dans un contenant de 2 à 3 cm plus large sans trop enterrer le cœur de la rosette.',
    engrais:
      'Engrais doux dilué à quart ou demi-dose, 1 fois par mois d’avril à septembre.',
  },
  cactus: {
    artwork: 'cactus',
    level: 'Débutant',
    wateringPace: 'Faible arrosage',
    waterLevel: 1,
    lightLevel: 3,
    humidityLevel: 1,
    safetyBadge: 'spines',
    soilDryCue: 'Sec complet',
    quickRhythm: {
      daily: 'Arroser seulement sec à cœur (print.–été)',
      weekly: 'Plein soleil, vérifier absence de taches molles',
      seasonal: 'Repos quasi sec nov.–fév., engrais mai–août',
    },
    lightBadge: 'Très lumineux · soleil direct bienvenu',
    petFriendly: false,
    toxicityLabel: 'Épines blessantes · sève parfois irritante',
    family: 'Cactacées',
    origin: 'Déserts et plateaux des Amériques',
    temperature: '18 – 30 °C l’été · 8 – 14 °C l’hiver',
    humidity: 'Air sec (éviter toute humidité stagnante)',
    substrate: 'Substrat minéral cactus (terreau + sable grossier/pierre ponce)',
    story:
      'Véritable champion de sobriété, le cactus stocke l’eau dans sa tige côtelée et entre en repos complet pendant les mois froids et peu lumineux.',
    exposition:
      'Maximum de lumière possible : rebord de fenêtre Sud ou Ouest avec soleil direct (acclimatez progressivement au printemps pour éviter les coups de soleil).',
    arrosage:
      'De printemps à fin d’été, attendez le séchage complet du pot avant d’arroser abondamment. En automne-hiver, suspendez presque totalement les arrosages.',
    arrosageTip:
      'La grande majorité des pertes de cactus vient d’un arrosage hivernal sur un terreau froid et trop organique.',
    rempotage:
      'Tous les 2 à 4 ans au printemps, avec des gants épais ou une bande de papier journal pliée pour manipuler la plante sans abîmer ses épines.',
    engrais:
      'Engrais spécial cactées pauvre en azote, 1 fois par mois de mai à août.',
  },
  orchidee: {
    artwork: 'orchidee',
    level: 'Intermédiaire',
    wateringPace: 'Arrosage modéré',
    waterLevel: 2,
    lightLevel: 2,
    humidityLevel: 2,
    safetyBadge: 'safe',
    soilDryCue: 'Racines gris-argenté',
    quickRhythm: {
      daily: 'Bain 10 min quand les racines sont grises',
      weekly: 'Cœur bien sec, lumière vive sans brûlure',
      seasonal: 'Engrais orchidée 1 bain/3 en croissance',
    },
    lightBadge: 'Lumière vive filtrée · pot transparent utile',
    petFriendly: true,
    toxicityLabel: 'Non toxique (Phalaenopsis pet-friendly)',
    family: 'Orchidacées',
    origin: 'Forêts tropicales d’Asie du Sud-Est (épiphyte)',
    temperature: '18 – 26 °C (écart jour/nuit favorisant la floraison)',
    humidity: 'Moyenne (50 – 65 %)',
    substrate: 'Écorces de pin spéciales orchidées (jamais de terreau classique)',
    story:
      'Dans la nature, l’orchidée Phalaenopsis pousse accrochée aux branches d’arbres : ses racines charnues ont besoin d’air autant que d’eau et captent même la lumière.',
    exposition:
      'Lumière vive sans soleil direct brûlant. Un cache-pot légèrement plus large laisse passer un peu de lumière et d’air autour du pot transparent.',
    arrosage:
      'Observez les racines à travers le pot : vertes, elles sont hydratées ; gris-argenté, trempez le pot 10 minutes dans une eau douce puis laissez parfaitement égoutter.',
    arrosageTip:
      'Ne laissez jamais d’eau stagner au cœur des feuilles (aisselle centrale) pour éviter toute pourriture du bourgeon.',
    rempotage:
      'Tous les 2 à 3 ans hors floraison (ou quand les écorces se décomposent), en coupant uniquement les racines molles ou sèches.',
    engrais:
      'Engrais spécial orchidées très dilué, 1 trempage sur 3 pendant la croissance des feuilles ou des hampes.',
  },
  palm: {
    artwork: 'palm',
    level: 'Intermédiaire',
    wateringPace: 'Arrosage modéré',
    waterLevel: 2,
    lightLevel: 2,
    humidityLevel: 2,
    safetyBadge: 'safe',
    soilDryCue: 'Sec sur 2–3 cm',
    quickRhythm: {
      daily: 'Arroser dès 2–3 cm secs, égoutter bien',
      weekly: 'Inspecter le revers contre araignées rouges',
      seasonal: 'Engrais palmiers 1×/mois avr.–sept.',
    },
    lightBadge: 'Lumière vive indirecte',
    petFriendly: true,
    toxicityLabel: 'Non toxique (Areca, Kentia, Chamaedorea)',
    family: 'Arécacées',
    origin: 'Madagascar, île Lord Howe & Amérique centrale',
    temperature: '18 – 25 °C (min. 14 °C)',
    humidity: 'Moyenne (45 – 60 %)',
    substrate: 'Terreau plantes vertes drainant (+ perlite ou sable)',
    story:
      'Areca, Kentia ou palmier nain Chamaedorea apportent une silhouette aérienne au salon et restent sûrs pour les animaux curieux qui viendraient mordiller leurs palmes.',
    exposition:
      'Lumière vive indirecte ; le Kentia tolère toutefois une pièce un peu moins lumineuse mieux que l’Areca.',
    arrosage:
      'Arrosez quand les 2 à 3 premiers centimètres de terreau sont secs. En hiver, espacez les arrosages pour éviter l’asphyxie des racines.',
    arrosageTip:
      'Si les pointes des palmes brunissent, c’est souvent un signe d’air trop sec ou d’eau très calcaire : coupez juste l’extrémité sèche en biais sans entamer le vert.',
    rempotage:
      'Tous les 2 à 3 ans au printemps dans un pot légèrement plus profond, sans briser la motte car les palmiers ont des racines sensibles.',
    engrais:
      'Engrais liquide plantes vertes ou spécial palmiers, 1 fois par mois d’avril à septembre.',
  },
  dracaena: {
    artwork: 'dracaena',
    level: 'Débutant',
    wateringPace: 'Faible arrosage',
    waterLevel: 1,
    lightLevel: 2,
    humidityLevel: 1,
    safetyBadge: 'toxic',
    soilDryCue: 'Moitié haute sèche',
    quickRhythm: {
      daily: 'Laisser sécher la moitié haute, eau reposée',
      weekly: 'Dépoussiérer les feuilles, tourner le pot',
      seasonal: 'Engrais doux 1×/mois mars–sept.',
    },
    lightBadge: 'Indirecte · assez tolérant',
    petFriendly: false,
    toxicityLabel: 'Toxique par ingestion (chats & chiens)',
    family: 'Asparagacées',
    origin: 'Madagascar & Afrique tropicale',
    temperature: '18 – 26 °C (min. 14 °C)',
    humidity: 'Air ambiant normal (40 – 55 %)',
    substrate: 'Terreau plantes vertes drainant (+ perlite)',
    story:
      'Reconnaissable à son tronc fin annelé et son panache de feuilles effilées bordées de rouge, le dragonnier supporte très bien l’air sec des appartements.',
    exposition:
      'Lumière vive indirecte pour conserver de belles couleurs contrastées, tout en s’adaptant à une pièce modérément éclairée.',
    arrosage:
      'Laissez sécher la moitié supérieure du terreau avant d’arroser modérément. Il craint beaucoup plus l’excès d’eau que le manque.',
    arrosageTip:
      'Sensible au fluor et au chlore de l’eau du robinet : laissez reposer l’eau 24 h ou utilisez de l’eau filtrée pour limiter le brunissement des pointes.',
    rempotage:
      'Tous les 2 à 3 ans au printemps dans un pot stable et lourd afin d’équilibrer la hauteur du tronc.',
    engrais:
      'Engrais doux plantes vertes, 1 fois par mois de mars à septembre.',
  },
}

const GENERIC_GUIDE: CareGuide = {
  artwork: 'generic',
  level: 'Débutant',
  wateringPace: 'Arrosage modéré',
  waterLevel: 2,
  lightLevel: 2,
  humidityLevel: 2,
  safetyBadge: 'toxic',
  soilDryCue: 'Sec sur 2–3 cm',
  quickRhythm: {
    daily: 'Tester le terreau au doigt avant d’arroser',
    weekly: 'Tourner le pot et inspecter les feuilles',
    seasonal: 'Engrais mars–oct., rempotage au printemps',
  },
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

const STARTER_ID_TO_ARTWORK: Record<string, ArtworkKey> = {
  'starter-zz': 'zz',
  'starter-maranta': 'maranta',
  'starter-kalanchoe': 'kalanchoe',
  'starter-anthurium': 'anthurium',
  'starter-philodendron': 'philodendron',
}

function normalizePlantHaystack(name: string, botanicalName: string): string {
  return `${name} ${botanicalName}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export type PlantArtworkLookup = Pick<Plant, 'id' | 'name' | 'botanicalName'> & {
  illustrationKey?: ArtworkKey | null
}

const ARTWORK_CACHE_LIMIT = 500
const artworkKeyCache = new Map<string, ArtworkKey>()

function computeArtworkKeyForPlant(plant: PlantArtworkLookup): ArtworkKey {
  if (isArtworkKey(plant.illustrationKey)) {
    return plant.illustrationKey
  }

  const starterMatch = STARTER_ID_TO_ARTWORK[plant.id]
  if (starterMatch) {
    return starterMatch
  }

  const haystack = normalizePlantHaystack(plant.name, plant.botanicalName)
  if (!haystack) return 'generic'

  // Collision-safe precedence:
  // 1. Monstera BEFORE Philodendron ("Monstera faux philodendron" -> 'monstera')
  if (
    haystack.includes('monstera') ||
    haystack.includes('deliciosa') ||
    haystack.includes('adansonii')
  ) {
    return 'monstera'
  }

  // 2. Pothos BEFORE Philodendron
  if (
    haystack.includes('pothos') ||
    haystack.includes('epipremnum') ||
    haystack.includes('scindapsus') ||
    haystack.includes('lierre du diable')
  ) {
    return 'pothos'
  }

  // 3. Calathea BEFORE Maranta ("Calathea plante à prière" -> 'calathea')
  if (
    haystack.includes('calathea') ||
    haystack.includes('goeppertia') ||
    haystack.includes('ctenanthe') ||
    haystack.includes('stromanthe')
  ) {
    return 'calathea'
  }

  // 4. Spathiphyllum distinct from Anthurium
  if (
    haystack.includes('spathiphyllum') ||
    haystack.includes('spathyphyllum') ||
    haystack.includes('fleur de lune') ||
    haystack.includes('lis de la paix') ||
    haystack.includes('peace lily')
  ) {
    return 'spathiphyllum'
  }

  if (haystack.includes('zamioculcas') || /\bzz\b/.test(haystack)) {
    return 'zz'
  }

  if (
    haystack.includes('maranta') ||
    haystack.includes('priere') ||
    haystack.includes('qui prie') ||
    haystack.includes('prayer plant')
  ) {
    return 'maranta'
  }

  if (haystack.includes('kalancho') || haystack.includes('blossfeldiana')) {
    return 'kalanchoe'
  }

  if (haystack.includes('anthurium')) {
    return 'anthurium'
  }

  if (haystack.includes('philodendron')) {
    return 'philodendron'
  }

  if (
    haystack.includes('ficus') ||
    haystack.includes('caoutchouc') ||
    haystack.includes('figuier lyre') ||
    haystack.includes('figuier pleureur') ||
    haystack.includes('figuier caoutchouc') ||
    haystack.includes('lyrata') ||
    haystack.includes('elastica') ||
    haystack.includes('benjamina') ||
    haystack.includes('microcarpa')
  ) {
    return 'ficus'
  }

  if (
    haystack.includes('pilea') ||
    haystack.includes('peperomioides') ||
    haystack.includes('plante a monnaie') ||
    haystack.includes('plante du missionnaire')
  ) {
    return 'pilea'
  }

  // Must match "aloe", "aloes", "aloe vera", NOT "alocasia"
  if (/\baloe(s)?\b/.test(haystack)) {
    return 'aloe'
  }

  if (
    haystack.includes('fougere') ||
    haystack.includes('nephrolepis') ||
    haystack.includes('asplenium') ||
    haystack.includes('adiantum') ||
    haystack.includes('platycerium') ||
    haystack.includes('boston fern') ||
    /\bfern\b/.test(haystack)
  ) {
    return 'fougere'
  }

  if (
    haystack.includes('cactus') ||
    haystack.includes('cactee') ||
    haystack.includes('opuntia') ||
    haystack.includes('echinocactus') ||
    haystack.includes('mammillaria') ||
    haystack.includes('cereus') ||
    haystack.includes('schlumbergera')
  ) {
    return 'cactus'
  }

  if (
    haystack.includes('orchidee') ||
    /\borchid(s)?\b/.test(haystack) ||
    haystack.includes('phalaenopsis') ||
    haystack.includes('dendrobium') ||
    haystack.includes('cymbidium') ||
    haystack.includes('oncidium') ||
    haystack.includes('cattleya') ||
    haystack.includes('vanda')
  ) {
    return 'orchidee'
  }

  if (
    /\bpalm(e|es|ier|iers|s)?\b/.test(haystack) ||
    haystack.includes('areca') ||
    haystack.includes('dypsis') ||
    haystack.includes('chamaedorea') ||
    haystack.includes('kentia') ||
    haystack.includes('howea')
  ) {
    return 'palm'
  }

  if (
    haystack.includes('dracaena') ||
    haystack.includes('dragonnier') ||
    haystack.includes('massangeana') ||
    haystack.includes('bambou porte bonheur') ||
    haystack.includes('lucky bamboo')
  ) {
    return 'dracaena'
  }

  return 'generic'
}

export function getArtworkKeyForPlant(plant: PlantArtworkLookup): ArtworkKey {
  if (isArtworkKey(plant.illustrationKey)) {
    return plant.illustrationKey
  }

  const cacheKey = `${plant.id}|${plant.name}|${plant.botanicalName}`
  const cached = artworkKeyCache.get(cacheKey)
  if (cached) return cached

  const computed = computeArtworkKeyForPlant(plant)
  if (artworkKeyCache.size >= ARTWORK_CACHE_LIMIT) {
    const oldestKey = artworkKeyCache.keys().next().value
    if (oldestKey !== undefined) artworkKeyCache.delete(oldestKey)
  }
  artworkKeyCache.set(cacheKey, computed)
  return computed
}

export function getCareGuideForPlant(plant: PlantArtworkLookup): CareGuide {
  const key = getArtworkKeyForPlant(plant)
  if (key === 'generic') return GENERIC_GUIDE
  return CARE_GUIDES[key]
}

export { ARTWORK_KEYS }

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
      'Vérifiez le badge Sécurité de chaque fiche : plusieurs plantes d’intérieur courantes sont toxiques par ingestion.',
    tips: [
      'Maranta, Calathea, Pilea, Fougère, Orchidée Phalaenopsis et Palmiers (Areca, Kentia) sont non toxiques pour chats et chiens.',
      'Aracées (ZZ, Monstera, Pothos, Philodendron, Anthurium, Spathiphyllum), Ficus, Kalanchoé, Aloès et Dracaena sont irritants ou toxiques.',
      'Placez les plantes à risque en hauteur ou en suspension hors de portée des animaux curieux.',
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
