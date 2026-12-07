import { Bug, ShieldAlert, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import {
  PESTS_AND_DISEASES,
  type PestCategory,
} from '../data/pestsAndDiseases'
import type { Plant } from '../types/models'
import { InteractiveSosDiagnostic } from './InteractiveSosDiagnostic'
import { LightPlacementAssistant } from './LightPlacementAssistant'

interface CareAccordionsProps {
  plants?: Plant[]
  photoUrls?: Record<string, string>
  initialDiagnosticPlantId?: string | null
  onSelectPlant?: (plant: Plant) => void
  onSoilHumid?: (plant: Plant) => void
}

type PestFilter = 'all' | PestCategory

const PEST_FILTERS: { key: PestFilter; label: string }[] = [
  { key: 'all', label: 'Tous (8)' },
  { key: 'parasite', label: 'Parasites' },
  { key: 'maladie', label: 'Maladies' },
  { key: 'stress', label: 'Stress' },
]

export function CareAccordions({
  plants = [],
  photoUrls = {},
  initialDiagnosticPlantId = null,
  onSelectPlant,
  onSoilHumid,
}: CareAccordionsProps) {
  const [pestFilter, setPestFilter] = useState<PestFilter>('all')

  const focusedPlant = initialDiagnosticPlantId
    ? plants.find((p) => p.id === initialDiagnosticPlantId) ?? null
    : null
  const focusedArtwork = focusedPlant ? getArtworkKeyForPlant(focusedPlant) : null

  const filteredPests = PESTS_AND_DISEASES.filter(
    (item) => pestFilter === 'all' || item.category === pestFilter,
  ).sort((a, b) => {
    if (!focusedArtwork) return 0
    const aMatch = a.affectedSpecies.includes(focusedArtwork) ? 1 : 0
    const bMatch = b.affectedSpecies.includes(focusedArtwork) ? 1 : 0
    return bMatch - aMatch
  })

  return (
    <div className="guide-interactive-stack">
      <div className="guide-interactive-grid">
        <InteractiveSosDiagnostic
          key={initialDiagnosticPlantId ?? 'sos-default'}
          initialPlantId={initialDiagnosticPlantId}
          plants={plants}
          onSoilHumid={onSoilHumid}
        />
        <LightPlacementAssistant
          plants={plants}
          photoUrls={photoUrls}
          onSelectPlant={onSelectPlant}
        />
      </div>

      <section
        className="card pests-library-card"
        aria-labelledby="pests-library-heading"
      >
        <div className="pests-library-head">
          <div>
            <h3 id="pests-library-heading" className="pests-library-title">
              <Bug size={17} aria-hidden="true" />
              Fiches maladies &amp; nuisibles (protocoles naturels)
            </h3>
            <p className="pests-library-sub">
              {focusedPlant
                ? `Priorité affichée pour ${focusedPlant.name} — reconnaître, isoler et traiter sans chimie agressive.`
                : 'Les 8 problèmes les plus fréquents en intérieur : signes, contagion et protocole naturel pas-à-pas.'}
            </p>
          </div>
          <div
            className="filter-pills pests-filter-pills"
            role="group"
            aria-label="Filtrer maladies et nuisibles"
          >
            {PEST_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`filter-pill ${pestFilter === f.key ? 'active' : ''}`}
                aria-pressed={pestFilter === f.key}
                onClick={() => setPestFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pests-grid">
          {filteredPests.map((item) => {
            const isRelevantToFocused =
              focusedArtwork !== null &&
              item.affectedSpecies.includes(focusedArtwork)
            return (
              <article
                key={item.id}
                className={`pest-card ${isRelevantToFocused ? 'is-highlighted' : ''}`}
              >
                <div className="pest-card-head">
                  <h4 className="pest-card-title">{item.name}</h4>
                  <div className="meta-row" style={{ marginTop: 0 }}>
                    {isRelevantToFocused && focusedPlant ? (
                      <span className="chip chip-green">
                        <Sparkles size={11} aria-hidden="true" />
                        Fréquent sur {focusedPlant.name}
                      </span>
                    ) : null}
                    <span
                      className={`chip ${
                        item.contagion === 'Élevée'
                          ? 'chip-due'
                          : item.contagion === 'Modérée'
                            ? 'chip-teal'
                            : 'chip-green'
                      }`}
                    >
                      <ShieldAlert size={11} aria-hidden="true" />
                      Contagion : {item.contagion}
                    </span>
                  </div>
                </div>

                <p className="pest-card-signs">
                  <strong>Signes :</strong> {item.signs}
                </p>

                <ol className="pest-protocol-list">
                  {item.naturalProtocol.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>

                <p className="pest-repeat-line">
                  <strong>Rythme :</strong> {item.repeatSchedule}
                </p>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
