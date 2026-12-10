import type { ArtworkKey } from '../types/models'

export type SosSymptomId =
  | 'yellow-leaves'
  | 'brown-tips'
  | 'drooping-curling'
  | 'spots-burns'
  | 'gnats-mold'
  | 'pests-webs'
  | 'leaf-drop-slow'

export type SoilState = 'dry' | 'wet'

export interface SosOutcome {
  probableCause: string
  actions: string[]
  suggestSoilHumid?: boolean
}

export interface SosSymptom {
  id: SosSymptomId
  label: string
  shortHint: string
  /** Present when the symptom requires checking soil moisture (2-tap flow). */
  soilBranch?: {
    question: string
    dry: SosOutcome
    wet: SosOutcome
  }
  /** Direct outcome for 1-tap symptoms. */
  result?: SosOutcome
}

export const SOS_SYMPTOMS: SosSymptom[] = [
  {
    id: 'yellow-leaves',
    label: 'Feuilles jaunes',
    shortHint: 'Base ou ensemble du feuillage',
    soilBranch: {
      question: 'Comment est le terreau au toucher ?',
      wet: {
        probableCause:
          'Excès d’eau ou racines asphyxiées dans un terreau trop humide.',
        actions: [
          'Videz immédiatement la soucoupe ou le cache-pot.',
          'Laissez sécher le substrat à l’air libre avant le prochain arrosage.',
          'Si les tiges ramollissent à la base, inspectez et coupez les racines noires.',
        ],
        suggestSoilHumid: true,
      },
      dry: {
        probableCause:
          'Manque d’eau prolongé ou renouvellement naturel des feuilles basses.',
        actions: [
          'Arrosez généreusement ou faites un bassinage de 15 à 20 min.',
          'Coupez proprement les feuilles déjà tout à fait jaunes.',
          'Vérifiez que la plante reçoit assez de lumière indirecte.',
        ],
      },
    },
  },
  {
    id: 'brown-tips',
    label: 'Pointes brunes',
    shortHint: 'Bords secs ou cassants',
    result: {
      probableCause: 'Air trop sec, eau calcaire ou sécheresse ponctuelle.',
      actions: [
        'Éloignez le pot des radiateurs et bouches de chauffage.',
        'Passez à une eau filtrée, de pluie ou reposée 24 h.',
        'Coupez juste la pointe sèche en biais sans entamer le vert.',
      ],
    },
  },
  {
    id: 'drooping-curling',
    label: 'Feuilles molles / enroulées',
    shortHint: 'Port affaissé ou feuilles repliées',
    soilBranch: {
      question: 'Le terreau au doigt est plutôt…',
      dry: {
        probableCause: 'Soif marquée ou coup de chaud près d’une vitre.',
        actions: [
          'Baignez le pot 15 à 20 min dans 3–4 cm d’eau tempérée.',
          'Laissez bien égoutter puis replacez à l’abri du soleil direct.',
        ],
      },
      wet: {
        probableCause:
          'Racines saturées d’eau qui n’arrivent plus à boire.',
        actions: [
          'Stoppez les arrosages et sortez le pot du cache-pot pour aérer.',
          'Placez dans un endroit clair et tempéré (sans courant d’air).',
          'Si aucun redressement sous 48 h, rempotez dans un terreau sec drainant.',
        ],
        suggestSoilHumid: true,
      },
    },
  },
  {
    id: 'spots-burns',
    label: 'Taches / brûlures',
    shortHint: 'Zones beiges, noires ou décolorées',
    result: {
      probableCause:
        'Brûlure de soleil direct ou gouttes d’eau sur le feuillage.',
      actions: [
        'Reculez le pot d’un mètre ou ajoutez un voilage aux heures chaudes.',
        'Arrosez au pied sans mouiller le feuillage.',
        'Isolez la plante si les taches s’étendent avec un halo jaune.',
      ],
    },
  },
  {
    id: 'gnats-mold',
    label: 'Moucherons / moisissure',
    shortHint: 'Petits insectes ou duvet blanc sur terre',
    result: {
      probableCause:
        'Surface du terreau humide trop longtemps et air peu brassé.',
      actions: [
        'Grattez le premier centimètre de terreau et retirez les débris.',
        'Passez temporairement au bassinage pour garder la surface sèche.',
        'Aérez la pièce et espacez les arrosages.',
      ],
      suggestSoilHumid: true,
    },
  },
  {
    id: 'pests-webs',
    label: 'Parasites / toiles',
    shortHint: 'Points collants, duvet blanc, fils fins',
    result: {
      probableCause:
        'Présence probable d’araignées rouges, cochenilles ou thrips.',
      actions: [
        'Isolez immédiatement la plante loin des autres pots.',
        'Douchez le feuillage (recto et verso) ou essuyez avec un chiffon savonneux.',
        'Pulvérisez du savon noir dilué 1×/semaine pendant 3 semaines.',
      ],
    },
  },
  {
    id: 'leaf-drop-slow',
    label: 'Chute / croissance lente',
    shortHint: 'Feuilles qui tombent ou aucune pousse',
    result: {
      probableCause:
        'Manque de lumière, courant d’air froid ou repos saisonnier.',
      actions: [
        'Rapprochez la plante d’une fenêtre lumineuse (sans soleil brûlant).',
        'Évitez les courants d’air froid et les déplacements répétés.',
        'En hiver, la pause de croissance est normale : attendez mars pour l’engrais.',
      ],
    },
  },
]

interface SpeciesSosEntry {
  default: string
  bySymptom?: Partial<Record<SosSymptomId, string>>
}

const SPECIES_SOS_NOTES: Record<ArtworkKey, SpeciesSosEntry> = {
  zz: {
    default:
      'Ses rhizomes stockent beaucoup d’eau : en cas de doute, attendez toujours que le pot soit léger et sec jusqu’au fond.',
    bySymptom: {
      'yellow-leaves':
        'Chez la Plante ZZ, des tiges qui jaunissent signalent presque toujours un excès d’eau sur les rhizomes.',
      'drooping-curling':
        'Des tiges molles qui s’affaissent indiquent souvent une pourriture de base : vérifiez la fermeté des rhizomes.',
      'leaf-drop-slow':
        'Croissance lente tout à fait normale à mi-ombre ou en hiver : rapprochez-la un peu du jour au printemps.',
    },
  },
  maranta: {
    default:
      'La Maranta déteste l’eau très calcaire et l’air sec de radiateur : eau filtrée + regroupement de pots font des merveilles.',
    bySymptom: {
      'brown-tips':
        'Très sensible au calcaire et au chlore : passez à une eau filtrée ou de pluie pour stopper les pointes brunes.',
      'drooping-curling':
        'Feuilles enroulées en cigare = réflexe anti-déshydratation. Un bassinage de 15 min la réhydrate vite.',
      'spots-burns':
        'Le soleil direct délave vite ses nervures citron : placez-la à 1–2 m de la fenêtre.',
    },
  },
  kalanchoe: {
    default:
      'Plante succulente : mieux vaut un oubli d’arrosage qu’un terreau froid et humide.',
    bySymptom: {
      'yellow-leaves':
        'Des feuilles charnues jaunies et translucides trahissent un arrosage trop fréquent.',
      'spots-burns':
        'Évitez de mouiller le feuillage et les fleurs : les gouttes provoquent vite oïdium et taches.',
      'leaf-drop-slow':
        'Pour refleurir, le Kalanchoé a besoin de beaucoup de lumière le jour et de nuits plus longues en automne.',
    },
  },
  anthurium: {
    default:
      'Ses racines d’aroïde veulent un substrat très aéré (écorces + perlite) et une hygrométrie stable.',
    bySymptom: {
      'yellow-leaves':
        'Vérifiez que la réserve d’eau ne sature pas en continu un terreau trop compact.',
      'brown-tips':
        'Le velours de l’Anthurium marque vite près d’un radiateur : maintenez 55–65 % d’humidité et eau douce.',
      'spots-burns':
        'Ne brumisez pas directement les feuilles veloutées : préférez un plateau de billes humides.',
    },
  },
  philodendron: {
    default:
      'Le Philodendron se remet vite d’une erreur : une taille sous un nœud relance des pousses denses.',
    bySymptom: {
      'yellow-leaves':
        'Si plusieurs feuilles jaunissent vite, vérifiez le drainage au fond du pot.',
      'leaf-drop-slow':
        'Si les nouvelles feuilles perdent leurs panachures claires, rapprochez-le d’une lumière vive indirecte.',
    },
  },
  monstera: {
    default:
      'Les grandes feuilles de Monstera aiment être dépoussiérées et bien éclairées (sans soleil brûlant).',
    bySymptom: {
      'yellow-leaves':
        'Un terreau trop dense qui reste mouillé au fond du grand pot fait jaunir les feuilles basses.',
      'leaf-drop-slow':
        'Absence de découpes (fenestrations) = besoin d’une lumière indirecte plus vive et d’un tuteur.',
      'pests-webs':
        'Les thrips adorent le revers des feuilles de Monstera : inspectez les petites taches argentées.',
    },
  },
  pothos: {
    default:
      'Le Pothos s’affaisse légèrement dès qu’il a soif : c’est son meilleur signal naturel.',
    bySymptom: {
      'yellow-leaves':
        'Quelques feuilles jaunes à la base d’une longue liane arrivent avec l’âge ; trop d’eau les multiplie.',
      'drooping-curling':
        'S’il est sec, le Pothos se redresse en quelques heures après un bon arrosage.',
    },
  },
  ficus: {
    default:
      'Le Ficus déteste les changements brusques de place, les courants d’air froid et les pieds dans l’eau.',
    bySymptom: {
      'leaf-drop-slow':
        'Chute brutale de feuilles vertes = stress de courant d’air ou déménagement récent. Stabilisez sa place.',
      'yellow-leaves':
        'Laissez bien sécher 3 cm de terreau avant d’arroser, surtout en hiver.',
      'pests-webs':
        'Surveillez les cochenilles collées le long des nervures et pétioles.',
    },
  },
  calathea: {
    default:
      'Très sensible à la qualité de l’eau et à l’air sec : eau filtrée et lumière tamisée sont clés.',
    bySymptom: {
      'brown-tips':
        'Eau calcaire + air sec sont les deux causes majeures chez les Calathea.',
      'drooping-curling':
        'Feuilles enroulées = terreau trop sec ou coup de chaud. Réhydratez par bassinage doux.',
      'pests-webs':
        'Les araignées rouges apprécient le revers des Calathea en air sec : nettoyez recto/verso à l’eau tiède.',
    },
  },
  pilea: {
    default:
      'Le Pilea s’oriente vite vers la fenêtre : un quart de tour hebdomadaire garde sa silhouette équilibrée.',
    bySymptom: {
      'yellow-leaves':
        'Une ou deux vieilles feuilles basses qui jaunissent forment naturellement son petit tronc.',
      'drooping-curling':
        'Feuilles en cuillère (bombées) = trop de chaleur ou lumière trop forte ; plates et molles = soif.',
    },
  },
  spathiphyllum: {
    default:
      'La Fleur de lune abaisse spectaculairement ses feuilles dès qu’elle a soif et se relève vite après arrosage.',
    bySymptom: {
      'drooping-curling':
        'Si le terreau est sec, un bon arrosage ou bassinage la redresse en quelques heures.',
      'brown-tips':
        'Limitez le calcaire et éloignez-la des courants d’air chauds.',
      'leaf-drop-slow':
        'Moins de spathes blanches ? Offrez-lui un peu plus de lumière indirecte et coupez les fleurs vertes.',
    },
  },
  aloe: {
    default:
      'Un pot en terre cuite et un substrat très minéral évitent 90 % des soucis sur l’Aloès.',
    bySymptom: {
      'drooping-curling':
        'Feuilles fines et creusées = soif ; feuilles molles et brunes à la base = pourriture par excès d’eau.',
      'spots-burns':
        'Des reflets brun-rouge au soleil direct sont un coup de stress lumineux réversible en le reculant légèrement.',
    },
  },
  fougere: {
    default:
      'La Fougère ne supporte pas le dessèchement complet de la motte ni l’air brûlant d’un radiateur.',
    bySymptom: {
      'brown-tips':
        'Posez le pot sur un lit de billes d’argile humides (sans contact direct avec l’eau) pour monter l’humidité.',
      'leaf-drop-slow':
        'Coupez à la base les frondes sèches : le cœur repartira vite dès que la motte reste fraîche.',
    },
  },
  cactus: {
    default:
      'Un cactus craint surtout l’arrosage hivernal sur un terreau froid et trop organique.',
    bySymptom: {
      'yellow-leaves':
        'Base jaune ou molle = pourriture racinaire. Stoppez l’eau et rempotez en substrat minéral sec.',
      'spots-burns':
        'Au printemps, réhabituez le cactus au soleil direct sur 10 jours pour éviter les coups de soleil.',
      'pests-webs':
        'Les cochenilles farineuses se nichent entre les côtes : retirez-les au coton-tige imbibé d’alcool dilué.',
    },
  },
  orchidee: {
    default:
      'Chez le Phalaenopsis, la couleur des racines dicte l’arrosage : vertes = OK, gris-argenté = bain 10 min.',
    bySymptom: {
      'yellow-leaves':
        'Si une feuille jaunit à partir du cœur, vérifiez qu’aucune goutte n’a stagné dans la rosette centrale.',
      'drooping-curling':
        'Feuilles ridées malgré arrosages = racines abîmées dans des écorces décomposées. Rempotez en écorces neuves.',
      'leaf-drop-slow':
        'Un léger écart de température jour/nuit (3–4 °C) aide à déclencher une nouvelle hampe florale.',
    },
  },
  palm: {
    default:
      'Les palmiers d’intérieur préfèrent des arrosages réguliers sans excès et une bonne surveillance anti-acariens.',
    bySymptom: {
      'brown-tips':
        'Coupez uniquement la pointe sèche en suivant la forme de la palme ; privilégiez une eau peu calcaire.',
      'pests-webs':
        'Très prisé des araignées rouges en hiver : douchez les palmes à l’eau tiède dès les premiers fils.',
    },
  },
  dracaena: {
    default:
      'Le Dracaena tolère très bien l’air sec mais craint les excès d’eau et le fluor du robinet.',
    bySymptom: {
      'brown-tips':
        'Laissez reposer l’eau du robinet 24 h ou utilisez de l’eau filtrée pour éviter les pointes brunes.',
      'yellow-leaves':
        'La chute lente des feuilles les plus basses dénude naturellement le tronc ; stoppez l’excès d’eau si c’est rapide.',
    },
  },
  sansevieria: {
    default:
      'La Sansevière préfère la sécheresse à l’humidité : n’arrosez que lorsque le pot est sec jusqu’au fond.',
    bySymptom: {
      'yellow-leaves':
        'Base molle ou jaune = excès d’eau. Déterrez, coupez les racines molles et rempotez en substrat minéral sec.',
    },
  },
  oxalis: {
    default:
      'L’Oxalis replie naturellement ses feuilles le soir (nyctinastie) et peut marquer une pause en hiver.',
    bySymptom: {
      'leaf-drop-slow':
        'S’il entre en dormance, réduisez l’arrosage quelques semaines : ses petits bulbes repartiront au printemps.',
    },
  },
  dieffenbachia: {
    default:
      'Le Dieffenbachia aime la lumière vive sans soleil direct et un terreau qui sèche sur 2–3 cm.',
    bySymptom: {
      'yellow-leaves':
        'Feuilles basses jaunes sur terreau humide = arrosages trop rapprochés ou courant d’air froid.',
    },
  },
  asparagus: {
    default:
      'L’Asparagus plumeux aime une atmosphère douce et une motte légèrement fraîche sans excès.',
    bySymptom: {
      'yellow-leaves':
        'Rameaux qui jaunissent = air trop sec ou coup de sec. Coupez à la base et éloignez des radiateurs.',
    },
  },
  sophora: {
    default:
      'Le Sophora « Little Baby » demande une lumière douce et un terreau qui ne sèche jamais complètement.',
    bySymptom: {
      'leaf-drop-slow':
        'Ses petites folioles tombent vite en cas d’oubli d’arrosage : faites un bassinage doux pour réhydrater.',
    },
  },
  chlorophytum: {
    default:
      'La Plante araignée est très robuste ; utilisez de l’eau reposée ou filtrée pour garder des pointes vertes.',
  },
  alocasia: {
    default:
      'L’Alocasia adore la lumière vive indirecte, la chaleur douce et un substrat très aéré.',
    bySymptom: {
      'pests-webs':
        'Inspectez souvent le revers des feuilles : l’Alocasia attire vite les araignées rouges en hiver.',
    },
  },
  begonia: {
    default:
      'Le Bégonia Maculata apprécie la lumière vive indirecte sans jamais mouiller ses feuilles.',
    bySymptom: {
      'spots-burns':
        'Évitez toute brumisation sur le feuillage : l’eau stagnante favorise l’oïdium.',
    },
  },
  ceropegia: {
    default:
      'La Chaîne de cœurs stocke l’eau dans ses tubercules : attendez que le terreau soit bien sec.',
  },
  strelitzia: {
    default:
      'L’Oiseau de paradis a besoin de beaucoup de lumière vive et d’arrosages généreux au printemps-été.',
  },
  crassula: {
    default:
      'L’Arbre de jade aime le plein soleil derrière une vitre et un séchage complet entre deux arrosages.',
  },
  peperomia: {
    default:
      'Le Peperomia a des racines fines et des feuilles charnues : arrosez peu et préférez le bassinage.',
  },
  generic: {
    default:
      'Fiez-vous toujours au toucher du terreau et au poids du pot avant d’arroser, et inspectez le revers des feuilles.',
  },
}

export function getSosOutcome(
  symptom: SosSymptom,
  soilState: SoilState | null,
): SosOutcome | null {
  if (symptom.soilBranch) {
    if (!soilState) return null
    return symptom.soilBranch[soilState]
  }
  return symptom.result ?? null
}

export function getSpeciesSosNote(
  symptomId: SosSymptomId,
  artworkKey: ArtworkKey,
): string {
  const entry = SPECIES_SOS_NOTES[artworkKey] ?? SPECIES_SOS_NOTES.generic
  return entry.bySymptom?.[symptomId] ?? entry.default
}
