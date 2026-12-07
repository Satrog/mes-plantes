import {
  Droplets,
  Heart,
  PawPrint,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react'
import { memo, useEffect, useMemo, useState } from 'react'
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
  onQuickAddSuggestion?: (suggestion: PlantSuggestion) => void | Promise<void>
}

type DiscoveryTabFilter = DiscoveryFilter | 'wishlist'

const DISCOVERY_FILTERS: { key: DiscoveryFilter; label: string }[] = [
  { key: 'all', label: 'Pour vous' },
  { key: 'easy', label: 'Faciles' },
  { key: 'low_light', label: 'Peu de lumière' },
  { key: 'pet_friendly', label: 'Pet-friendly' },
]

export const PlantDiscoveryTab = memo(function PlantDiscoveryTab({
  plants,
  onQuickAddSuggestion,
}: PlantDiscoveryTabProps) {
  const [filter, setFilter] = useState<DiscoveryTabFilter>('all')
  const [includeOwned, setIncludeOwned] = useState(false)
  const [addingKey, setAddingKey] = useState<string | null>(null)
  const [wishlist, setWishlist] = useState<WishlistSpeciesKey[]>(() =>
    readWishlist(),
  )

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

  const wishedCount = useMemo(
    () => allSuggestions.filter((item) => wishlistSet.has(item.key)).length,
    [allSuggestions, wishlistSet],
  )

  const suggestions = useMemo(() => {
    if (filter === 'wishlist') {
      return allSuggestions.filter((item) => wishlistSet.has(item.key))
    }
    return getRecommendedSpecies(plants, filter, includeOwned)
  }, [allSuggestions, plants, filter, wishlistSet, includeOwned])

  const toggleWishlist = (key: WishlistSpeciesKey) => {
    setWishlist((prev) => {
      const next = prev.includes(key)
        ? prev.filter((k) => k !== key)
        : [...prev, key]
      writeWishlist(next)
      return next
    })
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
      <div className="discovery-hero">
        <span className="discovery-hero-icon" aria-hidden="true">
          <Sparkles size={19} />
        </span>
        <div>
          <h2 id="discovery-heading" className="discovery-hero-title">
            Plantes qui pourraient vous plaire
          </h2>
          <p className="discovery-hero-sub">
            Sélectionnées pour compléter votre herbier actuel. Marquez vos coups
            de cœur en envies ou ajoutez-les en 1 tap.
          </p>
        </div>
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
          onClick={() => setFilter('wishlist')}
        >
          <Heart
            size={13}
            aria-hidden="true"
            fill={filter === 'wishlist' || wishedCount > 0 ? 'currentColor' : 'none'}
          />
          Mes envies{wishedCount > 0 ? ` (${wishedCount})` : ''}
        </button>
        <button
          type="button"
          className={`filter-pill ${includeOwned ? 'active' : ''}`}
          aria-pressed={includeOwned}
          onClick={() => setIncludeOwned((prev) => !prev)}
        >
          Inclure mes espèces
        </button>
      </div>

      {suggestions.length === 0 ? (
        <div className="empty-state">
          <h3>
            {filter === 'wishlist'
              ? 'Votre liste d’envies est vide'
              : 'Vous avez déjà toutes ces espèces !'}
          </h3>
          <p>
            {filter === 'wishlist'
              ? 'Touchez le cœur sur une plante qui vous tente pour la garder de côté jusqu’à votre prochaine visite en jardinerie.'
              : 'Activez « Inclure mes espèces » pour ajouter un nouvel exemplaire ou essayez un autre filtre.'}
          </p>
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
                    <BotanicalLeafArtwork kind={item.key} size={62} />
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
                    <div className="discovery-badges">
                      <span className="chip">{item.guide.level}</span>
                      {item.guide.petFriendly ? (
                        <span className="chip chip-green">
                          <PawPrint size={11} aria-hidden="true" />
                          Pet-friendly
                        </span>
                      ) : null}
                    </div>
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
                      onClick={() => void handleQuickAdd(item)}
                    >
                      <Plus size={15} aria-hidden="true" />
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
