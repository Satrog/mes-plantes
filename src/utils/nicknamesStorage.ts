import type { Plant } from '../types/models'

const STORAGE_KEY = 'mes-plantes:nicknames:v1'
const EVENT_NAME = 'mes-plantes:nicknames-changed'

export type PlantNicknamesMap = Record<string, string>

let cachedRaw: string | null = null
let cachedMap: PlantNicknamesMap = {}

export function readNicknames(): PlantNicknamesMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      cachedRaw = null
      cachedMap = {}
      return cachedMap
    }
    if (raw === cachedRaw) return cachedMap
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }
    const clean: PlantNicknamesMap = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof k === 'string' && typeof v === 'string' && v.trim()) {
        clean[k] = v.trim().slice(0, 80)
      }
    }
    cachedRaw = raw
    cachedMap = clean
    return clean
  } catch {
    return {}
  }
}

export function writeNicknames(map: PlantNicknamesMap): void {
  if (typeof window === 'undefined') return
  const clean: PlantNicknamesMap = {}
  for (const [k, v] of Object.entries(map)) {
    const trimmed = v.trim()
    if (k && trimmed) {
      clean[k] = trimmed.slice(0, 80)
    }
  }
  try {
    const raw = JSON.stringify(clean)
    window.localStorage.setItem(STORAGE_KEY, raw)
    cachedRaw = raw
    cachedMap = clean
    window.dispatchEvent(new Event(EVENT_NAME))
  } catch {
    // Ignore quota errors
  }
}

export function setPlantNickname(plantId: string, nickname: string): void {
  const current = { ...readNicknames() }
  const trimmed = nickname.trim().slice(0, 80)
  if (trimmed) {
    current[plantId] = trimmed
  } else {
    delete current[plantId]
  }
  writeNicknames(current)
}

export function getPlantNickname(plant: Pick<Plant, 'id' | 'nickname'>): string {
  const direct = plant.nickname?.trim()
  if (direct) return direct
  return readNicknames()[plant.id] ?? ''
}

export function subscribeNicknames(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener()
  }
  window.addEventListener(EVENT_NAME, listener)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT_NAME, listener)
    window.removeEventListener('storage', onStorage)
  }
}
