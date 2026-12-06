import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  Droplets,
  GlassWater,
  MapPin,
  Package,
  Sparkles,
  Sprout,
  X,
  Zap,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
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
import { CareRhythmChecklist } from './CareRhythmChecklist'
import { PlantAvatar } from './PlantAvatar'
import { QuickTourModal } from './QuickTourModal'
import { WeekStrip } from './WeekStrip'

interface TodayViewProps {
  plants: Plant[]
  events?: PlantEvent[]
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
}

export function TodayView({
  plants,
  events = [],
  photoUrls,
  repottings = [],
  potItems = [],
  showStarterBanner,
  onDismissStarterBanner,
  onSelectPlant,
  onWatered,
  onQuickHumid,
  onSoilHumid,
  onReservoirFilled,
  onAdjustInterval,
  onOpenPots,
}: TodayViewProps) {
  const [justWateredId, setJustWateredId] = useState<string | null>(null)
  const [showLater, setShowLater] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const pulseTimerRef = useRef<number | null>(null)
  const weekSectionRef = useRef<HTMLDivElement | null>(null)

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

  const today = getTodayParis()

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

  const { readyRepottingsCount, openRepottingsCount, toBuyCount } = useMemo(() => {
    let ready = 0
    let open = 0
    for (const r of repottings) {
      if (r.status === 'ready') ready += 1
      if (r.status !== 'done') open += 1
    }
    let toBuy = 0
    for (const item of potItems) {
      if (item.status === 'to_buy') toBuy += item.quantity
    }
    return {
      readyRepottingsCount: ready,
      openRepottingsCount: open,
      toBuyCount: toBuy,
    }
  }, [repottings, potItems])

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
          const suggestedDays = onAdjustInterval
            ? getHumidIntervalSuggestion(plant, events)
            : null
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

        <div className="card-actions">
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
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onQuickHumid(plant)}
              title="Terreau encore humide : reporter directement de 2 jours"
            >
              <Sprout size={16} aria-hidden="true" />
              Humide +2 j
            </button>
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

          {onQuickHumid ? (
            <button
              type="button"
              className="btn-inline-subtle card-actions-full"
              onClick={() => onSoilHumid(plant)}
            >
              <Clock size={14} aria-hidden="true" />
              Terreau encore humide · autre délai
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

  const potsSummaryValue =
    readyRepottingsCount > 0
      ? `${readyRepottingsCount} prêt${readyRepottingsCount > 1 ? 's' : ''}`
      : toBuyCount > 0
        ? `${toBuyCount} achat${toBuyCount > 1 ? 's' : ''}`
        : openRepottingsCount > 0
          ? `${openRepottingsCount} prévu${openRepottingsCount > 1 ? 's' : ''}`
          : 'Calme'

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

      <section
        className={`pulse-strip ${duePlants.length > 0 ? 'has-due' : 'all-clear'}`}
        aria-label="Synthèse de vos rythmes"
      >
        <div
          className={`pulse-tile ${duePlants.length > 0 ? 'pulse-tile-due' : 'pulse-tile-ok'}`}
        >
          <span className="pulse-tile-kicker">
            <Droplets size={13} aria-hidden="true" />
            Aujourd’hui
          </span>
          <strong className="pulse-tile-value">
            {duePlants.length > 0
              ? `${duePlants.length} à vérifier`
              : 'Tout vérifié'}
          </strong>
        </div>

        <button
          type="button"
          className="pulse-tile pulse-tile-btn"
          onClick={() => {
            weekSectionRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            })
          }}
          disabled={upcomingPlants.length === 0}
        >
          <span className="pulse-tile-kicker">
            <CalendarDays size={13} aria-hidden="true" />
            Cette semaine
          </span>
          <strong className="pulse-tile-value">
            {thisWeekPlants.length > 0
              ? `${thisWeekPlants.length} à venir`
              : 'Semaine paisible'}
          </strong>
        </button>

        <button
          type="button"
          className={`pulse-tile pulse-tile-btn ${
            readyRepottingsCount > 0 || toBuyCount > 0 ? 'pulse-tile-teal' : ''
          }`}
          onClick={onOpenPots}
          disabled={!onOpenPots}
        >
          <span className="pulse-tile-kicker">
            <Package size={13} aria-hidden="true" />
            Saison & pots
          </span>
          <strong className="pulse-tile-value">{potsSummaryValue}</strong>
        </button>
      </section>

      <WeekStrip
        activePlants={activePlants}
        today={today}
        photoUrls={photoUrls}
        onSelectPlant={onSelectPlant}
      />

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
        </div>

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
            {activePlants.length > 0 &&
            (recentCare.todayCount > 0 ||
              recentCare.last7DaysCount > 0 ||
              nextUpcomingDays !== null) ? (
              <div className="empty-state-stats">
                {recentCare.todayCount > 0 ? (
                  <span className="chip chip-green">
                    {recentCare.todayCount} geste
                    {recentCare.todayCount > 1 ? 's' : ''} aujourd’hui
                  </span>
                ) : null}
                {recentCare.last7DaysCount > 0 ? (
                  <span className="chip">
                    {recentCare.last7DaysCount} soin
                    {recentCare.last7DaysCount > 1 ? 's' : ''} sur 7 j
                  </span>
                ) : null}
                {nextUpcomingDays !== null ? (
                  <span className="chip chip-muted">
                    Prochaine vérif.{' '}
                    {nextUpcomingDays === 1
                      ? 'demain'
                      : `dans ${nextUpcomingDays} j`}
                  </span>
                ) : null}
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
          ref={weekSectionRef}
          className="section-block"
          aria-labelledby="upcoming-heading"
        >
          <div className="section-header">
            <h2 id="upcoming-heading" className="section-title">
              Prochaines vérifications
              <span className="count-pill">{upcomingPlants.length}</span>
            </h2>
          </div>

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
}
