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
  generic: {
    continent: 'Monde',
    regionTag: 'Plante d’intérieur',
    naturalHabitat:
      'Généralement issue de climats doux ou tropicaux, adaptée à nos intérieurs tempérés.',
    originStory:
      'Chaque plante a son propre rythme selon ta lumière, la taille du pot et la saison. Précise son espèce dans la fiche pour débloquer son histoire et son biotope détaillés.',
    growthPace: 'Modérée',
    matureSize: 'Variable selon l’espèce',
    propagationTip: 'Bouture de tige ou division selon le port de la plante',
    vibeTag: 'Singulière',
  },
}

export function getOriginForArtwork(artwork: ArtworkKey): PlantOriginProfile {
  return PLANT_ORIGINS[artwork] ?? PLANT_ORIGINS.generic
}
