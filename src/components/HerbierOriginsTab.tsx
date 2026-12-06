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
import { getOriginForArtwork, type ContinentKey } from '../data/plantOrigins'
import type { Plant } from '../types/models'
import { PlantAvatar } from './PlantAvatar'
import { WorldOriginsMap } from './WorldOriginsMap'

interface HerbierOriginsTabProps {
  plants: Plant[]
  photoUrls: Record<string, string>
  onSelectPlant: (plant: Plant) => void
}

export const HerbierOriginsTab = memo(function HerbierOriginsTab({
  plants,
  photoUrls,
  onSelectPlant,
}: HerbierOriginsTabProps) {
  const [selectedContinent, setSelectedContinent] = useState<
    ContinentKey | 'all'
  >('all')

  const entries = useMemo(
    () =>
      plants
        .filter((p) => !p.archived)
        .map((plant) => {
          const artwork = getArtworkKeyForPlant(plant)
          const origin = getOriginForArtwork(artwork)
          return { plant, artwork, origin }
        }),
    [plants],
  )

  const { continents, continentCountsMap } = useMemo(() => {
    const counts = new Map<ContinentKey, number>()
    for (const entry of entries) {
      counts.set(
        entry.origin.continent,
        (counts.get(entry.origin.continent) ?? 0) + 1,
      )
    }
    return {
      continents: Array.from(counts.entries()).sort((a, b) => b[1] - a[1]),
      continentCountsMap: counts,
    }
  }, [entries])

  const effectiveContinent =
    selectedContinent !== 'all' &&
    !continents.some(([c]) => c === selectedContinent)
      ? 'all'
      : selectedContinent

  const visibleEntries = useMemo(
    () =>
      effectiveContinent === 'all'
        ? entries
        : entries.filter((e) => e.origin.continent === effectiveContinent),
    [entries, effectiveContinent],
  )

  if (entries.length === 0) {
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
    <section
      className="origins-shell"
      aria-labelledby="origins-heading"
    >
      <div className="origins-hero">
        <span className="origins-hero-icon" aria-hidden="true">
          <Globe2 size={20} />
        </span>
        <div>
          <h2 id="origins-heading" className="origins-hero-title">
            Carnet de voyage de votre herbier
          </h2>
          <p className="origins-hero-sub">
            Vos {entries.length} plante{entries.length > 1 ? 's' : ''} viennent
            de{' '}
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
            Toutes ({entries.length})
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
        {visibleEntries.map(({ plant, artwork, origin }) => {
          const photoUrl = plant.photoId
            ? (photoUrls[plant.photoId] ?? null)
            : null

          return (
            <article key={plant.id} className="card origin-card">
              <div className="origin-card-head">
                <PlantAvatar
                  photoUrl={photoUrl}
                  name={plant.name}
                  artwork={artwork}
                  size={52}
                />
                <div className="origin-card-titles">
                  <div className="origin-card-name-row">
                    <h3 className="origin-card-name">{plant.name}</h3>
                    <span className="chip chip-green">{origin.vibeTag}</span>
                  </div>
                  {plant.botanicalName ? (
                    <p className="origin-card-latin">{plant.botanicalName}</p>
                  ) : null}
                  <div className="origin-card-badges">
                    <span className="origin-region-pill">
                      <Compass size={12} aria-hidden="true" />
                      {origin.regionTag}
                    </span>
                    {plant.location ? (
                      <span className="origin-room-pill">
                        <MapPin size={11} aria-hidden="true" />
                        {plant.location}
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

              <button
                type="button"
                className="origin-open-btn"
                aria-label={`Ouvrir la fiche de ${plant.name}`}
                onClick={() => onSelectPlant(plant)}
              >
                <span>Ouvrir sa fiche</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
})
