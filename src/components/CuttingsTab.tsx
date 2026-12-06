import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Droplets,
  Plus,
  Scissors,
  Sparkles,
  Sprout,
  Thermometer,
  Trash2,
} from 'lucide-react'
import { memo, useEffect, useMemo, useState } from 'react'
import {
  SPECIES_PRESETS,
  getArtworkKeyForPlant,
  getCareGuideForPlant,
} from '../data/careGuides'
import {
  CUTTING_METHOD_LABELS,
  IDEAL_PROPAGATION_CONDITIONS,
  OFTEN_FORGOTTEN_TIPS,
  getPropagationGuide,
  type CuttingMethod,
} from '../data/propagationGuides'
import type { ArtworkKey, Plant } from '../types/models'
import {
  CUTTING_STAGE_META,
  buildNextCopyName,
  readCuttings,
  subscribeCuttings,
  writeCuttings,
  type CuttingRecord,
  type CuttingStage,
} from '../utils/cuttingsStorage'
import { diffDays, formatShortDate, getTodayParis } from '../utils/dates'
import { readRoomSpots } from '../utils/roomsStorage'
import { BotanicalLeafArtwork } from './BotanicalArtwork'

export interface PromoteCuttingPayload {
  name: string
  botanicalName: string
  illustrationKey: ArtworkKey
  location: string
  lightNeeds: string
  wateringCriteria: string
  notes: string
}

interface CuttingsTabProps {
  plants: Plant[]
  today?: string
  initialMotherPlantId?: string | null
  onClearInitialMother?: () => void
  onPromoteCuttingToPlant?: (
    payload: PromoteCuttingPayload,
  ) => void | Promise<void>
  onNotify?: (message: string) => void
}

const METHOD_KEYS: CuttingMethod[] = ['water', 'sphagnum', 'soil', 'division']

export const CuttingsTab = memo(function CuttingsTab({
  plants,
  today: todayProp,
  initialMotherPlantId,
  onClearInitialMother,
  onPromoteCuttingToPlant,
  onNotify,
}: CuttingsTabProps) {
  const today = todayProp ?? getTodayParis()
  const activePlants = useMemo(
    () =>
      plants
        .filter((p) => !p.archived)
        .sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [plants],
  )

  const [cuttings, setCuttings] = useState<CuttingRecord[]>(() =>
    readCuttings(),
  )
  const [roomSpots] = useState(() => readRoomSpots())

  // Form state
  const [motherPlantId, setMotherPlantId] = useState<string>(
    initialMotherPlantId ?? '',
  )
  const [speciesKey, setSpeciesKey] = useState<ArtworkKey>(() => {
    if (initialMotherPlantId) {
      const found = plants.find((p) => p.id === initialMotherPlantId)
      if (found) return getArtworkKeyForPlant(found)
    }
    return activePlants[0] ? getArtworkKeyForPlant(activePlants[0]) : 'pilea'
  })
  const [label, setLabel] = useState('')
  const [method, setMethod] = useState<CuttingMethod>(() =>
    getPropagationGuide(speciesKey).bestMethod,
  )
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [showForm, setShowForm] = useState(Boolean(initialMotherPlantId))
  const [promotingId, setPromotingId] = useState<string | null>(null)

  // Guide species picker
  const [guideSpecies, setGuideSpecies] = useState<ArtworkKey>(speciesKey)

  useEffect(() => {
    return subscribeCuttings(() => {
      setCuttings(readCuttings())
    })
  }, [])

  useEffect(() => {
    if (!initialMotherPlantId) return
    const mother = plants.find((p) => p.id === initialMotherPlantId)
    if (!mother) return
    const key = getArtworkKeyForPlant(mother)
    setMotherPlantId(mother.id)
    setSpeciesKey(key)
    setGuideSpecies(key)
    setMethod(getPropagationGuide(key).bestMethod)
    setLabel(`Bouture · ${mother.name}`)
    setLocation(mother.location)
    setShowForm(true)
    onClearInitialMother?.()
  }, [initialMotherPlantId, plants, onClearInitialMother])

  const activeCuttings = useMemo(
    () => cuttings.filter((c) => c.stage !== 'potted'),
    [cuttings],
  )
  const pottedCuttings = useMemo(
    () => cuttings.filter((c) => c.stage === 'potted'),
    [cuttings],
  )

  const currentGuide = useMemo(
    () => getPropagationGuide(guideSpecies),
    [guideSpecies],
  )

  const handleMotherChange = (nextId: string) => {
    setMotherPlantId(nextId)
    if (!nextId) return
    const mother = activePlants.find((p) => p.id === nextId)
    if (!mother) return
    const key = getArtworkKeyForPlant(mother)
    setSpeciesKey(key)
    setGuideSpecies(key)
    setMethod(getPropagationGuide(key).bestMethod)
    if (!label.trim() || label.startsWith('Bouture · ')) {
      setLabel(`Bouture · ${mother.name}`)
    }
    if (!location.trim() && mother.location) {
      setLocation(mother.location)
    }
  }

  const handleSpeciesChange = (nextKey: ArtworkKey) => {
    setSpeciesKey(nextKey)
    setGuideSpecies(nextKey)
    setMethod(getPropagationGuide(nextKey).bestMethod)
  }

  const handleCreateCutting = (e: React.FormEvent) => {
    e.preventDefault()
    const mother = activePlants.find((p) => p.id === motherPlantId) ?? null
    const preset = SPECIES_PRESETS.find((p) => p.key === speciesKey)
    const finalLabel =
      label.trim() ||
      `Bouture · ${mother?.name ?? preset?.label ?? 'Plante'}`

    const created: CuttingRecord = {
      id: `cut-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      speciesKey,
      motherPlantId: mother?.id ?? null,
      motherPlantName: mother?.name ?? preset?.label ?? 'Plante',
      label: finalLabel,
      method,
      stage: 'cut',
      startedAt: today,
      lastWaterChangeAt: method === 'water' ? today : null,
      location: location.trim(),
      notes: notes.trim(),
      promotedToHerbier: false,
    }

    const next = [created, ...cuttings]
    setCuttings(next)
    writeCuttings(next)
    setLabel('')
    setNotes('')
    setShowForm(false)
    onNotify?.(`Bouture « ${created.label} » enregistrée.`)
  }

  const updateCutting = (id: string, patch: Partial<CuttingRecord>) => {
    const next = cuttings.map((c) => (c.id === id ? { ...c, ...patch } : c))
    setCuttings(next)
    writeCuttings(next)
  }

  const deleteCutting = (cutting: CuttingRecord) => {
    const next = cuttings.filter((c) => c.id !== cutting.id)
    setCuttings(next)
    writeCuttings(next)
    onNotify?.(`Bouture « ${cutting.label} » supprimée.`)
  }

  const handlePromote = async (cutting: CuttingRecord) => {
    if (!onPromoteCuttingToPlant || promotingId === cutting.id) return
    setPromotingId(cutting.id)
    try {
      const mother = cutting.motherPlantId
        ? plants.find((p) => p.id === cutting.motherPlantId) ?? null
        : null
      const preset = SPECIES_PRESETS.find((p) => p.key === cutting.speciesKey)
      const baseName = mother?.name ?? preset?.label ?? cutting.motherPlantName
      const nextName = buildNextCopyName(
        baseName,
        plants.map((p) => p.name),
      )
      const guide = getCareGuideForPlant({
        id: '',
        name: nextName,
        botanicalName: mother?.botanicalName ?? preset?.botanicalHint ?? '',
        illustrationKey: cutting.speciesKey,
      })

      await onPromoteCuttingToPlant({
        name: nextName,
        botanicalName: mother?.botanicalName ?? preset?.botanicalHint ?? '',
        illustrationKey: cutting.speciesKey,
        location: cutting.location || mother?.location || '',
        lightNeeds: mother?.lightNeeds || guide.lightBadge,
        wateringCriteria: mother?.wateringCriteria || guide.soilDryCue,
        notes: `Issue d’une bouture du ${formatShortDate(cutting.startedAt)} (${CUTTING_METHOD_LABELS[cutting.method].label}).`,
      })

      updateCutting(cutting.id, {
        stage: 'potted',
        promotedToHerbier: true,
      })
    } finally {
      setPromotingId((prev) => (prev === cutting.id ? null : prev))
    }
  }

  const renderCuttingCard = (cutting: CuttingRecord) => {
    const daysElapsed = Math.max(0, diffDays(cutting.startedAt, today))
    const waterDays =
      cutting.method === 'water' && cutting.lastWaterChangeAt
        ? Math.max(0, diffDays(cutting.lastWaterChangeAt, today))
        : 0
    const waterDue =
      cutting.method === 'water' &&
      cutting.stage !== 'potted' &&
      waterDays >= 4
    const guide = getPropagationGuide(cutting.speciesKey)

    return (
      <article key={cutting.id} className="card cutting-card">
        <div className="cutting-card-top">
          <div className="cutting-art" aria-hidden="true">
            <BotanicalLeafArtwork kind={cutting.speciesKey} size={46} />
          </div>
          <div className="cutting-titles">
            <div className="cutting-name-row">
              <h3 className="cutting-name">{cutting.label}</h3>
              <span className="chip">
                {CUTTING_METHOD_LABELS[cutting.method].shortLabel}
              </span>
            </div>
            <p className="cutting-meta">
              Démarrée le {formatShortDate(cutting.startedAt)} · J+{daysElapsed}
              {cutting.location ? ` · ${cutting.location}` : ''}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            aria-label={`Supprimer ${cutting.label}`}
            onClick={() => deleteCutting(cutting)}
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        </div>

        <div
          className="cutting-stages"
          role="group"
          aria-label={`Progression de ${cutting.label}`}
        >
          {CUTTING_STAGE_META.map((st) => {
            const active = cutting.stage === st.key
            return (
              <button
                key={st.key}
                type="button"
                className={`cutting-stage-btn ${active ? 'active' : ''}`}
                aria-pressed={active}
                onClick={() =>
                  updateCutting(cutting.id, { stage: st.key as CuttingStage })
                }
              >
                {st.shortLabel}
              </button>
            )
          })}
        </div>

        <p className="cutting-tip-inline">
          <Sparkles size={13} aria-hidden="true" />
          <span>
            Enracinement estimé : <strong>{guide.rootingDuration}</strong> —{' '}
            {guide.keyTip}
          </span>
        </p>

        {cutting.notes ? (
          <p className="cutting-notes">{cutting.notes}</p>
        ) : null}

        <div className="cutting-card-actions">
          {cutting.method === 'water' && cutting.stage !== 'potted' ? (
            <button
              type="button"
              className={`btn btn-sm ${waterDue ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                updateCutting(cutting.id, { lastWaterChangeAt: today })
                onNotify?.(`Eau changée pour « ${cutting.label} ».`)
              }}
            >
              <Droplets size={14} aria-hidden="true" />
              {waterDue
                ? `Changer l’eau (J+${waterDays})`
                : 'Eau changée ✓'}
            </button>
          ) : null}

          {onPromoteCuttingToPlant && !cutting.promotedToHerbier ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={promotingId === cutting.id}
              onClick={() => void handlePromote(cutting)}
            >
              <Sprout size={14} aria-hidden="true" />
              {promotingId === cutting.id
                ? 'Ajout…'
                : 'Passer dans mon herbier'}
            </button>
          ) : cutting.promotedToHerbier ? (
            <span className="chip chip-green">
              <CheckCircle2 size={12} aria-hidden="true" />
              Ajoutée à votre herbier
            </span>
          ) : null}
        </div>
      </article>
    )
  }

  return (
    <section className="cuttings-shell" aria-labelledby="cuttings-heading">
      <div className="cuttings-hero">
        <div className="cuttings-hero-main">
          <span className="cuttings-hero-icon" aria-hidden="true">
            <Scissors size={19} />
          </span>
          <div>
            <h2 id="cuttings-heading" className="cuttings-hero-title">
              Atelier boutures & multiplication
            </h2>
            <p className="cuttings-hero-sub">
              Suivez vos boutures jusqu’à l’empotage et retrouvez les conditions
              idéales pour chaque espèce.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Plus size={15} aria-hidden="true" />
          {showForm ? 'Fermer' : 'Nouvelle bouture'}
        </button>
      </div>

      {showForm ? (
        <form className="card cutting-form" onSubmit={handleCreateCutting}>
          <h3 className="cutting-form-title">Démarrer une bouture</h3>

          <div className="form-grid-2">
            <label className="field">
              <span className="field-label">Plante mère (herbier)</span>
              <select
                className="select"
                value={motherPlantId}
                onChange={(e) => handleMotherChange(e.target.value)}
              >
                <option value="">Espèce libre (hors herbier)</option>
                {activePlants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {p.location ? ` (${p.location})` : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">Espèce</span>
              <select
                className="select"
                value={speciesKey}
                onChange={(e) =>
                  handleSpeciesChange(e.target.value as ArtworkKey)
                }
              >
                {SPECIES_PRESETS.map((preset) => (
                  <option key={preset.key} value={preset.key}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-grid-2">
            <label className="field">
              <span className="field-label">Nom de la bouture</span>
              <input
                type="text"
                className="input"
                maxLength={80}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Ex. Bouture Pilea · Bocal cuisine"
              />
            </label>

            <label className="field">
              <span className="field-label">Emplacement</span>
              <input
                type="text"
                className="input"
                maxLength={80}
                list="cutting-room-suggestions"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex. Salon · Près fenêtre douce"
              />
              {roomSpots.length > 0 ? (
                <datalist id="cutting-room-suggestions">
                  {roomSpots.map((spot) => (
                    <option key={spot.id} value={spot.name} />
                  ))}
                </datalist>
              ) : null}
            </label>
          </div>

          <div className="field">
            <span className="field-label">Support d’enracinement</span>
            <div
              className="choice-row"
              role="group"
              aria-label="Choisir le support d’enracinement"
            >
              {METHOD_KEYS.map((mKey) => (
                <button
                  key={mKey}
                  type="button"
                  className={`choice-chip ${method === mKey ? 'active' : ''}`}
                  aria-pressed={method === mKey}
                  onClick={() => setMethod(mKey)}
                >
                  {CUTTING_METHOD_LABELS[mKey].shortLabel}
                </button>
              ))}
            </div>
            <span className="field-hint">
              {CUTTING_METHOD_LABELS[method].hint}
            </span>
          </div>

          <label className="field">
            <span className="field-label">Notes (facultatif)</span>
            <input
              type="text"
              className="input"
              maxLength={160}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex. 2 nœuds, bocal ambré sous lampe LED"
            />
          </label>

          <div className="rooms-form-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowForm(false)}
            >
              Annuler
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              <Scissors size={15} aria-hidden="true" />
              Lancer le suivi
            </button>
          </div>
        </form>
      ) : null}

      {activeCuttings.length > 0 ? (
        <div className="cuttings-section">
          <h3 className="cuttings-section-title">
            En cours ({activeCuttings.length})
          </h3>
          <div className="cuttings-list">
            {activeCuttings.map((c) => renderCuttingCard(c))}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <h3>Aucune bouture en cours</h3>
          <p>
            Cliquez sur « Nouvelle bouture » pour suivre un prélèvement (rappel
            changement d’eau, étapes racines et passage en 1 tap dans votre
            herbier).
          </p>
        </div>
      )}

      {pottedCuttings.length > 0 ? (
        <details className="cuttings-archive-details">
          <summary>Boutures empotées ({pottedCuttings.length})</summary>
          <div className="cuttings-list" style={{ marginTop: 10 }}>
            {pottedCuttings.map((c) => renderCuttingCard(c))}
          </div>
        </details>
      ) : null}

      {/* Guide interactif par espèce */}
      <section
        className="card cutting-guide-card"
        aria-labelledby="cutting-guide-heading"
      >
        <div className="cutting-guide-head">
          <div>
            <h3 id="cutting-guide-heading" className="cutting-guide-title">
              Comment bien bouturer selon l’espèce
            </h3>
            <p className="cutting-guide-sub">
              Sélectionnez une espèce pour voir où couper, la meilleure méthode
              et le temps d’enracinement.
            </p>
          </div>
          <select
            className="select cutting-guide-select"
            aria-label="Choisir une espèce pour le guide de bouturage"
            value={guideSpecies}
            onChange={(e) => setGuideSpecies(e.target.value as ArtworkKey)}
          >
            {SPECIES_PRESETS.map((preset) => (
              <option key={preset.key} value={preset.key}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        <div className="cutting-guide-badges">
          <span className="chip chip-green">
            Méthode : {CUTTING_METHOD_LABELS[currentGuide.bestMethod].label}
          </span>
          <span className="chip">{currentGuide.difficulty}</span>
          <span className="chip chip-week">
            <Calendar size={12} aria-hidden="true" />
            {currentGuide.bestSeason}
          </span>
          <span className="chip">
            <Thermometer size={12} aria-hidden="true" />
            {currentGuide.idealTemp}
          </span>
        </div>

        <div className="cutting-guide-body">
          <p>
            <strong>Où et comment prélever :</strong> {currentGuide.whereToCut}
          </p>
          <p>
            <strong>Temps d’enracinement :</strong>{' '}
            {currentGuide.rootingDuration}
          </p>
          <p className="cutting-guide-tip">
            <Sparkles size={14} aria-hidden="true" />
            <span>{currentGuide.keyTip}</span>
          </p>
        </div>
      </section>

      {/* Conditions idéales */}
      <section
        className="card cutting-conditions-card"
        aria-labelledby="cutting-conditions-heading"
      >
        <h3 id="cutting-conditions-heading" className="cutting-guide-title">
          Conditions idéales pour réussir ses boutures
        </h3>
        <div className="cutting-conditions-grid">
          {IDEAL_PROPAGATION_CONDITIONS.map((item) => (
            <div key={item.title} className="cutting-condition-box">
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ce qu'on oublie souvent */}
      <section
        className="card cutting-checklist-card"
        aria-labelledby="cutting-forgotten-heading"
      >
        <h3 id="cutting-forgotten-heading" className="cutting-guide-title">
          <AlertCircle size={16} aria-hidden="true" />
          Les 5 points qu’on oublie souvent
        </h3>
        <ul className="cutting-forgotten-list">
          {OFTEN_FORGOTTEN_TIPS.map((tip) => (
            <li key={tip.title}>
              <strong>{tip.title} :</strong> {tip.detail}
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
})
