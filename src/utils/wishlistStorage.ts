import type { ArtworkKey } from '../types/models'

const WISHLIST_STORAGE_KEY = 'mes-plantes:wishlist:v1'

export type WishlistSpeciesKey = Exclude<ArtworkKey, 'generic'>

export function readWishlist(): WishlistSpeciesKey[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is WishlistSpeciesKey =>
        typeof item === 'string' && item !== 'generic',
    )
  } catch {
    return []
  }
}

export function writeWishlist(keys: WishlistSpeciesKey[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(keys))
  } catch {
    // Ignore private mode / quota errors
  }
}
