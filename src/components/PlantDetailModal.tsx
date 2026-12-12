import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Droplets,
  Package,
  PawPrint,
  Pencil,
  Plus,
  Sparkles,
  Sprout,
  Thermometer,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  getArtworkKeyForPlant,
  getCareGuideForPlant,
} from '../data/careGuides'
import { getSpeciesCareHighlights } from '../data/pestsAndDiseases'
import { getOriginForArtwork } from '../data/plantOrigins'
import type { Plant, PlantEvent, RepottingPlan } from '../types/models'
import {
  diffDays,
  formatFullDate,
  formatNextCheckLabel,
  formatRelativePast,
  getTodayParis,
} from '../utils/dates'
import { getPlantNickname } from '../utils/nicknamesStorage'
import {
  AMBIENT_TEMP_OPTIONS,
  getSeasonalWateringAdvice,
  readAmbientTempPreset,
  subscribeAmbientTempPreset,
  writeAmbientTempPreset,
  type AmbientTempPreset,
} from '../utils/seasonalWatering'
import {
  BotanicalLeafArtwork,
  CareSpotIllustration,
} from './BotanicalArtwork'
import { BottomSheet } from './BottomSheet'
import { PlantAvatar } from './PlantAvatar'
import { PlantQuickGauges } from './PlantQuickGauges'

interface PlantDetailModalProps {
  plant: Plant | null
  photoUrl: string | null
  events: PlantEvent[]
  repottings?: RepottingPlan[]
  onClose: () => void
  onEdit: (plant: Plant) => void
  onToggleArchive: (plant: Plant) => void
  onWatered: (plant: Plant) => void
  onQuickHumid?: (plant: Plant) => void
  onSoilHumid: (plant: Plant) => void
  onReservoirFilled?: (plant: Plant) => void
  onEditEvent: (event: PlantEvent) => void
  onAddManualEvent: (
    plant: Plant,
    event: { type: PlantEvent['type']; date: string; note: string },
  ) => void
  onOpenCareGuide?: () => void
  onOpenPots?: () => void
  onDuplicatePlant?: (plant: Plant) => void
  onStartCutting?: (plant: Plant) => void
  onDiagnosePlant?: (plant: Plant) => void
  onAdjustInterval?: (plant: Plant, suggestedDays: number) => void
}

function eventTypeLabel(type: PlantEvent['type']): string {
  switch (type) {
    case 'watered':
      return 'Arrosage'
    case 'soil_humid':
      return 'Contrôle — terreau encore humide'
    case 'reservoir_filled':
      return 'Réserve remplie'
    case 'repotted':
      return 'Rempotage'
  }
}

interface PlantDetailContentProps {
  plant: Plant
  photoUrl: string | null
  events: PlantEvent[]
  repottings?: RepottingPlan[]
  onWatered: (plant: Plant) => void
  onSoilHumid: (plant: Plant) => void
  onEditEvent: (event: PlantEvent) => void
  onAddManualEvent: (
    plant: Plant,
    event: { type: PlantEvent['type']; date: string; note: string },
  ) => void
  onOpenCareGuide?: () => void
  onOpenPots?: () => void
  onStartCutting?: (plant: Plant) => void
  onDiagnosePlant?: (plant: Plant) => void
  onAdjustInterval?: (plant: Plant, suggestedDays: number) => void
}

function PlantDetailContent({
  plant,
  photoUrl,
  events,
  repottings,
  onWatered,
  onSoilHumid,
  onEditEvent,
  onAddManualEvent,
  onOpenCareGuide,
  onOpenPots,
  onStartCutting,
  onDiagnosePlant,
  onAdjustInterval,
}: PlantDetailContentProps) {
  const [detailTab, setDetailTab] = useState<'tracking' | 'guide'>('tracking')
  const [showHistory, setShowHistory] = useState(false)
  const [showGuideDetails, setShowGuideDetails] = useState(false)
  const [showManualAdd, setShowManualAdd] = useState(false)
  const [manualType, setManualType] = useState<PlantEvent['type']>('watered')
  const [manualDate, setManualDate] = useState(getTodayParis())
  const [manualNote, setManualNote] = useState('')
  const [manualError, setManualError] = useState<string | null>(null)
  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string | null>(null)
  const [ambientPreset, setAmbientPreset] = useState<AmbientTempPreset>(() =>
    readAmbientTempPreset(),
  )

  useEffect(() => {
    return subscribeAmbientTempPreset(() => {
      setAmbientPreset(readAmbientTempPreset())
    })
  }, [])

  const today = getTodayParis()
  const status = formatNextCheckLabel(plant.nextCheckDate, today)
  const artwork = getArtworkKeyForPlant(plant)
  const guide = getCareGuideForPlant(plant)
  const seasonalAdvice = getSeasonalWateringAdvice(plant, today, ambientPreset)
  const showPhoto = Boolean(photoUrl && failedPhotoUrl !== photoUrl)

  const plantEvents = [...events]
    .filter((e) => e.plantId === plant.id)
    .sort((a, b) => {
      const cmp = b.date.localeCompare(a.date)
      return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt)
    })

  const activeRepotting =
    (repottings ?? [])
      .filter((r) => r.plantId === plant.id && r.status !== 'done')
      .sort((a, b) =>
        a.status === 'ready' ? -1 : b.status === 'ready' ? 1 : 0,
      )[0] ?? null

  const handleAddManual = () => {
    if (!manualDate) {
      setManualError('Indiquez une date valide.')
      return
    }
    const trimmedNote = manualNote.trim()
    if (trimmedNote.length > 1000) {
      setManualError('La note ne doit pas dépasser 1000 caractères.')
      return
    }
    setManualError(null)
    onAddManualEvent(plant, {
      type: manualType,
      date: manualDate,
      note: trimmedNote,
    })
    setManualNote('')
    setShowManualAdd(false)
  }

  return (
    <>
      {/* Editorial Hero Header */}
      <div className="plant-detail-hero">
        <div className="plant-detail-stage">
          {showPhoto && photoUrl ? (
            <img
              src={photoUrl}
              alt={plant.name}
              className="plant-detail-photo"
              onError={() => setFailedPhotoUrl(photoUrl)}
            />
          ) : (
            <BotanicalLeafArtwork kind={artwork} size={104} />
          )}
        </div>
        <div className="plant-info">
          <div className="plant-detail-name-row">
            <h3 className="plant-detail-name">{plant.name}</h3>
            {getPlantNickname(plant) ? (
              <span className="plant-nickname-pill">
                « {getPlantNickname(plant)} »
              </span>
            ) : null}
          </div>
          {plant.botanicalName ? (
            <p className="plant-botanical" style={{ marginTop: 0 }}>
              {plant.botanicalName}
            </p>
          ) : null}
          <div className="meta-row">
            <span className={`chip ${status.isDue ? 'chip-due' : 'chip-green'}`}>
              {status.label}
            </span>
            {guide.petFriendly ? (
              <span className="chip chip-green">
                <PawPrint size={11} aria-hidden="true" />
                Pet-friendly
              </span>
            ) : (
              <span className="chip chip-due">
                <PawPrint size={11} aria-hidden="true" />
                Toxique
              </span>
            )}
            {plant.wateringMode === 'reservoir' ? (
              <span className="chip chip-teal">Pot à réserve</span>
            ) : null}
            {plant.archived ? (
              <span className="chip chip-due">Archivée</span>
            ) : null}
          </div>
          <p className="last-watered-line">
            <span>
              {plant.lastWateredDate
                ? `Dernier arrosage : ${formatRelativePast(plant.lastWateredDate, today)}`
                : 'Dernier arrosage inconnu'}
            </span>
            {plant.wateringMode === 'reservoir' && plant.lastReservoirFillDate ? (
              <span>
                Réserve : {formatRelativePast(plant.lastReservoirFillDate, today)}
              </span>
            ) : null}
          </p>
        </div>
      </div>

      {/* Mode Switcher inside Detail Sheet */}
      <div className="segmented" role="tablist" aria-label="Onglets fiche plante">
        <button
          type="button"
          role="tab"
          aria-selected={detailTab === 'tracking'}
          className={`segmented-btn ${detailTab === 'tracking' ? 'active' : ''}`}
          onClick={() => setDetailTab('tracking')}
        >
          Suivi & historique
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={detailTab === 'guide'}
          className={`segmented-btn ${detailTab === 'guide' ? 'active' : ''}`}
          onClick={() => setDetailTab('guide')}
        >
          Fiche d’entretien
        </button>
      </div>

      {detailTab === 'tracking' ? (
        <>
          {(() => {
            const createdDate = plant.createdAt
              ? plant.createdAt.slice(0, 10)
              : today
            const daysWithUs = Math.max(0, diffDays(createdDate, today))
            const wateredCount = plantEvents.filter(
              (e) => e.type === 'watered',
            ).length
            const tenureText =
              daysWithUs >= 30
                ? `depuis ${Math.floor(daysWithUs / 30)} mois`
                : daysWithUs > 0
                  ? `depuis ${daysWithUs} j`
                  : 'ajoutée aujourd’hui'
            return (
              <div className="detail-tenure-pill">
                <span className="btn-emoji" aria-hidden="true">
                  🌿
                </span>
                <span>
                  Avec vous {tenureText}
                  {wateredCount > 0
                    ? ` · ${wateredCount} arrosage${wateredCount > 1 ? 's' : ''}`
                    : ''}
                </span>
              </div>
            )
          })()}

          {activeRepotting ? (
            <div
              className={`detail-repotting-banner ${
                activeRepotting.status === 'ready' ? 'ready' : 'to-prepare'
              }`}
            >
              <div className="detail-repotting-info">
                <Package size={15} aria-hidden="true" />
                <span>
                  Rempotage prévu
                  {activeRepotting.targetDiameterCm != null
                    ? ` · Ø ${activeRepotting.targetDiameterCm} cm`
                    : ''}
                  {' · '}
                  <strong>
                    {activeRepotting.status === 'ready'
                      ? 'Prêt'
                      : 'À préparer'}
                  </strong>
                </span>
              </div>
              {onOpenPots ? (
                <button
                  type="button"
                  className="detail-repotting-link"
                  title="Ouvrir l’onglet Fournitures pour gérer ce rempotage"
                  onClick={onOpenPots}
                >
                  Fournitures
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}

          {!plant.archived ? (
            <>
              <div className="card-actions" style={{ marginTop: 0 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  title="Enregistrer un arrosage aujourd’hui et programmer la prochaine vérification"
                  onClick={() => onWatered(plant)}
                >
                  <Droplets size={16} aria-hidden="true" />
                  Arrosée
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  title="Le terreau est encore frais : reporter la vérification sans arroser"
                  onClick={() => onSoilHumid(plant)}
                >
                  <Sprout size={16} aria-hidden="true" />
                  Terreau encore humide
                </button>
              </div>
              {onStartCutting || onDiagnosePlant ? (
                <div className="detail-quick-links">
                  {onStartCutting ? (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Lancer une bouture à partir de cette plante"
                      onClick={() => onStartCutting(plant)}
                    >
                      <span className="btn-emoji" aria-hidden="true">
                        ✂️
                      </span>
                      Bouturer
                    </button>
                  ) : null}
                  {onDiagnosePlant ? (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Diagnostiquer un symptôme sur cette plante"
                      onClick={() => onDiagnosePlant(plant)}
                    >
                      <span className="btn-emoji" aria-hidden="true">
                        🩺
                      </span>
                      SOS
                    </button>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : null}

          <div className="detail-grid">
            <div className="detail-cell">
              <div className="detail-cell-label">Surnom</div>
              <div className="detail-cell-value">
                {getPlantNickname(plant) || 'Aucun surnom'}
              </div>
            </div>
            <div className="detail-cell">
              <div className="detail-cell-label">Nom botanique</div>
              <div className="detail-cell-value detail-cell-latin">
                {plant.botanicalName || 'Non renseigné'}
              </div>
            </div>
            <div className="detail-cell">
              <div className="detail-cell-label">Emplacement</div>
              <div className="detail-cell-value">
                {plant.location || 'Non renseigné'}
              </div>
            </div>
            <div className="detail-cell">
              <div className="detail-cell-label">Diamètre du pot</div>
              <div className="detail-cell-value">
                {plant.potDiameterCm != null
                  ? `Ø ${plant.potDiameterCm} cm`
                  : 'À mesurer'}
              </div>
            </div>
            <div className="detail-cell">
              <div className="detail-cell-label">Rappel vérification</div>
              <div className="detail-cell-value">
                {plant.checkIntervalDays != null
                  ? `Tous les ${plant.checkIntervalDays} j`
                  : 'À définir au contrôle'}
                <span className="detail-seasonal-sub">
                  {seasonalAdvice.season.label} ({seasonalAdvice.ambient.shortLabel})
                  {' : '}~{seasonalAdvice.recommendedDays} j conseillé
                </span>
              </div>
            </div>
            <div className="detail-cell">
              <div className="detail-cell-label">Mode d’arrosage</div>
              <div className="detail-cell-value">
                {plant.wateringMode === 'reservoir'
                  ? 'Pot à réserve'
                  : 'Pot classique'}
              </div>
            </div>
            <div className="detail-cell detail-cell-full">
              <div className="detail-cell-label">Besoins en lumière</div>
              <div className="detail-cell-value">
                {plant.lightNeeds || 'Non renseigné'}
              </div>
            </div>
            <div className="detail-cell detail-cell-full">
              <div className="detail-cell-label">Critère d’arrosage personnel</div>
              <div className="detail-cell-value">
                {plant.wateringCriteria || 'Non renseigné'}
              </div>
            </div>
            {plant.notes ? (
              <div className="detail-cell detail-cell-full">
                <div className="detail-cell-label">Notes</div>
                <div className="detail-cell-value">{plant.notes}</div>
              </div>
            ) : null}
          </div>

          <div className="section-block">
            <button
              type="button"
              className="detail-expand-toggle detail-history-toggle"
              aria-expanded={showHistory}
              title="Déplier ou replier l’historique des arrosages et rempotages"
              onClick={() => setShowHistory((prev) => !prev)}
            >
              <span>Historique ({plantEvents.length})</span>
              <ChevronDown
                size={17}
                aria-hidden="true"
                className={`accordion-chevron ${showHistory ? 'rotated' : ''}`}
              />
            </button>

            {showHistory ? (
              <div className="detail-history-body">
                <div
                  className="section-header"
                  style={{ marginBottom: 8, justifyContent: 'flex-end' }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    title="Ajouter manuellement une date d’arrosage ou de rempotage"
                    onClick={() => {
                      setManualError(null)
                      setShowManualAdd((prev) => !prev)
                    }}
                  >
                    <Plus size={14} aria-hidden="true" />
                    Ajouter une date
                  </button>
                </div>

                {showManualAdd ? (
                  <div className="card form-stack">
                    {manualError ? (
                      <div className="alert-error">{manualError}</div>
                    ) : null}
                    <div className="form-grid-2">
                      <label className="field">
                        <span className="field-label">Type</span>
                        <select
                          className="select"
                          value={manualType}
                          onChange={(e) =>
                            setManualType(e.target.value as PlantEvent['type'])
                          }
                        >
                          <option value="watered">Arrosage</option>
                          <option value="soil_humid">Terreau humide</option>
                          <option value="reservoir_filled">Réserve remplie</option>
                          <option value="repotted">Rempotage</option>
                        </select>
                      </label>
                      <label className="field">
                        <span className="field-label">Date</span>
                        <input
                          type="date"
                          className="input"
                          value={manualDate}
                          onChange={(e) => setManualDate(e.target.value)}
                        />
                      </label>
                    </div>
                    <label className="field">
                      <span className="field-label">Note</span>
                      <input
                        type="text"
                        className="input"
                        maxLength={1000}
                        value={manualNote}
                        onChange={(e) => setManualNote(e.target.value)}
                        placeholder="Facultatif"
                      />
                    </label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setManualError(null)
                          setShowManualAdd(false)
                        }}
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={handleAddManual}
                      >
                        Ajouter à l’historique
                      </button>
                    </div>
                  </div>
                ) : null}

                {plantEvents.length === 0 ? (
                  <div className="empty-state" style={{ padding: 16 }}>
                    <p>Aucun événement</p>
                  </div>
                ) : (
                  <div className="history-list">
                    {plantEvents.map((ev) => (
                      <div key={ev.id} className="history-item">
                        <div className="history-item-main">
                          <div className="history-type">
                            {eventTypeLabel(ev.type)}
                          </div>
                          <div className="history-date">
                            {formatFullDate(ev.date)}
                            {ev.postponedDays
                              ? ` · reporté de ${ev.postponedDays} j`
                              : ''}
                            {ev.newPotDiameterCm
                              ? ` · pot Ø ${ev.newPotDiameterCm} cm`
                              : ''}
                          </div>
                          {ev.note ? (
                            <div className="history-note">{ev.note}</div>
                          ) : null}
                        </div>
                        <div className="history-actions">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => onEditEvent(ev)}
                            aria-label="Corriger cet événement"
                            title="Modifier ou supprimer cet événement"
                          >
                            <Pencil size={14} aria-hidden="true" />
                            Corriger
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </>
      ) : (
        /* Interactive 10-second Quick Gauges + Collapsible Editorial Details */
        <div className="form-stack" style={{ gap: 14 }}>
          <PlantQuickGauges plant={plant} variant="full" />

          {(() => {
            const highlights = getSpeciesCareHighlights(artwork)
            return (
              <div
                className="care-highlights-card"
                aria-label="Substrat et engrais"
              >
                <div className="care-highlight-row">
                  <span className="care-highlight-label">Substrat conseillé</span>
                  <span className="care-highlight-value">
                    {highlights.substrateMix}
                  </span>
                </div>
                <div className="care-highlight-row">
                  <span className="care-highlight-label">Engrais</span>
                  <span className="care-highlight-value">
                    {highlights.fertilizerWindow} ·{' '}
                    <span className="care-highlight-muted">
                      {highlights.winterNote}
                    </span>
                  </span>
                </div>
              </div>
            )
          })()}

          <button
            type="button"
            className="detail-expand-toggle"
            aria-expanded={showGuideDetails}
            title="Afficher les réglages saisonniers Paris, exposition, arrosage et identité botanique"
            onClick={() => setShowGuideDetails((prev) => !prev)}
          >
            <span>
              {showGuideDetails
                ? 'Masquer les détails'
                : 'Voir les détails (saison Paris, exposition, arrosage, identité)'}
            </span>
            <ChevronDown
              size={17}
              aria-hidden="true"
              className={`accordion-chevron ${showGuideDetails ? 'rotated' : ''}`}
            />
          </button>

          {showGuideDetails ? (
            <div className="form-stack" style={{ gap: 12 }}>
              <div
                className="seasonal-watering-card"
                aria-label="Arrosage adapté à la saison et à la température à Paris"
              >
                <div className="seasonal-watering-head">
                  <div>
                    <span className="care-highlight-label">
                      <Thermometer size={12} aria-hidden="true" />{' '}
                      {seasonalAdvice.season.label} ({seasonalAdvice.season.monthsLabel})
                    </span>
                    <p className="seasonal-watering-rythm">
                      Rythme conseillé :{' '}
                      <strong>tous les ~{seasonalAdvice.recommendedDays} j</strong>
                      {plant.checkIntervalDays != null
                        ? ` (réglage actuel : ${plant.checkIntervalDays} j)`
                        : ''}
                    </p>
                  </div>
                  {onAdjustInterval && seasonalAdvice.shouldSuggestAdjust ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      title="Appliquer ce rythme saisonnier comme rappel de vérification"
                      onClick={() =>
                        onAdjustInterval(plant, seasonalAdvice.recommendedDays)
                      }
                    >
                      Appliquer ({seasonalAdvice.recommendedDays} j)
                    </button>
                  ) : null}
                </div>

                <div
                  className="paris-climate-pills"
                  role="group"
                  aria-label="Température ambiante de votre appartement"
                >
                  {AMBIENT_TEMP_OPTIONS.map((opt) => {
                    const active = opt.key === ambientPreset
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        className={`choice-chip ${active ? 'active' : ''}`}
                        aria-pressed={active}
                        title={`${opt.label} (${opt.tempRange})`}
                        onClick={() => {
                          setAmbientPreset(opt.key)
                          writeAmbientTempPreset(opt.key)
                        }}
                      >
                        {opt.shortLabel}
                      </button>
                    )
                  })}
                </div>

                <p className="seasonal-watering-tip">{seasonalAdvice.parisTip}</p>
                <p className="seasonal-watering-water">
                  <Droplets size={13} aria-hidden="true" />
                  <span>{seasonalAdvice.waterQualityTip}</span>
                </p>
              </div>

              <div className="botanist-story-card">
                <div className="botanist-story-badge">
                  <Sparkles size={13} aria-hidden="true" />
                  Repères botaniques
                </div>
                <p className="botanist-story-text">{guide.story}</p>
                <div className="meta-row" style={{ marginTop: 8 }}>
                  <span className="chip chip-green">{guide.wateringPace}</span>
                  <span className="chip">
                    <Thermometer size={11} aria-hidden="true" />
                    {guide.temperature}
                  </span>
                </div>
              </div>

              {/* The 4 signature illustrated care blocks */}
              <div className="care-blocks-stack">
                <article className="care-block-card">
                  <CareSpotIllustration kind="exposition" />
                  <div className="care-block-body">
                    <h3 className="care-block-heading">EXPOSITION</h3>
                    <p className="care-block-text">{guide.exposition}</p>
                  </div>
                </article>

                <article className="care-block-card">
                  <CareSpotIllustration kind="arrosage" />
                  <div className="care-block-body">
                    <h3 className="care-block-heading">ARROSAGE</h3>
                    <p className="care-block-text">{guide.arrosage}</p>
                    <p className="care-block-tip">
                      <strong>Conseil :</strong> {guide.arrosageTip}
                    </p>
                  </div>
                </article>

                <article className="care-block-card">
                  <CareSpotIllustration kind="rempotage" />
                  <div className="care-block-body">
                    <h3 className="care-block-heading">REMPOTAGE</h3>
                    <p className="care-block-text">{guide.rempotage}</p>
                  </div>
                </article>

                <article className="care-block-card">
                  <CareSpotIllustration kind="engrais" />
                  <div className="care-block-body">
                    <h3 className="care-block-heading">ENGRAIS</h3>
                    <p className="care-block-text">{guide.engrais}</p>
                  </div>
                </article>
              </div>

              {/* Botanical Identity Spec Sheet */}
              <div className="card">
                <h3 className="care-block-heading" style={{ marginBottom: 10 }}>
                  IDENTITÉ BOTANIQUE
                </h3>
                <dl className="botanical-spec-list">
                  <div className="spec-row">
                    <dt>Nom scientifique</dt>
                    <dd>{plant.botanicalName || 'Non renseigné'}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Famille</dt>
                    <dd>{guide.family}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Origine</dt>
                    <dd>{guide.origin}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Biotope naturel</dt>
                    <dd>{getOriginForArtwork(artwork).naturalHabitat}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Croissance & taille</dt>
                    <dd>
                      {getOriginForArtwork(artwork).growthPace} ·{' '}
                      {getOriginForArtwork(artwork).matureSize}
                    </dd>
                  </div>
                  <div className="spec-row">
                    <dt>Bouturage</dt>
                    <dd>{getOriginForArtwork(artwork).propagationTip}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Hygrométrie</dt>
                    <dd>{guide.humidity}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Substrat conseillé</dt>
                    <dd>{guide.substrate}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Animaux</dt>
                    <dd>{guide.toxicityLabel}</dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : null}

          {onDiagnosePlant || onOpenCareGuide ? (
            <button
              type="button"
              className="btn btn-secondary btn-block"
              title="Ouvrir l’outil de diagnostic SOS pour cette plante"
              onClick={() =>
                onDiagnosePlant ? onDiagnosePlant(plant) : onOpenCareGuide?.()
              }
            >
              <BookOpen size={16} aria-hidden="true" />
              Ouvrir SOS →
            </button>
          ) : null}
        </div>
      )}
    </>
  )
}

export function PlantDetailModal({
  plant,
  photoUrl,
  events,
  repottings,
  onClose,
  onEdit,
  onToggleArchive,
  onWatered,
  onSoilHumid,
  onEditEvent,
  onAddManualEvent,
  onOpenCareGuide,
  onOpenPots,
  onStartCutting,
  onDiagnosePlant,
  onAdjustInterval,
}: PlantDetailModalProps) {
  return (
    <BottomSheet
      open={Boolean(plant)}
      title={plant?.name ?? ''}
      onClose={onClose}
      footer={
        plant ? (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              title={
                plant.archived
                  ? 'Remettre cette plante dans votre herbier actif'
                  : 'Mettre cette plante de côté sans la supprimer'
              }
              onClick={() => onToggleArchive(plant)}
            >
              {plant.archived ? (
                <>
                  <ArchiveRestore size={16} aria-hidden="true" />
                  Restaurer
                </>
              ) : (
                <>
                  <Archive size={16} aria-hidden="true" />
                  Archiver
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              title="Modifier le nom, la pièce, l’intervalle ou les notes de cette plante"
              onClick={() => onEdit(plant)}
            >
              <Pencil size={16} aria-hidden="true" />
              Modifier la fiche
            </button>
          </>
        ) : undefined
      }
    >
      {plant ? (
        <PlantDetailContent
          key={plant.id}
          plant={plant}
          photoUrl={photoUrl}
          events={events}
          repottings={repottings}
          onWatered={onWatered}
          onSoilHumid={onSoilHumid}
          onEditEvent={onEditEvent}
          onAddManualEvent={onAddManualEvent}
          onOpenCareGuide={onOpenCareGuide}
          onOpenPots={onOpenPots}
          onStartCutting={onStartCutting}
          onDiagnosePlant={onDiagnosePlant}
          onAdjustInterval={onAdjustInterval}
        />
      ) : null}
    </BottomSheet>
  )
}

export { PlantAvatar }
