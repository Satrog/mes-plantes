export const ARTWORK_KEYS = [
  'zz',
  'maranta',
  'kalanchoe',
  'anthurium',
  'philodendron',
  'monstera',
  'pothos',
  'ficus',
  'calathea',
  'pilea',
  'spathiphyllum',
  'aloe',
  'fougere',
  'cactus',
  'orchidee',
  'palm',
  'dracaena',
  'sansevieria',
  'oxalis',
  'dieffenbachia',
  'asparagus',
  'sophora',
  'chlorophytum',
  'alocasia',
  'begonia',
  'ceropegia',
  'strelitzia',
  'crassula',
  'peperomia',
  'generic',
] as const

export type ArtworkKey = (typeof ARTWORK_KEYS)[number]

const ARTWORK_KEY_SET: ReadonlySet<string> = new Set(ARTWORK_KEYS)

export function isArtworkKey(value: unknown): value is ArtworkKey {
  return typeof value === 'string' && ARTWORK_KEY_SET.has(value)
}

export type WateringMode = 'classic' | 'reservoir'

export interface Plant {
  id: string
  name: string
  nickname?: string
  botanicalName: string
  photoId: string | null
  illustrationKey?: ArtworkKey | null
  location: string
  lightNeeds: string
  wateringCriteria: string
  wateringMode: WateringMode
  checkIntervalDays: number | null
  potDiameterCm: number | null
  notes: string
  nextCheckDate: string | null // YYYY-MM-DD in Europe/Paris
  lastWateredDate: string | null // YYYY-MM-DD in Europe/Paris
  lastReservoirFillDate: string | null // YYYY-MM-DD in Europe/Paris
  lastCheckedDate: string | null // YYYY-MM-DD in Europe/Paris
  archived: boolean
  isStarterGuide?: boolean
  createdAt: string
  updatedAt: string
}

export type PlantEventType = 'watered' | 'soil_humid' | 'reservoir_filled' | 'repotted'

export interface PlantEvent {
  id: string
  plantId: string
  type: PlantEventType
  date: string // YYYY-MM-DD in Europe/Paris
  createdAt: string
  postponedDays?: number
  nextCheckDateAfter?: string | null
  note?: string
  repottingPlanId?: string
  newPotDiameterCm?: number | null
}

export interface PhotoRecord {
  id: string
  blob: Blob
  mimeType: string
  updatedAt: string
}

export type PotCategory = 'grow_pot' | 'cache_pot' | 'saucer'
export type PotItemStatus = 'to_buy' | 'available' | 'used'

export interface PotItem {
  id: string
  category: PotCategory
  diameterCm: number | null
  quantity: number
  status: PotItemStatus
  plantId: string | null
  notes: string
  usedByRepottingId?: string | null
  createdAt: string
  updatedAt: string
}

export type RepottingStatus = 'to_prepare' | 'ready' | 'done'

export interface RepottingPlan {
  id: string
  plantId: string
  currentPotInfo: string
  targetDiameterCm: number | null
  neededItemsNote: string
  linkedItemIds: string[]
  plannedDate: string | null // YYYY-MM-DD
  completedDate: string | null // YYYY-MM-DD
  status: RepottingStatus
  notes: string
  createdAt: string
  updatedAt: string
}

export interface UndoSnapshot {
  label: string
  plantBefore: Plant
  addedEventId: string
}

export interface ExportedPhoto {
  id: string
  mimeType: string
  dataUrl: string
  updatedAt: string
}

export interface BackupPayload {
  app: 'mes-plantes'
  schemaVersion: 1
  exportedAt: string
  plants: Plant[]
  events: PlantEvent[]
  potItems: PotItem[]
  repottings: RepottingPlan[]
  photos: ExportedPhoto[]
}

export type ActiveTab = 'today' | 'plants' | 'discover' | 'origins'
