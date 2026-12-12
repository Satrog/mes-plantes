import {
  CheckCircle2,
  ChevronDown,
  MapPin,
  Sparkles,
} from 'lucide-react'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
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
  getHumidIntervalSuggestion,
  summarizeRecentCare,
} from '../utils/editorial'
import {
  readCuttings,
  subscribeCuttings,
  type CuttingRecord,
} from '../utils/cuttingsStorage'
import { getPlantNickname } from '../utils/nicknamesStorage'
import { CareRhythmChecklist } from './CareRhythmChecklist'
import { PlantAvatar } from './PlantAvatar'
import { WeekStrip } from './WeekStrip'

interface TodayViewProps {
  plants: Plant[]
  events?: PlantEvent[]
  today?: string
  photoUrls: Record<string, string>
  repottings?: RepottingPlan[]
  potItems?: PotItem[]
  showStarterBanner?: boolean
  onDismissStarterBanner?: () => void
  onSelectPlant: (plant: Plant) => void
  onWatered: (plant: Plant) => void
  onQuickHumid?: (plant: Plant) => void
  onSoilHumid: (plant: Plant) => void
  onReservoirFilled: (plant: Plant) => void
  onAdjustInterval?: (plant: Plant, suggestedDays: number) => void
  onOpenPots?: () => void
  onOpenCuttings?: () => void
  onAddPlant?: () => void
  onNotify?: (message: string) => void
}

export const TodayView = memo(function TodayView({
  plants,
  events = [],
  today: todayProp,
  photoUrls,
  repottings = [],
  onSelectPlant,
  onWatered,
  onSoilHumid,
  onAdjustInterval,
  onOpenPots,
  onOpenCuttings,
  onAddPlant,
}: TodayViewProps) {
  const [justWateredId, setJustWateredId] = useState<string | null>(null)
  const [showLater, setShowLater] = useState(false)
  const [cuttings, setCuttings] = useState<CuttingRecord[]>(() =>
    readCuttings(),
  )
  const pulseTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return subscribeCuttings(() => {
      setCuttings(readCuttings())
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
                {getPlantNickname(plant) ? (
                  <span className="plant-nickname-pill">
                    « {getPlantNickname(plant)} »
                  </span>
                ) : null}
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

        <div className="card-actions">
          <button
            type="button"
            className="btn btn-primary"
            title="Enregistrer un arrosage aujourd’hui et programmer la prochaine vérification"
            onClick={() => {
              triggerWaterPulse(plant.id)
              onWatered(plant)
            }}
          >
            <span className="btn-emoji" aria-hidden="true">
              💧
            </span>
            Arrosée
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            title="Le terreau est encore frais : reporter la vérification sans arroser"
            onClick={() => onSoilHumid(plant)}
          >
            <span className="btn-emoji" aria-hidden="true">
              🌱
            </span>
            Terreau encore humide
          </button>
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
    const nickname = getPlantNickname(plant)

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
          <span className="upcoming-row-name">
            {plant.name}
            {nickname ? ` · « ${nickname} »` : ''}
          </span>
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

  const waterDueCuttingsCount = useMemo(
    () =>
      cuttings.filter(
        (c) =>
          c.method === 'water' &&
          c.stage !== 'potted' &&
          c.lastWaterChangeAt !== null &&
          diffDays(c.lastWaterChangeAt, today) >= 4,
      ).length,
    [cuttings, today],
  )

  const readyRepottingsCount = useMemo(
    () => repottings.filter((r) => r.status === 'ready').length,
    [repottings],
  )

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
                  : `${duePlants.length} à vérifier`}
              </p>
              <p className="jungle-hero-sub">
                {allClear
                  ? nextUpcomingDays !== null
                    ? nextUpcomingDays === 1
                      ? 'Prochain : demain'
                      : `Prochain : J+${nextUpcomingDays}`
                    : 'Tout est ok'
                  : recentCare.todayCount > 0
                    ? `${recentCare.todayCount} fait${recentCare.todayCount > 1 ? 's' : ''} · ${calmCount} ok`
                    : 'Touchez le terreau'}
              </p>
            </div>
          </div>

          {allClear ? (
            <span className="jungle-hero-pill" aria-hidden="true">
              <Sparkles size={14} />
              À jour
            </span>
          ) : null}
        </section>
      ) : null}

      {waterDueCuttingsCount > 0 || readyRepottingsCount > 0 ? (
        <div
          className="today-attention-pills"
          aria-label="Autres tâches à prévoir"
        >
          {waterDueCuttingsCount > 0 ? (
            <button
              type="button"
              className="today-attention-pill is-water"
              title="Ouvrir vos boutures pour changer l’eau"
              onClick={() => onOpenCuttings?.()}
            >
              <span className="btn-emoji" aria-hidden="true">
                ✂️
              </span>
              <span>
                {waterDueCuttingsCount} eau de bouture à changer
              </span>
            </button>
          ) : null}
          {readyRepottingsCount > 0 ? (
            <button
              type="button"
              className="today-attention-pill is-repot"
              title="Ouvrir vos fournitures et rempotages prêts"
              onClick={() => onOpenPots?.()}
            >
              <span className="btn-emoji" aria-hidden="true">
                🪴
              </span>
              <span>
                {readyRepottingsCount} rempotage
                {readyRepottingsCount > 1 ? 's' : ''} prêt
                {readyRepottingsCount > 1 ? 's' : ''}
              </span>
            </button>
          ) : null}
        </div>
      ) : null}

      <CareRhythmChecklist plants={activePlants} variant="compact" />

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

        {duePlants.length === 0 ? (
          <div className="empty-state empty-state-calm">
            <div className="empty-state-badge" aria-hidden="true">
              <CheckCircle2 size={26} />
            </div>
            <h3>
              {allClear ? (
                <>
                  <span className="btn-emoji" aria-hidden="true">
                    🎉
                  </span>{' '}
                  Tout est vérifié
                </>
              ) : (
                'Tout est vérifié'
              )}
            </h3>
            {activePlants.length === 0 ? (
              onAddPlant ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={onAddPlant}
                >
                  <span className="btn-emoji" aria-hidden="true">
                    ➕
                  </span>
                  Ajouter une plante
                </button>
              ) : (
                <p>Ajoutez une plante</p>
              )
            ) : null}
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
    </>
  )
})
