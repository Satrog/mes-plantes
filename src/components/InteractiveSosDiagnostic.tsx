import {
  AlertTriangle,
  Bug,
  CloudRain,
  Droplets,
  Flame,
  Leaf,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sprout,
  Sun,
} from 'lucide-react'
import { useState } from 'react'
import { getArtworkKeyForPlant, SPECIES_PRESETS } from '../data/careGuides'
import {
  getSosOutcome,
  getSpeciesSosNote,
  SOS_SYMPTOMS,
  type SoilState,
  type SosSymptomId,
} from '../data/sosDiagnostics'
import type { Plant } from '../types/models'

interface InteractiveSosDiagnosticProps {
  lockedPlant?: Plant
  initialPlantId?: string | null
  plants?: Plant[]
  onSoilHumid?: (plant: Plant) => void
  onOpenGuidesTopic?: (topic: 'maladies') => void
}

const PEST_SYMPTOM_IDS = new Set<SosSymptomId>([
  'pests-webs',
  'gnats-mold',
  'spots-burns',
])

function renderSymptomIcon(id: SosSymptomId) {
  switch (id) {
    case 'yellow-leaves':
      return <AlertTriangle size={16} aria-hidden="true" />
    case 'brown-tips':
      return <Flame size={16} aria-hidden="true" />
    case 'drooping-curling':
      return <Droplets size={16} aria-hidden="true" />
    case 'spots-burns':
      return <Sun size={16} aria-hidden="true" />
    case 'gnats-mold':
      return <CloudRain size={16} aria-hidden="true" />
    case 'pests-webs':
      return <Bug size={16} aria-hidden="true" />
    case 'leaf-drop-slow':
      return <Leaf size={16} aria-hidden="true" />
  }
}

export function InteractiveSosDiagnostic({
  lockedPlant,
  initialPlantId = null,
  plants = [],
  onSoilHumid,
  onOpenGuidesTopic,
}: InteractiveSosDiagnosticProps) {
  const [selectedSymptomId, setSelectedSymptomId] =
    useState<SosSymptomId | null>(null)
  const [soilState, setSoilState] = useState<SoilState | null>(null)
  const [pickedPlantId, setPickedPlantId] = useState<string | null>(
    initialPlantId,
  )

  const selectablePlants = plants.filter((p) => !p.archived)
  const activePlant =
    lockedPlant ??
    selectablePlants.find((p) => p.id === pickedPlantId) ??
    null

  const selectedSymptom =
    SOS_SYMPTOMS.find((s) => s.id === selectedSymptomId) ?? null
  const outcome = selectedSymptom
    ? getSosOutcome(selectedSymptom, soilState)
    : null

  const activeArtwork = activePlant
    ? getArtworkKeyForPlant(activePlant)
    : null
  const speciesLabel = activeArtwork
    ? SPECIES_PRESETS.find((preset) => preset.key === activeArtwork)?.label ??
      null
    : null
  const speciesNote =
    selectedSymptom && activeArtwork
      ? getSpeciesSosNote(selectedSymptom.id, activeArtwork)
      : null

  const handleSelectSymptom = (id: SosSymptomId) => {
    if (selectedSymptomId === id) {
      setSelectedSymptomId(null)
      setSoilState(null)
      return
    }
    setSelectedSymptomId(id)
    setSoilState(null)
  }

  return (
    <section
      className="sos-interactive-card"
      aria-label="Diagnostic SOS interactif"
    >
      <div className="sos-interactive-head">
        <div className="sos-interactive-title-wrap">
          <span className="sos-badge-icon" aria-hidden="true">
            <ShieldAlert size={16} />
          </span>
          <div>
            <h3 className="sos-interactive-title">Quel signe voyez-vous ?</h3>
            {lockedPlant ? (
              <p className="sos-interactive-sub">
                Diagnostic rapide pour {lockedPlant.name}
              </p>
            ) : null}
          </div>
        </div>
        {selectedSymptom ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm sos-reset-btn"
            onClick={() => {
              setSelectedSymptomId(null)
              setSoilState(null)
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Autre signe
          </button>
        ) : null}
      </div>

      {!lockedPlant && selectablePlants.length > 0 ? (
        <div
          className="sos-plant-picker"
          role="group"
          aria-label="Filtrer le conseil pour une plante"
        >
          <button
            type="button"
            className={`filter-pill ${pickedPlantId === null ? 'active' : ''}`}
            aria-pressed={pickedPlantId === null}
            onClick={() => setPickedPlantId(null)}
          >
            Général
          </button>
          {selectablePlants.map((plant) => (
            <button
              key={plant.id}
              type="button"
              className={`filter-pill ${pickedPlantId === plant.id ? 'active' : ''}`}
              aria-pressed={pickedPlantId === plant.id}
              onClick={() => setPickedPlantId(plant.id)}
            >
              {plant.name}
            </button>
          ))}
        </div>
      ) : null}

      <div
        className="sos-symptom-grid"
        role="group"
        aria-label="Symptômes observés"
      >
        {SOS_SYMPTOMS.map((symptom) => {
          const isSelected = selectedSymptomId === symptom.id
          return (
            <button
              key={symptom.id}
              type="button"
              className={`sos-symptom-btn ${isSelected ? 'active' : ''}`}
              aria-pressed={isSelected}
              onClick={() => handleSelectSymptom(symptom.id)}
            >
              <span className="sos-symptom-icon">
                {renderSymptomIcon(symptom.id)}
              </span>
              <span className="sos-symptom-text">
                <span className="sos-symptom-label">{symptom.label}</span>
                <span className="sos-symptom-hint">{symptom.shortHint}</span>
              </span>
            </button>
          )
        })}
      </div>

      {selectedSymptom?.soilBranch ? (
        <div className="sos-branch-box">
          <p className="sos-branch-question">
            {selectedSymptom.soilBranch.question}
          </p>
          <div className="sos-branch-row" role="group" aria-label="État du terreau">
            <button
              type="button"
              className={`sos-branch-btn ${soilState === 'dry' ? 'active' : ''}`}
              aria-pressed={soilState === 'dry'}
              onClick={() => setSoilState('dry')}
            >
              Terreau plutôt sec
            </button>
            <button
              type="button"
              className={`sos-branch-btn ${soilState === 'wet' ? 'active' : ''}`}
              aria-pressed={soilState === 'wet'}
              onClick={() => setSoilState('wet')}
            >
              Terreau encore humide
            </button>
          </div>
        </div>
      ) : null}

      {outcome && selectedSymptom ? (
        <div
          className="sos-result-card"
          role="region"
          aria-live="polite"
          aria-label={`Diagnostic pour ${selectedSymptom.label}`}
        >
          <div className="sos-result-kicker">Cause probable</div>
          <p className="sos-result-cause">{outcome.probableCause}</p>

          <div className="sos-result-kicker">Gestes immédiats</div>
          <ol className="sos-steps-list">
            {outcome.actions.map((action, index) => (
              <li key={index}>{action}</li>
            ))}
          </ol>

          {speciesNote && activePlant ? (
            <div className="sos-species-callout">
              <div className="sos-species-head">
                <Sparkles size={13} aria-hidden="true" />
                <span>
                  Spécial {activePlant.name}
                  {speciesLabel && speciesLabel !== 'Autre plante'
                    ? ` (${speciesLabel})`
                    : ''}
                </span>
              </div>
              <p className="sos-species-text">{speciesNote}</p>
            </div>
          ) : null}

          {outcome.suggestSoilHumid && activePlant && onSoilHumid ? (
            <button
              type="button"
              className="btn btn-secondary btn-block sos-humid-action"
              onClick={() => onSoilHumid(activePlant)}
            >
              <Sprout size={16} aria-hidden="true" />
              Enregistrer terreau humide
            </button>
          ) : null}

          {onOpenGuidesTopic && PEST_SYMPTOM_IDS.has(selectedSymptom.id) ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm sos-guide-link"
              title="Consulter les recettes naturelles dans les Guides"
              onClick={() => onOpenGuidesTopic('maladies')}
            >
              <span className="btn-emoji" aria-hidden="true">
                🎓
              </span>
              Voir le protocole naturel →
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
