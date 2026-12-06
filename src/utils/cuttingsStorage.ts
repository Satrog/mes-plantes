import type { ArtworkKey } from '../types/models'
import type { CuttingMethod } from '../data/propagationGuides'

const CUTTINGS_STORAGE_KEY = 'mes-plantes:cuttings:v1'
const CUTTINGS_EVENT_NAME = 'mes-plantes:cuttings-changed'

export type CuttingStage = 'cut' | 'rooting' | 'ready' | 'potted'

export interface CuttingRecord {
  id: string
  speciesKey: ArtworkKey
  motherPlantId: string | null
  motherPlantName: string
  label: string
  method: CuttingMethod
  stage: CuttingStage
  startedAt: string
  lastWaterChangeAt: string | null
  location: string
  notes: string
  promotedToHerbier: boolean
}

export const CUTTING_STAGE_META: {
  key: CuttingStage
  label: string
  shortLabel: string
}[] = [
  { key: 'cut', label: 'Prélevée', shortLabel: '1. Coupée' },
  { key: 'rooting', label: 'Enracinement', shortLabel: '2. Racines' },
  { key: 'ready', label: 'Prête à empoter (3–5 cm)', shortLabel: '3. Prête' },
  { key: 'potted', label: 'Empotée ✓', shortLabel: '4. Empotée' },
]

export function readCuttings(): CuttingRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(CUTTINGS_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CuttingRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CuttingRecord).id === 'string' &&
        typeof (item as CuttingRecord).label === 'string',
    )
  } catch {
    return []
  }
}

export function writeCuttings(records: CuttingRecord[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CUTTINGS_STORAGE_KEY, JSON.stringify(records))
    window.dispatchEvent(new CustomEvent(CUTTINGS_EVENT_NAME))
  } catch {
    // Ignore storage errors
  }
}

export function subscribeCuttings(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onChange = () => listener()
  window.addEventListener(CUTTINGS_EVENT_NAME, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CUTTINGS_EVENT_NAME, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/**
 * Generates a clean numbered name when adding another copy of an existing species/plant,
 * e.g. "Pilea" -> "Pilea #2", "Pilea #2" -> "Pilea #3".
 */
export function buildNextCopyName(
  baseName: string,
  existingNames: string[],
): string {
  const cleanBase = baseName.replace(/\s+#\d+$/, '').trim() || 'Plante'
  const lowerSet = new Set(existingNames.map((n) => n.trim().toLowerCase()))
  if (!lowerSet.has(cleanBase.toLowerCase())) return cleanBase

  let index = 2
  while (lowerSet.has(`${cleanBase} #${index}`.toLowerCase()) && index < 99) {
    index += 1
  }
  return `${cleanBase} #${index}`
}
