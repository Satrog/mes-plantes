import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Droplets,
  GlassWater,
  HelpCircle,
  Luggage,
  MapPin,
  Sparkles,
  Sprout,
  Thermometer,
  X,
  Zap,
} from 'lucide-react'
import { Suspense, lazy, memo, useEffect, useMemo, useRef, useState } from 'react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import type { Plant, PlantEvent, PotItem, RepottingPlan } from '../types/models'
import {
  diffDays,
  formatNextCheckLabel,
  formatRelativePast,
  formatShortDate,
  getTodayParis,
} from '../utils/dates'
import {
  getAllClearMessage,
  getHumidIntervalSuggestion,
  summarizeRecentCare,
} from '../utils/editorial'
import {
  AMBIENT_TEMP_OPTIONS,
  getAmbientTempMeta,
  getParisSeason,
  readAmbientTempPreset,
  subscribeAmbientTempPreset,
  writeAmbientTempPreset,
  type AmbientTempPreset,
} from '../utils/seasonalWatering'
import { CareRhythmChecklist } from './CareRhythmChecklist'
import { PlantAvatar } from './PlantAvatar'
import { QuickTourModal } from './QuickTourModal'
import { TodayInteractiveTour } from './TodayInteractiveTour'
import { WeekStrip } from './WeekStrip'

const loadVacationModeModal = () => import('./VacationModeModal')
const VacationModeModal = lazy(() =>
  loadVacationModeModal().then((m) => ({ default: m.VacationModeModal })),
)

interface TodayViewProps {
  plants: Plant[]
  events?: PlantEvent[]
  today?: string
  photoUrls: Record<string, string>
  repottings?: RepottingPlan[]
  potItems?: PotItem[]
  showStarterBanner: boolean
  onDismissStarterBanner: () => void
  onSelectPlant: (plant: Plant) => void
  onWatered: (plant: Plant) => void
  onQuickHumid?: (plant: Plant) => void
  onSoilHumid: (plant: Plant) => void
  onReservoirFilled: (plant: Plant) => void
  onAdjustInterval?: (plant: Plant, suggestedDays: number) => void
  onOpenPots?: () => void
  onNotify?: (message: string) => void
}

export const TodayView = memo(function TodayView({
  plants,
  events = [],
  today: todayProp,
  photoUrls,
  showStarterBanner,
  onDismissStarterBanner,
  onSelectPlant,
  onWatered,
  onQuickHumid,
  onSoilHumid,
  onReservoirFilled,
  onAdjustInterval,
  onNotify,
}: TodayViewProps) {
  const [justWateredId, setJustWateredId] = useState<string | null>(null)
  const [showLater, setShowLater] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const [guideTourOpen, setGuideTourOpen] = useState(false)
  const [vacationOpen, setVacationOpen] = useState(false)
  const [ambientPreset, setAmbientPreset] = useState<AmbientTempPreset>(() =>
    readAmbientTempPreset(),
  )
  const pulseTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return subscribeAmbientTempPreset(() => {
      setAmbientPreset(readAmbientTempPreset())
    })
  }, [])

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current)
      }
    }
  }, [])

  const triggerWaterPulse = (plantId: string) => {
    setJustWateredId(plantId)
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current)
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setJustWateredId(null)
    }, 950)
  }

  const today = todayProp ?? getTodayParis()

  const {
    activePlants,
    duePlants,
    upcomingPlants,
    thisWeekPlants,
    laterPlants,
  } = useMemo(() => {
    const active = plants.filter((p) => !p.archived)

    const due = active
      .filter((p) => !p.nextCheckDate || p.nextCheckDate <= today)
      .sort((a, b) => {
        if (!a.nextCheckDate && b.nextCheckDate) return -1
        if (a.nextCheckDate && !b.nextCheckDate) return 1
        if (a.nextCheckDate && b.nextCheckDate) {
          const cmp = a.nextCheckDate.localeCompare(b.nextCheckDate)
          if (cmp !== 0) return cmp
        }
        return a.name.localeCompare(b.name, 'fr')
      })

    const upcoming = active
      .filter((p) => p.nextCheckDate && p.nextCheckDate > today)
      .sort((a, b) => {
        const cmp = (a.nextCheckDate ?? '').localeCompare(b.nextCheckDate ?? '')
        return cmp !== 0 ? cmp : a.name.localeCompare(b.name, 'fr')
      })

    const thisWeek = upcoming.filter(
      (p) => p.nextCheckDate && diffDays(today, p.nextCheckDate) <= 7,
    )
    const later = upcoming.filter(
      (p) => p.nextCheckDate && diffDays(today, p.nextCheckDate) > 7,
    )

    return {
      activePlants: active,
      duePlants: due,
      upcomingPlants: upcoming,
      thisWeekPlants: thisWeek,
      laterPlants: later,
    }
  }, [plants, today])

  const humidSuggestionsByPlantId = useMemo(() => {
    const map = new Map<string, number>()
    if (!onAdjustInterval) return map
    for (const plant of duePlants) {
      const suggested = getHumidIntervalSuggestion(plant, events)
      if (suggested !== null) {
        map.set(plant.id, suggested)
      }
    }
    return map
  }, [duePlants, events, onAdjustInterval])

  const laterIsExpanded = showLater || thisWeekPlants.length === 0

  const renderDueCard = (plant: Plant) => {
    const status = formatNextCheckLabel(plant.nextCheckDate, today)
    const photoUrl = plant.photoId ? photoUrls[plant.photoId] ?? null : null

    const lastWateredText = plant.lastWateredDate
      ? `Dernier arrosage : ${formatRelativePast(plant.lastWateredDate, today)}`
      : 'Dernier arrosage inconnu'

    const lastReservoirText =
      plant.wateringMode === 'reservoir' && plant.lastReservoirFillDate
        ? `Réserve ${formatRelativePast(plant.lastReservoirFillDate, today)}`
        : null

    return (
      <article key={plant.id} className="card today-card card-due">
        <div className="plant-card-top">
          <button
            type="button"
            className="plant-card-trigger"
            onClick={() => onSelectPlant(plant)}
          >
            <PlantAvatar
              photoUrl={photoUrl}
              name={plant.name}
              artwork={getArtworkKeyForPlant(plant)}
              size={56}
            />
            <div className="plant-info">
              <div className="plant-name-row">
                <h3 className="plant-name">{plant.name}</h3>
              </div>

              <div className="meta-row">
                <span
                  className={`chip ${status.isDue ? 'chip-due' : 'chip-green'}`}
                >
                  {status.label}
                </span>
                <span
                  className={`chip ${plant.location ? '' : 'chip-muted'}`}
                >
                  <MapPin size={12} aria-hidden="true" />
                  {plant.location || 'Pièce à définir'}
                </span>
                {plant.wateringMode === 'reservoir' ? (
                  <span className="chip chip-teal">Pot à réserve</span>
                ) : null}
              </div>

              <p className="last-watered-line">
                <span>{lastWateredText}</span>
                {lastReservoirText ? <span>{lastReservoirText}</span> : null}
              </p>
            </div>
          </button>
        </div>

        <div className="criteria-box criteria-box-compact">
          <span className="criteria-label">À vérifier</span>
          <span className="criteria-text">
            {plant.wateringCriteria ||
              'Vérifier l’humidité du terreau au toucher.'}
          </span>
        </div>

        {(() => {
          const suggestedDays = humidSuggestionsByPlantId.get(plant.id) ?? null
          if (!suggestedDays) return null
          return (
            <button
              type="button"
              className="rhythm-nudge-pill"
              onClick={() => onAdjustInterval?.(plant, suggestedDays)}
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>
                Souvent humide · espacer à <strong>{suggestedDays} j</strong> ?
              </span>
            </button>
          )
        })()}

        <div
          className={`card-actions ${onQuickHumid ? 'card-actions-compact' : ''}`}
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              triggerWaterPulse(plant.id)
              onWatered(plant)
            }}
          >
            <Droplets size={16} aria-hidden="true" />
            Arrosée
          </button>

          {onQuickHumid ? (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onQuickHumid(plant)}
                title="Terreau encore humide : reporter directement de 2 jours"
              >
                <Sprout size={16} aria-hidden="true" />
                Humide +2 j
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-icon-compact"
                onClick={() => onSoilHumid(plant)}
                aria-label="Terreau encore humide · autre délai"
                title="Terreau encore humide · autre délai"
              >
                <Clock size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onSoilHumid(plant)}
            >
              <Sprout size={16} aria-hidden="true" />
              Terreau encore humide
            </button>
          )}

          {plant.wateringMode === 'reservoir' ? (
            <button
              type="button"
              className="btn btn-teal card-actions-full"
              onClick={() => {
                triggerWaterPulse(plant.id)
                onReservoirFilled(plant)
              }}
            >
              <GlassWater size={16} aria-hidden="true" />
              Réserve remplie
            </button>
          ) : null}
        </div>
      </article>
    )
  }

  const renderUpcomingRow = (plant: Plant) => {
    const photoUrl = plant.photoId ? photoUrls[plant.photoId] ?? null : null
    const daysUntil = plant.nextCheckDate
      ? Math.max(1, diffDays(today, plant.nextCheckDate))
      : 1
    const shortDate = plant.nextCheckDate
      ? formatShortDate(plant.nextCheckDate)
      : null

    return (
      <button
        key={plant.id}
        type="button"
        className={`upcoming-row ${justWateredId === plant.id ? 'just-watered' : ''}`}
        onClick={() => onSelectPlant(plant)}
      >
        <PlantAvatar
          photoUrl={photoUrl}
          name={plant.name}
          artwork={getArtworkKeyForPlant(plant)}
          size={44}
        />
        <span className="upcoming-row-main">
          <span className="upcoming-row-name">{plant.name}</span>
          <span className="upcoming-row-meta">
            {plant.location ? (
              <span className="upcoming-row-location">
                <MapPin size={12} aria-hidden="true" />
                {plant.location}
              </span>
            ) : null}
            {shortDate ? (
              <span className="upcoming-row-location">· {shortDate}</span>
            ) : null}
            {plant.wateringMode === 'reservoir' ? (
              <span className="upcoming-row-reservoir">· Réserve</span>
            ) : null}
          </span>
        </span>
        <span
          className={`chip ${daysUntil <= 2 ? 'chip-due' : 'chip-green'} upcoming-row-pill`}
        >
          {daysUntil === 1 ? 'Demain' : `Dans ${daysUntil} j`}
        </span>
      </button>
    )
  }

  const recentCare = useMemo(
    () => summarizeRecentCare(events, today),
    [events, today],
  )

  const totalActive = activePlants.length
  const calmCount = Math.max(0, totalActive - duePlants.length)
  const calmRatio = totalActive > 0 ? calmCount / totalActive : 1
  const allClear = totalActive > 0 && duePlants.length === 0
  const ringRadius = 21
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference * (1 - calmRatio)

  const nextUpcomingPlant = upcomingPlants[0] ?? null
  const nextUpcomingDays =
    nextUpcomingPlant?.nextCheckDate
      ? Math.max(1, diffDays(today, nextUpcomingPlant.nextCheckDate))
      : null

  return (
    <>
      {totalActive > 0 ? (
        <section
          className={`jungle-hero ${allClear ? 'is-calm' : 'has-due'}`}
          aria-label="Météo de votre jungle"
        >
          <div className="jungle-hero-main">
            <div className="jungle-hero-ring" aria-hidden="true">
              <svg viewBox="0 0 52 52" className="jungle-hero-svg">
                <circle
                  cx="26"
                  cy="26"
                  r={ringRadius}
                  className="jungle-ring-track"
                />
                <circle
                  cx="26"
                  cy="26"
                  r={ringRadius}
                  className="jungle-ring-fill"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="jungle-hero-ratio">
                {calmCount}/{totalActive}
              </span>
            </div>

            <div className="jungle-hero-copy">
              <p className="jungle-hero-title">
                {allClear
                  ? 'Jungle sereine'
                  : `${duePlants.length} terreau${duePlants.length > 1 ? 'x' : ''} à sentir`}
              </p>
              <p className="jungle-hero-sub">
                {allClear
                  ? nextUpcomingDays !== null
                    ? `Prochain coucou ${nextUpcomingDays === 1 ? 'demain' : `dans ${nextUpcomingDays} j`}${
                        recentCare.last7DaysCount > 0
                          ? ` · ${recentCare.last7DaysCount} soin${recentCare.last7DaysCount > 1 ? 's' : ''} sur 7 j`
                          : ''
                      }`
                    : 'Vos plantes respirent tranquillement.'
                  : recentCare.todayCount > 0
                    ? `${recentCare.todayCount} geste${recentCare.todayCount > 1 ? 's' : ''} déjà fait${recentCare.todayCount > 1 ? 's' : ''} aujourd’hui · ${calmCount} tranquille${calmCount > 1 ? 's' : ''}`
                    : 'Touchez le terreau avant d’arroser — 2 minutes suffisent.'}
              </p>
            </div>
          </div>

          {duePlants.length >= 2 ? (
            <button
              type="button"
              className="btn btn-primary quick-tour-launch jungle-hero-cta"
              onClick={() => setTourOpen(true)}
            >
              <Zap size={15} aria-hidden="true" />
              Tournée express
            </button>
          ) : allClear ? (
            <span className="jungle-hero-pill" aria-hidden="true">
              <Sparkles size={14} />
              À jour
            </span>
          ) : null}
        </section>
      ) : null}

      {(() => {
        const parisSeason = getParisSeason(today)
        const ambientMeta = getAmbientTempMeta(ambientPreset)
        return (
          <details
            className="paris-climate-bar"
            aria-label="Saison à Paris et température ambiante"
          >
            <summary className="paris-climate-summary">
              <span className="paris-climate-summary-main">
                <Thermometer size={14} aria-hidden="true" />
                <strong>{parisSeason.label}</strong>
                <span className="paris-climate-sep">·</span>
                <span>{ambientMeta.shortLabel}</span>
              </span>
              <span className="paris-climate-toggle">
                Ajuster
                <ChevronDown
                  size={14}
                  className="paris-climate-chevron"
                  aria-hidden="true"
                />
              </span>
            </summary>
            <div className="paris-climate-body">
              <p className="paris-climate-tip">{parisSeason.summary}</p>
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
              <p className="paris-climate-sub">{ambientMeta.hint}</p>
            </div>
          </details>
        )
      })()}

      {showStarterBanner ? (
        <div className="info-banner" role="note">
          <p>
            <strong>Points de départ :</strong> ajustez ces 5 fiches à votre
            lumière et votre appartement. Ici, on touche le terreau avant
            d’arroser.
          </p>
          <button
            type="button"
            className="info-banner-close"
            onClick={onDismissStarterBanner}
            aria-label="Masquer le conseil"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <section className="section-block" aria-labelledby="due-heading">
        <div className="section-header">
          <h2 id="due-heading" className="section-title">
            Terreau à vérifier
            <span
              className={`count-pill ${duePlants.length > 0 ? 'attention' : ''}`}
            >
              {duePlants.length}
            </span>
          </h2>
          <div className="today-header-tools">
            <button
              type="button"
              className="today-guide-trigger"
              onPointerDown={() => void loadVacationModeModal().catch(() => {})}
              onClick={() => setVacationOpen(true)}
              aria-label="Ouvrir le mode Vacances et fiche Garde de plantes"
            >
              <Luggage size={15} aria-hidden="true" />
              Vacances
            </button>
            <button
              type="button"
              className="today-guide-trigger"
              onClick={() => setGuideTourOpen(true)}
              aria-label="Ouvrir le guide rapide des boutons"
            >
              <HelpCircle size={15} aria-hidden="true" />
              Guide
            </button>
          </div>
        </div>

        {vacationOpen ? (
          <Suspense fallback={null}>
            <VacationModeModal
              open
              plants={plants}
              photoUrls={photoUrls}
              today={today}
              onClose={() => setVacationOpen(false)}
              onNotify={onNotify}
            />
          </Suspense>
        ) : null}

        {guideTourOpen ? (
          <TodayInteractiveTour
            open
            onClose={() => setGuideTourOpen(false)}
          />
        ) : null}

        {tourOpen ? (
          <QuickTourModal
            open
            duePlants={duePlants}
            today={today}
            photoUrls={photoUrls}
            onClose={() => setTourOpen(false)}
            onWatered={onWatered}
            onQuickHumid={onQuickHumid}
            onSoilHumid={onSoilHumid}
            onReservoirFilled={onReservoirFilled}
          />
        ) : null}
        {duePlants.length === 0 ? (
          <div className="empty-state empty-state-calm">
            <div className="empty-state-badge" aria-hidden="true">
              <CheckCircle2 size={26} />
            </div>
            <h3>Tout est vérifié pour aujourd’hui</h3>
            <p>
              {activePlants.length === 0
                ? 'Ajoutez votre première plante dans l’onglet Plantes pour démarrer votre herbier.'
                : getAllClearMessage(today)}
            </p>
            {activePlants.length > 0 && recentCare.todayCount > 0 ? (
              <div className="empty-state-stats">
                <span className="chip chip-green">
                  {recentCare.todayCount} geste
                  {recentCare.todayCount > 1 ? 's' : ''} aujourd’hui
                </span>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="cards-grid">
            {duePlants.map((plant) => renderDueCard(plant))}
          </div>
        )}
      </section>

      {upcomingPlants.length > 0 ? (
        <section
          className="section-block"
          aria-labelledby="upcoming-heading"
        >
          <div className="section-header">
            <h2 id="upcoming-heading" className="section-title">
              Prochaines vérifications
              <span className="count-pill">{upcomingPlants.length}</span>
            </h2>
          </div>

          <WeekStrip
            activePlants={activePlants}
            today={today}
            photoUrls={photoUrls}
            onSelectPlant={onSelectPlant}
          />

          {thisWeekPlants.length > 0 ? (
            <div className="rhythm-group">
              <div className="rhythm-group-header">
                <span className="rhythm-group-label">
                  Cette semaine (J+1 → J+7)
                </span>
                <span className="rhythm-group-count">
                  {thisWeekPlants.length}
                </span>
              </div>
              <div className="upcoming-list">
                {thisWeekPlants.map((plant) => renderUpcomingRow(plant))}
              </div>
            </div>
          ) : null}

          {laterPlants.length > 0 ? (
            <div className="rhythm-group">
              {thisWeekPlants.length > 0 ? (
                <button
                  type="button"
                  className="rhythm-later-toggle"
                  aria-expanded={laterIsExpanded}
                  onClick={() => setShowLater((prev) => !prev)}
                >
                  <span>
                    Plus tard (&gt; 7 j) · {laterPlants.length} plante
                    {laterPlants.length > 1 ? 's' : ''} tranquille
                    {laterPlants.length > 1 ? 's' : ''}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`rhythm-later-chevron ${laterIsExpanded ? 'rotated' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <div className="rhythm-group-header">
                  <span className="rhythm-group-label">Plus tard (&gt; 7 j)</span>
                  <span className="rhythm-group-count">
                    {laterPlants.length}
                  </span>
                </div>
              )}

              {laterIsExpanded ? (
                <div className="upcoming-list">
                  {laterPlants.map((plant) => renderUpcomingRow(plant))}
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      <CareRhythmChecklist plants={activePlants} variant="compact" />
    </>
  )
})
