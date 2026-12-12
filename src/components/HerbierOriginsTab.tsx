import {
  BookOpen,
  Calendar,
  ChevronRight,
  Compass,
  Droplets,
  Home,
  Lightbulb,
  Sprout,
  Sun,
  Thermometer,
  Trees,
} from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import {
  ATLAS_REGIONS,
  getOriginForArtwork,
  type AtlasRegionKey,
} from '../data/plantOrigins'
import type { Plant } from '../types/models'
import { WorldOriginsMap } from './WorldOriginsMap'

interface HerbierOriginsTabProps {
  plants: Plant[]
  photoUrls?: Record<string, string>
  onSelectPlant: (plant: Plant) => void
  onExploreSpecies?: (speciesName: string) => void
}

function getAtlasRegionForPlant(plant: Plant): AtlasRegionKey | null {
  const artwork = getArtworkKeyForPlant(plant)
  if (artwork === 'fougere') return 'Montagnes humides'
  const origin = getOriginForArtwork(artwork)
  const matched = ATLAS_REGIONS.find(
    (r) => r.continentMatch !== null && r.continentMatch === origin.continent,
  )
  return matched ? matched.key : null
}

export const HerbierOriginsTab = memo(function HerbierOriginsTab({
  plants,
  onSelectPlant,
  onExploreSpecies,
}: HerbierOriginsTabProps) {
  const activePlants = useMemo(
    () => plants.filter((p) => !p.archived),
    [plants],
  )

  const { regionCounts, plantsByRegion, defaultRegion } = useMemo(() => {
    const counts = new Map<AtlasRegionKey, number>()
    const byRegion = new Map<AtlasRegionKey, Plant[]>()

    for (const plant of activePlants) {
      const regionKey = getAtlasRegionForPlant(plant)
      if (!regionKey) continue
      counts.set(regionKey, (counts.get(regionKey) ?? 0) + 1)
      const list = byRegion.get(regionKey) ?? []
      list.push(plant)
      byRegion.set(regionKey, list)
    }

    let best: AtlasRegionKey = 'Amérique tropicale'
    let bestCount = -1
    for (const region of ATLAS_REGIONS) {
      const c = counts.get(region.key) ?? 0
      if (c > bestCount) {
        bestCount = c
        best = region.key
      }
    }

    return {
      regionCounts: counts,
      plantsByRegion: byRegion,
      defaultRegion: best,
    }
  }, [activePlants])

  const [selectedRegion, setSelectedRegion] = useState<AtlasRegionKey>(
    () => defaultRegion,
  )

  const activeRegion =
    ATLAS_REGIONS.find((r) => r.key === selectedRegion) ?? ATLAS_REGIONS[0]
  const userPlantsInRegion = plantsByRegion.get(activeRegion.key) ?? []

  return (
    <section className="origins-shell" aria-labelledby="origins-heading">
      <h2 id="origins-heading" className="sr-only">
        Atlas botanique interactif
      </h2>

      <WorldOriginsMap
        regionCounts={regionCounts}
        selectedRegion={activeRegion.key}
        onSelectRegion={setSelectedRegion}
      />

      <article
        className="card atlas-region-dossier"
        aria-labelledby="atlas-dossier-title"
      >
        <div className="atlas-dossier-head">
          <div>
            <span className="atlas-dossier-kicker">
              <Compass size={13} aria-hidden="true" />
              Dossier de la région
            </span>
            <h3 id="atlas-dossier-title" className="atlas-dossier-title">
              {activeRegion.key}
            </h3>
            <p className="atlas-dossier-sub">{activeRegion.subtitle}</p>
          </div>
          {userPlantsInRegion.length > 0 ? (
            <span className="chip chip-green">
              {userPlantsInRegion.length} plante
              {userPlantsInRegion.length > 1 ? 's' : ''} chez vous
            </span>
          ) : (
            <span className="chip">Région à explorer</span>
          )}
        </div>

        <div
          className="atlas-climate-grid"
          aria-label="Climat naturel de la région"
        >
          <div className="atlas-climate-cell">
            <span className="atlas-climate-label">
              <Thermometer size={13} aria-hidden="true" />
              Température
            </span>
            <span className="atlas-climate-val">
              {activeRegion.climate.temperature}
            </span>
          </div>
          <div className="atlas-climate-cell">
            <span className="atlas-climate-label">
              <Droplets size={13} aria-hidden="true" />
              Hygrométrie
            </span>
            <span className="atlas-climate-val">
              {activeRegion.climate.humidity}
            </span>
          </div>
          <div className="atlas-climate-cell">
            <span className="atlas-climate-label">
              <Sun size={13} aria-hidden="true" />
              Lumière
            </span>
            <span className="atlas-climate-val">{activeRegion.climate.light}</span>
          </div>
          <div className="atlas-climate-cell">
            <span className="atlas-climate-label">
              <Calendar size={13} aria-hidden="true" />
              Saisons
            </span>
            <span className="atlas-climate-val">
              {activeRegion.climate.seasons}
            </span>
          </div>
        </div>

        <div className="atlas-dossier-block">
          <h4 className="atlas-block-heading">
            <Trees size={15} aria-hidden="true" />
            Biotope &amp; sol naturel
          </h4>
          <p className="atlas-block-text">{activeRegion.soilAndBiotope}</p>
        </div>

        <div className="atlas-dossier-block">
          <h4 className="atlas-block-heading">
            <Home size={15} aria-hidden="true" />
            3 règles pratiques en appartement
          </h4>
          <ul className="atlas-rules-list">
            {activeRegion.apartmentRules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>

        <div className="atlas-dossier-block">
          <h4 className="atlas-block-heading">
            <BookOpen size={15} aria-hidden="true" />
            Histoire botanique
          </h4>
          <p className="atlas-block-text">{activeRegion.botanicalHistory}</p>
        </div>

        <div className="atlas-did-you-know">
          <span className="atlas-dyk-label">
            <Lightbulb size={14} aria-hidden="true" />
            Le saviez-vous ?
          </span>
          <p className="atlas-dyk-text">{activeRegion.didYouKnow}</p>
        </div>

        <div className="atlas-dossier-block">
          <h4 className="atlas-block-heading">
            <Sprout size={15} aria-hidden="true" />
            Espèces emblématiques
          </h4>
          <div className="atlas-species-pills">
            {activeRegion.emblematicSpecies.map((sp) =>
              onExploreSpecies ? (
                <button
                  key={sp}
                  type="button"
                  className="chip atlas-species-btn"
                  title={`Voir ${sp} dans Découvrir`}
                  onClick={() => onExploreSpecies(sp)}
                >
                  {sp} →
                </button>
              ) : (
                <span key={sp} className="chip">
                  {sp}
                </span>
              ),
            )}
          </div>
        </div>

        {userPlantsInRegion.length > 0 ? (
          <div className="atlas-user-plants">
            <h4 className="atlas-block-heading">
              Dans votre herbier ({userPlantsInRegion.length})
            </h4>
            <div className="atlas-user-chips">
              {userPlantsInRegion.map((plant) => (
                <button
                  key={plant.id}
                  type="button"
                  className="origin-open-btn origin-copy-btn"
                  title={`Ouvrir la fiche de ${plant.name}`}
                  aria-label={`Ouvrir la fiche de ${plant.name}`}
                  onClick={() => onSelectPlant(plant)}
                >
                  <span>
                    {plant.name}
                    {plant.location ? ` · ${plant.location}` : ''}
                  </span>
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </article>
    </section>
  )
})
