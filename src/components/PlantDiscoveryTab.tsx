import {
  Droplets,
  PawPrint,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import type { Plant } from '../types/models'
import {
  getRecommendedSpecies,
  type DiscoveryFilter,
  type PlantSuggestion,
} from '../utils/plantDiscovery'
import { BotanicalLeafArtwork } from './BotanicalArtwork'

interface PlantDiscoveryTabProps {
  plants: Plant[]
  onQuickAddSuggestion?: (suggestion: PlantSuggestion) => void | Promise<void>
}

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
  const [filter, setFilter] = useState<DiscoveryFilter>('all')
  const [addingKey, setAddingKey] = useState<string | null>(null)

  const suggestions = useMemo(
    () => getRecommendedSpecies(plants, filter),
    [plants, filter],
  )

  const handleQuickAdd = async (item: PlantSuggestion) => {
    if (!onQuickAddSuggestion || addingKey === item.key) return
    setAddingKey(item.key)
    try {
      await onQuickAddSuggestion(item)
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
            Sélectionnées pour compléter votre herbier actuel (les espèces déjà
            présentes sont masquées automatiquement).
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
      </div>

      {suggestions.length === 0 ? (
        <div className="empty-state">
          <h3>Vous avez déjà toutes ces espèces !</h3>
          <p>
            Essayez un autre filtre ou ajoutez une plante personnalisée dans
            votre herbier.
          </p>
        </div>
      ) : (
        <div className="discovery-grid">
          {suggestions.map((item) => {
            const isAdding = addingKey === item.key
            return (
              <article key={item.key} className="card discovery-card">
                <div className="discovery-card-top">
                  <div className="discovery-art" aria-hidden="true">
                    <BotanicalLeafArtwork kind={item.key} size={62} />
                  </div>
                  <div className="discovery-titles">
                    <div className="discovery-name-row">
                      <h3 className="discovery-name">{item.label}</h3>
                      <span className="chip chip-week">
                        {item.origin.vibeTag}
                      </span>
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
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
})
