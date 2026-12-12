import {
  Droplets,
  Heart,
  PawPrint,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { memo, useDeferredValue, useEffect, useMemo, useState } from 'react'
import type { Plant } from '../types/models'
import {
  getRecommendedSpecies,
  type DiscoveryFilter,
  type PlantSuggestion,
} from '../utils/plantDiscovery'
import {
  readWishlist,
  subscribeWishlist,
  writeWishlist,
  type WishlistSpeciesKey,
} from '../utils/wishlistStorage'
import { BotanicalLeafArtwork } from './BotanicalArtwork'

interface PlantDiscoveryTabProps {
  plants: Plant[]
  initialSearchQuery?: string
  onQuickAddSuggestion?: (suggestion: PlantSuggestion) => void | Promise<void>
  onNotify?: (message: string) => void
}

type DiscoveryTabFilter = DiscoveryFilter | 'wishlist'

const DISCOVERY_FILTERS: { key: DiscoveryFilter; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'low_light', label: 'Peu de lumière' },
  { key: 'retombante', label: 'Retombantes' },
  { key: 'graphique', label: 'Graphiques' },
  { key: 'structurante', label: 'Grandes' },
  { key: 'succulente', label: 'Succulentes' },
  { key: 'fleurie', label: 'Fleuries & fougères' },
]

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export const PlantDiscoveryTab = memo(function PlantDiscoveryTab({
  plants,
  initialSearchQuery,
  onQuickAddSuggestion,
  onNotify,
}: PlantDiscoveryTabProps) {
  const [filter, setFilter] = useState<DiscoveryTabFilter>('all')
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery ?? '')
  const deferredSearch = useDeferredValue(searchQuery)
  const [includeOwned, setIncludeOwned] = useState(false)
  const [addingKey, setAddingKey] = useState<string | null>(null)
  const [wishlist, setWishlist] = useState<WishlistSpeciesKey[]>(() =>
    readWishlist(),
  )

  useEffect(() => {
    if (initialSearchQuery !== undefined) {
      setSearchQuery(initialSearchQuery)
      if (initialSearchQuery.trim()) {
        setFilter('all')
        setIncludeOwned(true)
      }
    }
  }, [initialSearchQuery])

  useEffect(() => {
    return subscribeWishlist(() => {
      setWishlist(readWishlist())
    })
  }, [])

  const allSuggestions = useMemo(
    () => getRecommendedSpecies(plants, 'all', includeOwned),
    [plants, includeOwned],
  )

  const wishlistSet = useMemo(() => new Set(wishlist), [wishlist])

  const wishedItems = useMemo(
    () => allSuggestions.filter((item) => wishlistSet.has(item.key)),
    [allSuggestions, wishlistSet],
  )
  const wishedCount = wishedItems.length

  const suggestions = useMemo(() => {
    const base =
      filter === 'wishlist'
        ? wishedItems
        : getRecommendedSpecies(plants, filter, includeOwned)

    const q = normalizeSearch(deferredSearch)
    if (!q) return base
    return base.filter((item) => {
      const haystack = normalizeSearch(
        `${item.label} ${item.botanicalName} ${item.origin.vibeTag} ${item.origin.regionTag} ${item.reason}`,
      )
      return haystack.includes(q)
    })
  }, [wishedItems, plants, filter, includeOwned, deferredSearch])

  const toggleWishlist = (key: WishlistSpeciesKey) => {
    setWishlist((prev) => {
      const next = prev.includes(key)
        ? prev.filter((k) => k !== key)
        : [...prev, key]
      writeWishlist(next)
      return next
    })
  }

  const handleShareWishlist = async () => {
    if (wishedItems.length === 0) return
    const lines = [
      '🌿 Ma liste d’envies de plantes d’intérieur :',
      ...wishedItems.map(
        (item) =>
          `• ${item.label} (${item.botanicalName}) — ${item.guide.lightBadge}`,
      ),
    ]
    const text = lines.join('\n')
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: 'Ma liste d’envies — Mes plantes',
          text,
        })
        return
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
    }
    try {
      await navigator.clipboard?.writeText(text)
      onNotify?.('Liste d’envies copiée, prête à partager !')
    } catch {
      onNotify?.('Impossible de copier automatiquement.')
    }
  }

  const handleQuickAdd = async (item: PlantSuggestion) => {
    if (!onQuickAddSuggestion || addingKey === item.key) return
    setAddingKey(item.key)
    try {
      await onQuickAddSuggestion(item)
      setWishlist((prev) => {
        if (!prev.includes(item.key)) return prev
        const next = prev.filter((k) => k !== item.key)
        writeWishlist(next)
        return next
      })
    } finally {
      setAddingKey((prev) => (prev === item.key ? null : prev))
    }
  }

  return (
    <section
      className="discovery-shell"
      aria-labelledby="discovery-heading"
    >
      <h2 id="discovery-heading" className="sr-only">
        Catalogue des plantes d’intérieur ({suggestions.length})
      </h2>

      <div className="search-wrap" style={{ marginBottom: 4 }}>
        <Search size={16} className="search-icon" aria-hidden="true" />
        <input
          type="search"
          className="input search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher parmi les plantes d’intérieur (nom, style, origine)…"
          aria-label="Rechercher une plante d’intérieur à découvrir"
        />
        {searchQuery ? (
          <button
            type="button"
            className="search-clear"
            onClick={() => setSearchQuery('')}
            aria-label="Effacer la recherche"
          >
            <X size={15} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div
        className="filter-row"
        role="group"
        aria-label="Filtrer les suggestions de plantes"
      >
        {DISCOVERY_FILTERS.map((item) => {
          const active = item.key === filter
          return (
            <button
              key={item.key}
              type="button"
              className={`filter-pill ${active ? 'active' : ''}`}
              aria-pressed={active}
              title={`Filtrer par : ${item.label}`}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
            </button>
          )
        })}
        <button
          type="button"
          className={`filter-pill filter-pill-wishlist ${filter === 'wishlist' ? 'active' : ''}`}
          aria-pressed={filter === 'wishlist'}
          title="Afficher uniquement les plantes que vous avez mises en favori"
          onClick={() => setFilter('wishlist')}
        >
          <span className="btn-emoji" aria-hidden="true">
            ❤️
          </span>
          Mes envies{wishedCount > 0 ? ` (${wishedCount})` : ''}
        </button>
        <button
          type="button"
          className={`filter-pill ${includeOwned ? 'active' : ''}`}
          aria-pressed={includeOwned}
          title="Afficher aussi les espèces déjà présentes dans votre herbier pour ajouter un autre exemplaire"
          onClick={() => setIncludeOwned((prev) => !prev)}
        >
          <span className="btn-emoji" aria-hidden="true">
            🌿
          </span>
          Inclure mes espèces
        </button>
        {filter === 'wishlist' && wishedCount > 0 ? (
          <button
            type="button"
            className="filter-pill filter-pill-share"
            title="Partager ou copier votre liste d’envies (WhatsApp, SMS…)"
            onClick={() => void handleShareWishlist()}
          >
            <span className="btn-emoji" aria-hidden="true">
              📤
            </span>
            Partager ma liste d’envies
          </button>
        ) : null}
      </div>

      {suggestions.length === 0 ? (
        <div className="empty-state">
          <h3>
            {filter === 'wishlist'
              ? 'Liste d’envies vide'
              : searchQuery.trim()
                ? 'Aucune plante trouvée'
                : 'Tout est déjà dans votre herbier'}
          </h3>
        </div>
      ) : (
        <div className="discovery-grid">
          {suggestions.map((item) => {
            const isAdding = addingKey === item.key
            const isWished = wishlistSet.has(item.key)
            return (
              <article key={item.key} className="card discovery-card">
                <div className="discovery-card-top">
                  <div className="discovery-art" aria-hidden="true">
                    <BotanicalLeafArtwork kind={item.artworkKey} size={62} />
                  </div>
                  <div className="discovery-titles">
                    <div className="discovery-name-row">
                      <h3 className="discovery-name">{item.label}</h3>
                      {item.ownedCount > 0 ? (
                        <span className="chip chip-week">
                          Déjà ×{item.ownedCount}
                        </span>
                      ) : (
                        <span className="chip chip-week">
                          {item.origin.vibeTag}
                        </span>
                      )}
                    </div>
                    <p className="discovery-latin">{item.botanicalName}</p>
                    {item.guide.petFriendly ? (
                      <div className="discovery-badges">
                        <span className="chip chip-green">
                          <PawPrint size={11} aria-hidden="true" />
                          Pet-friendly
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>

                <p className="discovery-reason">{item.reason}</p>

                <div className="discovery-specs">
                  <span>
                    <Sun size={12} aria-hidden="true" />
                    {item.guide.lightBadge}
                  </span>
                  <span>
                    <Droplets size={12} aria-hidden="true" />
                    {item.guide.wateringPace} · {item.guide.soilDryCue}
                  </span>
                </div>

                <div className="discovery-card-actions">
                  <button
                    type="button"
                    className={`icon-btn discovery-wish-btn ${isWished ? 'is-wished' : ''}`}
                    aria-pressed={isWished}
                    aria-label={
                      isWished
                        ? `Retirer ${item.label} de mes envies`
                        : `Ajouter ${item.label} à mes envies`
                    }
                    title={
                      isWished ? 'Retirer de mes envies' : 'Garder en envie'
                    }
                    onClick={() => toggleWishlist(item.key)}
                  >
                    <Heart
                      size={17}
                      aria-hidden="true"
                      fill={isWished ? 'currentColor' : 'none'}
                    />
                  </button>
                  {onQuickAddSuggestion ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm discovery-add-btn"
                      disabled={isAdding}
                      aria-label={`Ajouter ${item.label} à mon herbier`}
                      title={`Créer directement une fiche ${item.label} pré-remplie dans votre herbier`}
                      onClick={() => void handleQuickAdd(item)}
                    >
                      <span className="btn-emoji" aria-hidden="true">
                        ➕
                      </span>
                      {isAdding ? 'Ajout en cours…' : 'Ajouter à mon herbier'}
                    </button>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
})
