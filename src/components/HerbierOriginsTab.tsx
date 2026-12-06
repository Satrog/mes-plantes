import {
  ChevronRight,
  Compass,
  Globe2,
  MapPin,
  Scissors,
  Sprout,
  Trees,
} from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import {
  getOriginForArtwork,
  type ContinentKey,
  type PlantOriginProfile,
} from '../data/plantOrigins'
import type { ArtworkKey, Plant } from '../types/models'
import { PlantAvatar } from './PlantAvatar'
import { WorldOriginsMap } from './WorldOriginsMap'

interface HerbierOriginsTabProps {
  plants: Plant[]
  photoUrls: Record<string, string>
  onSelectPlant: (plant: Plant) => void
}

interface OriginSpeciesGroup {
  groupKey: string
  artwork: ArtworkKey
  origin: PlantOriginProfile
  plants: Plant[]
}

export const HerbierOriginsTab = memo(function HerbierOriginsTab({
  plants,
  photoUrls,
  onSelectPlant,
}: HerbierOriginsTabProps) {
  const [selectedContinent, setSelectedContinent] = useState<
    ContinentKey | 'all'
  >('all')

  const activePlants = useMemo(
    () => plants.filter((p) => !p.archived),
    [plants],
  )

  // Group multiple copies of the same species (e.g. 2 Pileas) into one Origins card
  // while keeping generic/unclassified plants individual.
  const groups = useMemo<OriginSpeciesGroup[]>(() => {
    const map = new Map<string, OriginSpeciesGroup>()
    for (const plant of activePlants) {
      const artwork = getArtworkKeyForPlant(plant)
      const origin = getOriginForArtwork(artwork)
      const groupKey = artwork === 'generic' ? `generic:${plant.id}` : artwork
      const existing = map.get(groupKey)
      if (existing) {
        existing.plants.push(plant)
      } else {
        map.set(groupKey, {
          groupKey,
          artwork,
          origin,
          plants: [plant],
        })
      }
    }
    return Array.from(map.values())
  }, [activePlants])

  const { continents, continentCountsMap } = useMemo(() => {
    const counts = new Map<ContinentKey, number>()
    for (const group of groups) {
      counts.set(
        group.origin.continent,
        (counts.get(group.origin.continent) ?? 0) + group.plants.length,
      )
    }
    return {
      continents: Array.from(counts.entries()).sort((a, b) => b[1] - a[1]),
      continentCountsMap: counts,
    }
  }, [groups])

  const effectiveContinent =
    selectedContinent !== 'all' &&
    !continents.some(([c]) => c === selectedContinent)
      ? 'all'
      : selectedContinent

  const visibleGroups = useMemo(
    () =>
      effectiveContinent === 'all'
        ? groups
        : groups.filter((g) => g.origin.continent === effectiveContinent),
    [groups, effectiveContinent],
  )

  if (activePlants.length === 0) {
    return (
      <div className="empty-state">
        <h2>Aucune plante dans votre herbier</h2>
        <p>
          Ajoutez vos premières plantes pour découvrir leurs origines, leurs
          biotopes naturels et leurs anecdotes botaniques.
        </p>
      </div>
    )
  }

  return (
    <section className="origins-shell" aria-labelledby="origins-heading">
      <div className="origins-hero">
        <span className="origins-hero-icon" aria-hidden="true">
          <Globe2 size={20} />
        </span>
        <div>
          <h2 id="origins-heading" className="origins-hero-title">
            Carnet de voyage de votre herbier
          </h2>
          <p className="origins-hero-sub">
            Vos {activePlants.length} plante
            {activePlants.length > 1 ? 's' : ''} ({groups.length} espèce
            {groups.length > 1 ? 's' : ''}) viennent de{' '}
            <strong>
              {continents.length} grande{continents.length > 1 ? 's' : ''} région
              {continents.length > 1 ? 's' : ''}
            </strong>{' '}
            du monde.
          </p>
        </div>
      </div>

      <WorldOriginsMap
        continentCounts={continentCountsMap}
        selectedContinent={effectiveContinent}
        onSelectContinent={setSelectedContinent}
      />

      {continents.length > 1 ? (
        <div
          className="filter-row"
          role="group"
          aria-label="Filtrer par région d’origine"
        >
          <button
            type="button"
            className={`filter-pill ${effectiveContinent === 'all' ? 'active' : ''}`}
            aria-pressed={effectiveContinent === 'all'}
            onClick={() => setSelectedContinent('all')}
          >
            Toutes ({activePlants.length})
          </button>
          {continents.map(([continent, count]) => (
            <button
              key={continent}
              type="button"
              className={`filter-pill ${effectiveContinent === continent ? 'active' : ''}`}
              aria-pressed={effectiveContinent === continent}
              onClick={() => setSelectedContinent(continent)}
            >
              {continent} ({count})
            </button>
          ))}
        </div>
      ) : null}

      <div className="origins-grid">
        {visibleGroups.map(({ groupKey, artwork, origin, plants: copies }) => {
          const primaryPlant = copies[0]
          const photoUrl = primaryPlant.photoId
            ? (photoUrls[primaryPlant.photoId] ?? null)
            : null
          const isMulti = copies.length > 1

          return (
            <article key={groupKey} className="card origin-card">
              <div className="origin-card-head">
                <PlantAvatar
                  photoUrl={photoUrl}
                  name={primaryPlant.name}
                  artwork={artwork}
                  size={52}
                />
                <div className="origin-card-titles">
                  <div className="origin-card-name-row">
                    <h3 className="origin-card-name">{primaryPlant.name}</h3>
                    {isMulti ? (
                      <span className="chip chip-week">
                        ×{copies.length} exemplaires
                      </span>
                    ) : null}
                    <span className="chip chip-green">{origin.vibeTag}</span>
                  </div>
                  {primaryPlant.botanicalName ? (
                    <p className="origin-card-latin">
                      {primaryPlant.botanicalName}
                    </p>
                  ) : null}
                  <div className="origin-card-badges">
                    <span className="origin-region-pill">
                      <Compass size={12} aria-hidden="true" />
                      {origin.regionTag}
                    </span>
                    {!isMulti && primaryPlant.location ? (
                      <span className="origin-room-pill">
                        <MapPin size={11} aria-hidden="true" />
                        {primaryPlant.location}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="origin-story-block">
                <p className="origin-habitat">
                  <Trees size={13} aria-hidden="true" />
                  <span>
                    <strong>Biotope :</strong> {origin.naturalHabitat}
                  </span>
                </p>
                <p className="origin-story">{origin.originStory}</p>
              </div>

              <div className="origin-facts-row">
                <span className="origin-fact">
                  <Sprout size={12} aria-hidden="true" />
                  Croissance : {origin.growthPace} · {origin.matureSize}
                </span>
                <span className="origin-fact">
                  <Scissors size={12} aria-hidden="true" />
                  {origin.propagationTip}
                </span>
              </div>

              {isMulti ? (
                <div className="origin-copies-row">
                  {copies.map((copy) => (
                    <button
                      key={copy.id}
                      type="button"
                      className="origin-open-btn origin-copy-btn"
                      aria-label={`Ouvrir la fiche de ${copy.name}`}
                      onClick={() => onSelectPlant(copy)}
                    >
                      <span>
                        {copy.name}
                        {copy.location ? ` · ${copy.location}` : ''}
                      </span>
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  className="origin-open-btn"
                  aria-label={`Ouvrir la fiche de ${primaryPlant.name}`}
                  onClick={() => onSelectPlant(primaryPlant)}
                >
                  <span>Ouvrir sa fiche</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
})
