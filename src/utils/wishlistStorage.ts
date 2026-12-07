import type { ArtworkKey } from '../types/models'

const WISHLIST_STORAGE_KEY = 'mes-plantes:wishlist:v1'
const WISHLIST_EVENT_NAME = 'mes-plantes:wishlist-changed'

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
    window.dispatchEvent(new CustomEvent(WISHLIST_EVENT_NAME))
  } catch {
    // Ignore private mode / quota errors
  }
}

export function subscribeWishlist(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onChange = () => listener()
  window.addEventListener(WISHLIST_EVENT_NAME, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(WISHLIST_EVENT_NAME, onChange)
    window.removeEventListener('storage', onChange)
  }
}
