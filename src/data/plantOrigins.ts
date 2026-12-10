import type { ArtworkKey } from '../types/models'

export type ContinentKey =
  | 'Amérique tropicale'
  | 'Afrique & Madagascar'
  | 'Asie & Océanie'
  | 'Zones arides'
  | 'Monde'

export type GrowthPace = 'Lente' | 'Modérée' | 'Rapide'

export interface PlantOriginProfile {
  continent: ContinentKey
  regionTag: string
  naturalHabitat: string
  originStory: string
  growthPace: GrowthPace
  matureSize: string
  propagationTip: string
  vibeTag: string
}

export const PLANT_ORIGINS: Record<ArtworkKey, PlantOriginProfile> = {
  zz: {
    continent: 'Afrique & Madagascar',
    regionTag: 'Tanzanie & Zanzibar',
    naturalHabitat:
      'Savanes boisées et sols rocailleux d’Afrique de l’Est, alternant pluies brèves et longues sécheresses.',
    originStory:
      'Surnommée « joyau de Zanzibar », elle a été décrite dès 1829 mais popularisée en intérieur seulement à la fin des années 1990 par des pépiniéristes néerlandais. Ses rhizomes souterrains agissent comme de véritables gourdes.',
    growthPace: 'Lente',
    matureSize: '60 – 90 cm',
    propagationTip: 'Division des rhizomes au rempotage (ou bouture de foliole, très lente)',
    vibeTag: 'Increvable',
  },
  maranta: {
    continent: 'Amérique tropicale',
    regionTag: 'Forêts atlantiques du Brésil',
    naturalHabitat:
      'Sous-bois chauds, ombragés et brumeux, au pied des grands arbres tropicaux.',
    originStory:
      'Baptisée en hommage au botaniste italien Bartolomeo Maranta (XVIe siècle), on l’appelle « plante qui prie » : ses feuilles s’abaissent le jour pour capter la lumière et se redressent à la tombée de la nuit (nyctinastie).',
    growthPace: 'Modérée',
    matureSize: '30 – 45 cm (port étalé)',
    propagationTip: 'Bouture de tige sous un nœud dans l’eau ou division de la touffe',
    vibeTag: 'Feuillage vivant',
  },
  kalanchoe: {
    continent: 'Afrique & Madagascar',
    regionTag: 'Hauts plateaux de Madagascar',
    naturalHabitat:
      'Pentes rocheuses ensoleillées et fraîches de l’île de Madagascar, où les nuits sont plus courtes en hiver.',
    originStory:
      'Découvert au début du XXe siècle par le botaniste français Perrier de la Bâthie et introduit en Europe par Robert Blossfeld. C’est une plante de « jours courts » : la baisse de lumière automnale déclenche sa floraison.',
    growthPace: 'Modérée',
    matureSize: '25 – 40 cm',
    propagationTip: 'Bouture de tige laissée sécher 24 h puis plantée dans un terreau léger',
    vibeTag: 'Florifère',
  },
  anthurium: {
    continent: 'Amérique tropicale',
    regionTag: 'Forêts de nuages de Colombie & Panama',
    naturalHabitat:
      'Épiphyte accrochée aux troncs moussus en altitude, baignée d’humidité constante mais aux racines toujours aérées.',
    originStory:
      'L’Anthurium crystallinum est prisé des collectionneurs pour son feuillage velouté vert sombre traversé de nervures argentées cristallines. Son nom vient du grec « anthos » (fleur) et « oura » (queue).',
    growthPace: 'Lente',
    matureSize: '50 – 75 cm',
    propagationTip: 'Division de rejets au collet ou tronçon de tige avec nœud en sphaigne',
    vibeTag: 'Collection',
  },
  philodendron: {
    continent: 'Amérique tropicale',
    regionTag: 'Amérique centrale & Caraïbes',
    naturalHabitat:
      'Liane grimpante des forêts humides, escaladant les troncs pour rejoindre la lumière filtrée de la canopée.',
    originStory:
      'Son nom signifie littéralement « qui aime les arbres » (philo + dendron). Le cultivar ‘Brasil’ célèbre les couleurs du drapeau brésilien avec sa bande centrale vert chartreuse sur fond émeraude.',
    growthPace: 'Rapide',
    matureSize: '1 – 2 m (retombant ou tuteuré)',
    propagationTip: 'Bouture de tige avec 1 nœud et 2 feuilles dans l’eau (racines en 2–3 sem.)',
    vibeTag: 'Cascade',
  },
  monstera: {
    continent: 'Amérique tropicale',
    regionTag: 'Forêts tropicales du Mexique au Panama',
    naturalHabitat:
      'Canopée humide où elle grimpe sur les troncs grâce à ses racines aériennes.',
    originStory:
      'Les fentes spectaculaires de ses feuilles (fenestrations) lui permettent en milieu naturel de résister aux vents violents et de laisser passer la lumière vers les feuilles inférieures. Son fruit est comestible à pleine maturité (« deliciosa »).',
    growthPace: 'Rapide',
    matureSize: '1,2 – 2,5 m en intérieur',
    propagationTip: 'Bouture de tête ou de tronçon avec nœud et racine aérienne dans l’eau',
    vibeTag: 'Iconique',
  },
  pothos: {
    continent: 'Asie & Océanie',
    regionTag: 'Îles Salomon & Polynésie française',
    naturalHabitat:
      'Forêts côtières chaudes où ses lianes tapissent le sol puis grimpent sur les arbres.',
    originStory:
      'Originaire de l’île de Moorea en Polynésie, le Pothos (Epipremnum aureum) est devenu l’allié incontournable des appartements : il fleurit presque jamais en culture, concentrant toute son énergie dans ses lianes lumineuses.',
    growthPace: 'Rapide',
    matureSize: '1,5 – 3 m (retombant)',
    propagationTip: 'Bouture de tige dans l’eau — l’une des plus faciles qui soient',
    vibeTag: 'Ultra-facile',
  },
  ficus: {
    continent: 'Asie & Océanie',
    regionTag: 'Forêts d’Inde, d’Asie du Sud-Est & d’Afrique',
    naturalHabitat:
      'Grands arbres tropicaux pouvant dépasser 20 m en pleine terre, appréciant la lumière vive et stable.',
    originStory:
      'Le Ficus elastica a servi autrefois à produire un latex naturel avant l’hévéa, tandis que le Ficus lyrata tire son nom de ses feuilles en forme de lyre, originaires d’Afrique de l’Ouest.',
    growthPace: 'Modérée',
    matureSize: '1 – 2,2 m en pot',
    propagationTip: 'Bouture de tige semi-aoûtée ou marcottage aérien au printemps',
    vibeTag: 'Sculpturale',
  },
  calathea: {
    continent: 'Amérique tropicale',
    regionTag: 'Bassin amazonien (Brésil & Pérou)',
    naturalHabitat:
      'Tapis forestier très ombragé et humide où le soleil direct n’arrive presque jamais.',
    originStory:
      'Cousine proche de la Maranta, son feuillage peint de motifs géométriques servait traditionnellement à tresser des paniers en Amérique du Sud — d’où son nom grec « kalathos » (corbeille).',
    growthPace: 'Modérée',
    matureSize: '40 – 70 cm',
    propagationTip: 'Division délicate de la motte au printemps lors du rempotage',
    vibeTag: 'Graphique',
  },
  pilea: {
    continent: 'Asie & Océanie',
    regionTag: 'Montagnes du Yunnan (Chine)',
    naturalHabitat:
      'Rochers ombragés et frais en altitude (1 500 – 3 000 m) dans le sud-ouest de la Chine.',
    originStory:
      'Surnommée « plante à monnaie chinoise » ou « plante du missionnaire », elle a été rapportée en Norvège en 1946 par Agnar Espegren, puis transmise de proche en proche par boutures dans toute la Scandinavie avant de conquérir le monde.',
    growthPace: 'Rapide',
    matureSize: '30 – 40 cm',
    propagationTip: 'Prélèvement des petits rejets au pied avec un peu de racine',
    vibeTag: 'Généreuse',
  },
  spathiphyllum: {
    continent: 'Amérique tropicale',
    regionTag: 'Forêts humides de Colombie & Venezuela',
    naturalHabitat:
      'Berges ombragées et sols riches constamment frais sous la canopée tropicale.',
    originStory:
      'Appelée « fleur de lune » ou « lys de la paix », sa « fleur » blanche est en réalité une bractée (spathe) qui protège un épi central. Elle communique très clairement : son feuillage s’affaisse légèrement dès qu’elle a soif.',
    growthPace: 'Modérée',
    matureSize: '45 – 75 cm',
    propagationTip: 'Division de la touffe au printemps',
    vibeTag: 'Expressive',
  },
  aloe: {
    continent: 'Zones arides',
    regionTag: 'Péninsule arabique & Afrique du Nord',
    naturalHabitat:
      'Zones semi-désertiques ensoleillées aux sols sableux et caillouteux.',
    originStory:
      'Cultivée depuis plus de 5 000 ans en Égypte antique où on l’appelait « plante de l’immortalité ». Ses feuilles charnues renferment un gel riche en eau qui lui permet de traverser les grandes chaleurs.',
    growthPace: 'Lente',
    matureSize: '40 – 60 cm',
    propagationTip: 'Séparation des rejets latéraux au printemps',
    vibeTag: 'Solaire',
  },
  fougere: {
    continent: 'Amérique tropicale',
    regionTag: 'Sous-bois tropicaux & subtropicaux humides',
    naturalHabitat:
      'Forêts brumeuses, cascades et sous-bois frais à l’abri du vent sec.',
    originStory:
      'Les fougères comptent parmi les plus anciennes plantes terrestres (plus de 300 millions d’années !). Elles ne font ni fleurs ni graines et se reproduisent par spores sous leurs frondes.',
    growthPace: 'Modérée',
    matureSize: '40 – 80 cm',
    propagationTip: 'Division de la motte au printemps',
    vibeTag: 'Aérienne',
  },
  cactus: {
    continent: 'Zones arides',
    regionTag: 'Déserts du Mexique & Andes',
    naturalHabitat:
      'Plateaux arides très ensoleillés, aux nuits fraîches et pluies rares mais intenses.',
    originStory:
      'Presque tous les cactus sont originaires du continent américain. Leurs épines sont en fait des feuilles transformées qui réduisent l’évaporation, créent une micro-ombre et protègent leurs réserves d’eau.',
    growthPace: 'Lente',
    matureSize: '15 – 120 cm selon l’espèce',
    propagationTip: 'Bouture de raquette ou de rejet après cicatrisation à l’air libre (5–7 j)',
    vibeTag: 'Minimaliste',
  },
  orchidee: {
    continent: 'Asie & Océanie',
    regionTag: 'Forêts tropicales d’Asie du Sud-Est & Philippines',
    naturalHabitat:
      'Accrochée à l’écorce des arbres (épiphyte), ses racines vertes captent aussi la lumière et l’humidité de l’air.',
    originStory:
      'Le Phalaenopsis doit son nom au grec « phalaina » (papillon de nuit) pour la silhouette de ses fleurs. En intérieur, un écart frais de quelques degrés la nuit stimule souvent l’apparition d’une nouvelle hampe florale.',
    growthPace: 'Lente',
    matureSize: '35 – 60 cm en fleur',
    propagationTip: 'Keiki (petite pousse) apparaissant parfois sur une ancienne hampe',
    vibeTag: 'Élégante',
  },
  palm: {
    continent: 'Afrique & Madagascar',
    regionTag: 'Madagascar & îles tropicales (Lord Howe)',
    naturalHabitat:
      'Forêts côtières lumineuses et abritées, à l’air doux et humide.',
    originStory:
      'L’Areca de Madagascar et le Kentia de l’île Lord Howe étaient déjà les stars des jardins d’hiver victoriens au XIXe siècle pour leur port graphique et leur tolérance à la lumière intérieure.',
    growthPace: 'Lente',
    matureSize: '1,2 – 2 m en intérieur',
    propagationTip: 'Division de touffe (Areca) ou semis lent',
    vibeTag: 'Vacances',
  },
  dracaena: {
    continent: 'Afrique & Madagascar',
    regionTag: 'Madagascar & Afrique tropicale',
    naturalHabitat:
      'Lisières sèches et ensoleillées de Madagascar et d’Afrique orientale.',
    originStory:
      'Son nom vient du grec « drakaina » (dragon femelle), en référence à la résine rouge (« sang-dragon ») produite par certaines espèces du genre. Très graphique, il structure facilement un coin de pièce.',
    growthPace: 'Lente',
    matureSize: '1 – 2 m en intérieur',
    propagationTip: 'Bouture de tête ou de tronçon de tige dans l’eau ou terreau léger',
    vibeTag: 'Graphique',
  },
  sansevieria: {
    continent: 'Afrique & Madagascar',
    regionTag: 'Afrique de l’Ouest tropicale (Nigeria & Congo)',
    naturalHabitat:
      'Sols secs et rocailleux de savanes chaudes, sous un soleil filtré ou direct.',
    originStory:
      'Autrefois classée dans son propre genre Sansevieria (en hommage au prince italien Raimondo di Sangro de San Severo), elle a été rattachée aux Dracaena en 2017. Ses feuilles épaisses pratiquent la photosynthèse CAM, économe en eau.',
    growthPace: 'Lente',
    matureSize: '50 – 100 cm',
    propagationTip: 'Division de rejets au rempotage (ou bouture de tronçon de feuille)',
    vibeTag: 'Sculpturale',
  },
  oxalis: {
    continent: 'Amérique tropicale',
    regionTag: 'Forêts claires du Brésil & de Bolivie',
    naturalHabitat:
      'Sous-bois lumineux et lisières humides d’Amérique du Sud.',
    originStory:
      'Surnommée « faux trèfle » ou « plante papillon », l’Oxalis triangularis pratique la nyctinastie : ses trois folioles triangulaires s’ouvrent avec la lumière du jour et se replient délicatement dès le crépuscule.',
    growthPace: 'Rapide',
    matureSize: '20 – 35 cm',
    propagationTip: 'Division des petits rhizomes roses en forme de pommes de pin au printemps',
    vibeTag: 'Poétique',
  },
  dieffenbachia: {
    continent: 'Amérique tropicale',
    regionTag: 'Forêts humides d’Amérique centrale & du Brésil',
    naturalHabitat:
      'Sous-bois ombragés et humides où ses larges feuilles tachetées captent la moindre lueur.',
    originStory:
      'Nommée au XIXe siècle en l’honneur de Joseph Dieffenbach, jardinier en chef du château de Schönbrunn à Vienne. Sa sève riche en cristaux d’oxalate lui sert de défense naturelle contre les herbivores.',
    growthPace: 'Modérée',
    matureSize: '80 – 150 cm en intérieur',
    propagationTip: 'Bouture de tête ou de tronçon de tige avec gants au printemps',
    vibeTag: 'Panachée',
  },
  asparagus: {
    continent: 'Afrique & Madagascar',
    regionTag: 'Forêts côtières d’Afrique du Sud',
    naturalHabitat:
      'Sous-bois côtiers doux et brumeux où ses fines tiges grimpantes s’appuient sur les arbustes.',
    originStory:
      'Introduit en Europe à la fin du XIXe siècle, l’Asparagus setaceus n’est pas une vraie fougère mais un parent de l’asperge. Son feuillage vaporeux a longtemps été un incontournable des bouquets de fleuristes.',
    growthPace: 'Modérée',
    matureSize: '40 – 90 cm (port vaporeux)',
    propagationTip: 'Division de la motte tubéreuse au printemps',
    vibeTag: 'Vaporeuse',
  },
  sophora: {
    continent: 'Asie & Océanie',
    regionTag: 'Île du Sud de Nouvelle-Zélande',
    naturalHabitat:
      'Pentes rocheuses ventées et bien drainées de Nouvelle-Zélande.',
    originStory:
      'Le Sophora prostrata ‘Little Baby’ est un kowhai nain endémique de Nouvelle-Zélande. Ses rameaux fins en zigzag (port divariqué) constituent une adaptation évolutive fascinante au vent et aux anciens oiseaux herbivores.',
    growthPace: 'Lente',
    matureSize: '40 – 80 cm en intérieur',
    propagationTip: 'Bouture semi-aoûtée en mini-serre lumineuse au printemps',
    vibeTag: 'Bonsaï naturel',
  },
  chlorophytum: {
    continent: 'Afrique & Madagascar',
    regionTag: 'Afrique du Sud & Afrique tropicale',
    naturalHabitat:
      'Sous-bois frais et falaises ombragées d’Afrique australe.',
    originStory:
      'Popularisée dès l’époque victorienne, la plante araignée doit son surnom aux longs stolons arqués portant de petites plantules prêtes à s’enraciner dès qu’elles touchent le sol.',
    growthPace: 'Rapide',
    matureSize: '30 – 50 cm (stolons jusqu’à 80 cm)',
    propagationTip: 'Détacher un bébé stolon et le poser dans l’eau ou directement sur terreau humide',
    vibeTag: 'Généreuse',
  },
  alocasia: {
    continent: 'Asie & Océanie',
    regionTag: 'Forêts tropicales des Philippines & d’Asie du Sud-Est',
    naturalHabitat:
      'Sous-bois chauds et humides à sol riche en humus et très aéré.',
    originStory:
      'Ses grandes feuilles en flèche ou en bouclier, soutenues par des pétioles parfois zébrés, lui valent le surnom d’oreille d’éléphant. Elle forme sous terre des petits bulbilles (cormes) qui assurent sa relève.',
    growthPace: 'Modérée',
    matureSize: '60 – 120 cm',
    propagationTip: 'Récolte des petits bulbilles (cormes) au rempotage, en sphaigne humide',
    vibeTag: 'Jungle chic',
  },
  begonia: {
    continent: 'Amérique tropicale',
    regionTag: 'Forêt atlantique du sud-est du Brésil',
    naturalHabitat:
      'Sous-bois humides et abrités de la côte atlantique brésilienne.',
    originStory:
      'Le Begonia maculata fascine par ses pois argentés presque géométriques et son revers pourpre qui aide à réfléchir la lumière dans les sous-bois sombres. Il aurait même inspiré les célèbres semelles rouges de Christian Louboutin.',
    growthPace: 'Modérée',
    matureSize: '50 – 100 cm',
    propagationTip: 'Bouture de tige avec 2 nœuds dans l’eau (racines en 2 à 3 semaines)',
    vibeTag: 'Graphique',
  },
  ceropegia: {
    continent: 'Zones arides',
    regionTag: 'Collines rocheuses d’Afrique du Sud & du Zimbabwe',
    naturalHabitat:
      'Rochers ensoleillés et pentes sèches où ses lianes rampent entre les pierres.',
    originStory:
      'Découverte en 1881 dans le Natal, la chaîne de cœurs (Ceropegia woodii) produit de minuscules tubercules aériens le long de ses tiges qui stockent l’eau et permettent de la multiplier en un clin d’œil.',
    growthPace: 'Rapide',
    matureSize: 'Lianes de 1 à 2 m',
    propagationTip: 'Poser un nœud avec tubercule sur du terreau humide (méthode « papillon »)',
    vibeTag: 'Retombante',
  },
  strelitzia: {
    continent: 'Afrique & Madagascar',
    regionTag: 'Côtes subtropicales d’Afrique du Sud',
    naturalHabitat:
      'Littoraux ensoleillés et boisements ouverts de la province du Cap.',
    originStory:
      'Nommé en hommage à la reine Charlotte de Mecklembourg-Strelitz, l’oiseau de paradis (Strelitzia nicolai) déploie de majestueuses feuilles en éventail qui se fendent naturellement pour résister aux vents côtiers.',
    growthPace: 'Modérée',
    matureSize: '1,5 – 2,5 m en intérieur',
    propagationTip: 'Division des rejets basaux lors d’un rempotage de printemps',
    vibeTag: 'Majestueuse',
  },
  crassula: {
    continent: 'Zones arides',
    regionTag: 'Régions semi-arides d’Afrique du Sud & du Mozambique',
    naturalHabitat:
      'Versants secs et rocheux baignés de soleil, aux nuits fraîches.',
    originStory:
      'Symbole de prospérité et de longévité en Asie où on l’appelle « arbre porte-bonheur », le Crassula ovata peut vivre plusieurs décennies en développant un véritable tronc miniature.',
    growthPace: 'Lente',
    matureSize: '40 – 90 cm',
    propagationTip: 'Bouture de tige ou de feuille posée sur terreau sec après 48 h de cicatrisation',
    vibeTag: 'Porte-bonheur',
  },
  peperomia: {
    continent: 'Amérique tropicale',
    regionTag: 'Forêts tropicales du nord de l’Amérique du Sud',
    naturalHabitat:
      'Sous-bois humides et troncs moussus d’Amérique du Sud.',
    originStory:
      'Membre de la grande famille du poivre (Pipéracées), le Peperomia argyreia doit son surnom de « Peperomia Pastèque » aux rayures argentées de ses feuilles qui imitent l’écorce du fruit.',
    growthPace: 'Modérée',
    matureSize: '20 – 30 cm',
    propagationTip: 'Bouture de feuille coupée en deux ou avec pétiole dans un terreau léger',
    vibeTag: 'Pet friendly',
  },
  generic: {
    continent: 'Monde',
    regionTag: 'Plante d’intérieur',
    naturalHabitat:
      'Généralement issue de climats doux ou tropicaux, adaptée à nos intérieurs tempérés.',
    originStory:
      'Chaque plante a son propre rythme selon votre lumière, la taille du pot et la saison. Précisez son espèce dans la fiche pour débloquer son histoire et son biotope détaillés.',
    growthPace: 'Modérée',
    matureSize: 'Variable selon l’espèce',
    propagationTip: 'Bouture de tige ou division selon le port de la plante',
    vibeTag: 'Singulière',
  },
}

export function getOriginForArtwork(artwork: ArtworkKey): PlantOriginProfile {
  return PLANT_ORIGINS[artwork] ?? PLANT_ORIGINS.generic
}

export type AtlasRegionKey =
  | 'Amérique tropicale'
  | 'Zones arides'
  | 'Afrique & Madagascar'
  | 'Asie & Océanie'
  | 'Bassin méditerranéen'
  | 'Montagnes humides'

export interface AtlasRegionProfile {
  key: AtlasRegionKey
  continentMatch: ContinentKey | null
  shortLabel: string
  subtitle: string
  climate: {
    temperature: string
    humidity: string
    light: string
    seasons: string
  }
  soilAndBiotope: string
  apartmentRules: string[]
  botanicalHistory: string
  didYouKnow: string
  emblematicSpecies: string[]
}

export const ATLAS_REGIONS: AtlasRegionProfile[] = [
  {
    key: 'Amérique tropicale',
    continentMatch: 'Amérique tropicale',
    shortLabel: 'Amériques tropicales',
    subtitle: 'Forêts humides du Mexique à l’Amazonie et aux Andes',
    climate: {
      temperature: '20 – 28 °C toute l’année',
      humidity: '65 – 85 % (air très doux)',
      light: 'Lumière filtrée par la canopée',
      seasons: 'Alternance pluies abondantes / accalmies courtes',
    },
    soilAndBiotope:
      'Sous-bois dense recouvert d’humus très aéré, d’écorces et de mousse. Beaucoup d’espèces (Monstera, Philodendron, Anthurium) sont hémi-épiphytes : elles grimpent sur les troncs pour chercher la lumière.',
    apartmentRules: [
      'Privilégiez une lumière vive sans soleil direct brûlant, comme sous un feuillage d’arbres.',
      'Utilisez un substrat très aéré (terreau + perlite + écorces) : leurs racines détestent l’eau stagnante.',
      'En hiver parisien chauffé, éloignez-les des radiateurs et regroupez les pots pour maintenir un microclimat humide.',
    ],
    botanicalHistory:
      'Au XIXe siècle, l’invention de la caisse de Ward (mini-serre vitrée hermétique) a permis aux explorateurs de rapporter vivants les premiers Philodendrons, Calatheas et Monstera d’Amérique du Sud jusqu’aux serres européennes.',
    didYouKnow:
      'Les fentes des feuilles de Monstera (fenestrations) servent dans la nature à laisser passer les pluies de mousson et les vents tropicaux sans déchirer le limbe, tout en laissant filtrer la lumière vers les feuilles du bas.',
    emblematicSpecies: [
      'Monstera deliciosa',
      'Philodendron Brasil',
      'Calathea & Maranta',
      'Peperomia',
      'Anthurium',
      'Dieffenbachia',
      'Oxalis pourpre',
    ],
  },
  {
    key: 'Afrique & Madagascar',
    continentMatch: 'Afrique & Madagascar',
    shortLabel: 'Afrique & Madagascar',
    subtitle: 'Savanes boisées, forêts côtières et île-continent malgache',
    climate: {
      temperature: '18 – 27 °C',
      humidity: '40 – 65 % (tolère l’air sec)',
      light: 'Clairière lumineuse à mi-ombre',
      seasons: 'Saison sèche marquée suivie de pluies franches',
    },
    soilAndBiotope:
      'Sols minéraux drainants, parfois sableux ou rocailleux, avec de longues périodes sans pluie. Les plantes développent des rhizomes (Zamioculcas, Sansevière) ou des feuilles charnues pour stocker l’eau.',
    apartmentRules: [
      'Laissez toujours sécher le terreau en profondeur entre deux arrosages — l’excès d’eau est leur seul vrai ennemi.',
      'Tolèrent très bien l’air sec des appartements chauffés et les oublis d’arrosage.',
      'Offrez-leur un pot ajusté bien percé avec une belle part de matière drainante (perlite ou pouzzolane).',
    ],
    botanicalHistory:
      'L’isolement de Madagascar depuis plus de 80 millions d’années y a créé une flore unique : plus de 80 % de ses espèces (comme le palmier Areca ou le Kalanchoé) n’existent naturellement nulle part ailleurs.',
    didYouKnow:
      'La Sansevière et le Zamioculcas pratiquent en partie la photosynthèse CAM : elles ouvrent leurs stomates plutôt la nuit pour limiter l’évaporation d’eau en climat sec.',
    emblematicSpecies: [
      'Sansevière (Dracaena trifasciata)',
      'Zamioculcas (Plante ZZ)',
      'Palmier Areca',
      'Dracaena marginata',
      'Ficus lyrata',
      'Kalanchoé',
      'Plante araignée (Chlorophytum)',
    ],
  },
  {
    key: 'Asie & Océanie',
    continentMatch: 'Asie & Océanie',
    shortLabel: 'Asie & Océanie',
    subtitle: 'Forêts de mousson d’Asie du Sud-Est, Chine & îles du Pacifique',
    climate: {
      temperature: '18 – 26 °C',
      humidity: '55 – 80 %',
      light: 'Lumière douce à vive indirecte',
      seasons: 'Mousson chaude et humide, hiver plus frais et calme',
    },
    soilAndBiotope:
      'Forêts subtropicales, vallées brumeuses du Yunnan et archipels tropicaux (Polynésie, Philippines, île Lord Howe). De nombreuses espèces sont grimpantes (Pothos, Hoya) ou épiphytes (Orchidées Phalaenopsis).',
    apartmentRules: [
      'Arrosez avec une eau peu calcaire (filtrée ou reposée 24 h), surtout pour les fougères, orchidées et Alocasia.',
      'En automne-hiver, réduisez nettement l’arrosage : beaucoup d’espèces asiatiques marquent une pause végétative.',
      'Tournez régulièrement les pots d’un quart de tour (notamment Pilea et Ficus) pour garder un port équilibré.',
    ],
    botanicalHistory:
      'Le Pilea peperomioides doit sa diffusion mondiale à un missionnaire norvégien, Agnar Espegren, qui en rapporta une seule bouture du Yunnan en 1946 et la partagea de voisin en voisin à travers toute la Scandinavie.',
    didYouKnow:
      'Le Pothos doré (Epipremnum aureum) ne fleurit presque jamais en intérieur, mais dans les forêts de Polynésie, ses feuilles matures grimpantes dépassent 60 cm et se découpent comme un Monstera.',
    emblematicSpecies: [
      'Pilea peperomioides',
      'Pothos doré',
      'Ficus elastica',
      'Orchidée Phalaenopsis',
      'Alocasia',
      'Hoya carnosa',
      'Aglaonema',
    ],
  },
  {
    key: 'Zones arides',
    continentMatch: 'Zones arides',
    shortLabel: 'Zones arides',
    subtitle: 'Plateaux désertiques du Mexique, Namibie et péninsule Arabique',
    climate: {
      temperature: '15 – 32 °C (nuits fraîches)',
      humidity: '20 – 40 % (air très sec)',
      light: 'Plein soleil direct plusieurs heures par jour',
      seasons: 'Longue sécheresse ponctuée d’orages brefs',
    },
    soilAndBiotope:
      'Sols caillouteux, pauvres en humus et ultra-drainants. Les plantes succulentes et cactus accumulent l’eau dans leurs tissus épais et recouvrent leur épiderme de cire (pruine) ou d’épines pour se protéger du soleil.',
    apartmentRules: [
      'Placez-les impérativement collées à votre fenêtre la plus lumineuse (Sud ou Ouest).',
      'Utilisez un pot en terre cuite non vernissée avec 50 % de minéral (sable grossier, perlite, pierre ponce).',
      'En hiver à Paris, espacez les arrosages à toutes les 3 à 5 semaines pour éviter l’étiolement et la pourriture.',
    ],
    botanicalHistory:
      'Les succulentes d’Afrique australe (Crassula, Haworthia, Aloe) et les cactus des Amériques ont évolué séparément mais ont inventé les mêmes stratégies anti-sécheresse : c’est un cas d’école de convergence évolutive.',
    didYouKnow:
      'La fine poudre bleutée sur certaines Echeveria ou cactus (la pruine) agit comme une crème solaire naturelle : si on l’essuie avec les doigts, elle ne repousse plus sur cette feuille.',
    emblematicSpecies: [
      'Aloe vera',
      'Crassula ovata (Arbre de jade)',
      'Echeveria',
      'Haworthia',
      'Cactus cierge & Mammillaria',
      'Chaîne des cœurs (Ceropegia)',
    ],
  },
  {
    key: 'Bassin méditerranéen',
    continentMatch: null,
    shortLabel: 'Méditerranée',
    subtitle: 'Côtes ensoleillées, maquis et îles de Macaronésie',
    climate: {
      temperature: '12 – 28 °C (hivers doux et lumineux)',
      humidity: '40 – 60 %',
      light: 'Lumière franche et directe',
      seasons: 'Été chaud et sec, hiver doux et arrosé',
    },
    soilAndBiotope:
      'Terrains calcaires ou volcaniques bien drainés, battus par les brises marines. Les feuillages sont souvent coriaces, argentés ou aromatiques pour limiter la perte en eau sous le soleil.',
    apartmentRules: [
      'Réservez-leur les rebords de fenêtres très ensoleillés et évitez les coins sombres.',
      'Aérez régulièrement la pièce (sans courant d’air glacé en hiver) : elles aiment l’air renouvelé.',
      'Préférez un repos hivernal dans une pièce fraîche (12 – 16 °C) si vous en avez la possibilité.',
    ],
    botanicalHistory:
      'Les orangers, lauriers et figuiers ont donné naissance dès la Renaissance aux « orangeries » européennes — les ancêtres directs de nos salons remplis de plantes en pot.',
    didYouKnow:
      'Le lierre (Hedera helix), originaire d’Europe et du bassin méditerranéen, est l’une des rares plantes d’intérieur capables de tolérer des températures fraîches tout en gardant un feuillage persistant toute l’année.',
    emblematicSpecies: [
      'Lierre commun (Hedera)',
      'Ficus carica (en véranda)',
      'Agrumes nains (Calamondin)',
      'Olivier en pot lumineux',
      'Romarin & plantes aromatiques',
    ],
  },
  {
    key: 'Montagnes humides',
    continentMatch: null,
    shortLabel: 'Montagnes humides',
    subtitle: 'Forêts de nuages, sous-bois frais de Nouvelle-Zélande et d’altitude',
    climate: {
      temperature: '15 – 22 °C (redoute la canicule)',
      humidity: '60 – 80 %',
      light: 'Lumière douce, jamais brûlante',
      seasons: 'Brumes fréquentes, fraîcheur constante',
    },
    soilAndBiotope:
      'Rochers moussus, berges ombragées et forêts brumeuses d’altitude (Nouvelle-Zélande pour le Sophora « Little Baby », montagnes subtropicales pour les fougères cheveu-de-Vénus).',
    apartmentRules: [
      'Maintenez un substrat légèrement frais (jamais détrempé, jamais complètement sec) pour les fougères délicates.',
      'Évitez les coups de chaud estivaux et la proximité directe des radiateurs en hiver.',
      'Un plateau de billes d’argile humides sous le pot aide beaucoup les feuillages très fins à ne pas sécher.',
    ],
    botanicalHistory:
      'Les fougères de sous-bois ont connu une véritable folie en Angleterre victorienne — la « ptéridomanie » (1840-1890) — où chaque salon bourgeois exposait ses fougères sous cloche de verre.',
    didYouKnow:
      'Le nom « Adiantum » (fougère cheveu-de-Vénus) vient du grec « adiantos » qui signifie « qui ne se mouille pas » : ses petites folioles sont naturellement hydrophobes et font perler les gouttes d’eau.',
    emblematicSpecies: [
      'Fougère cheveu-de-Vénus (Adiantum)',
      'Sophora « Little Baby »',
      'Asparagus plumeux',
      'Fougère de Boston (Nephrolepis)',
      'Fougère nid d’oiseau (Asplenium)',
    ],
  },
]

