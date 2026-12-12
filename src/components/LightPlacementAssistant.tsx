import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  LampDesk,
  MapPin,
  SunMedium,
  XCircle,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { getArtworkKeyForPlant, type GaugeLevel } from '../data/careGuides'
import type { Plant } from '../types/models'
import {
  evaluateLightPlacement,
  findLightMismatches,
  readIgnoredLightPlantIds,
  ROOM_LIGHT_OPTIONS,
  writeIgnoredLightPlantIds,
  type PlacementEntry,
} from '../utils/lightPlacement'
import {
  getLightSourceMeta,
  readRoomSpots,
  subscribeRoomSpots,
  type RoomSpot,
} from '../utils/roomsStorage'
import { PlantAvatar } from './PlantAvatar'

const loadRoomsManagerModal = () => import('./RoomsManagerModal')
const RoomsManagerModal = lazy(() =>
  loadRoomsManagerModal().then((m) => ({ default: m.RoomsManagerModal })),
)

interface LightPlacementAssistantProps {
  plants: Plant[]
  photoUrls?: Record<string, string>
  onSelectPlant?: (plant: Plant) => void
}

function renderLightEmoji(level: GaugeLevel) {
  if (level === 1) return '☁️'
  if (level === 2) return '🌤️'
  return '☀️'
}

export function LightPlacementAssistant({
  plants,
  photoUrls = {},
  onSelectPlant,
}: LightPlacementAssistantProps) {
  const [selectedLight, setSelectedLight] = useState<GaugeLevel>(2)
  const [roomSpots, setRoomSpots] = useState<RoomSpot[]>(() => readRoomSpots())
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null)
  const [roomsOpen, setRoomsOpen] = useState(false)
  const [auditOpenOverride, setAuditOpenOverride] = useState<boolean | null>(
    null,
  )
  const [showIgnored, setShowIgnored] = useState(false)
  const [ignoredIds, setIgnoredIds] = useState<string[]>(() =>
    readIgnoredLightPlantIds(),
  )

  useEffect(() => {
    return subscribeRoomSpots(() => {
      setRoomSpots(readRoomSpots())
    })
  }, [])

  const selectedSpot = useMemo(
    () => roomSpots.find((s) => s.id === selectedSpotId) ?? null,
    [roomSpots, selectedSpotId],
  )

  const effectiveLight: GaugeLevel = selectedSpot
    ? getLightSourceMeta(selectedSpot.lightSource).lightLevel
    : selectedLight

  const activePlants = useMemo(
    () => plants.filter((p) => !p.archived),
    [plants],
  )
  const groups = useMemo(
    () => evaluateLightPlacement(activePlants, effectiveLight),
    [activePlants, effectiveLight],
  )
  const allMismatches = useMemo(
    () => findLightMismatches(activePlants, roomSpots),
    [activePlants, roomSpots],
  )
  const ignoredSet = useMemo(() => new Set(ignoredIds), [ignoredIds])
  const visibleMismatches = useMemo(
    () => allMismatches.filter((m) => !ignoredSet.has(m.plant.id)),
    [allMismatches, ignoredSet],
  )
  const ignoredMismatches = useMemo(
    () => allMismatches.filter((m) => ignoredSet.has(m.plant.id)),
    [allMismatches, ignoredSet],
  )
  const showAudit = auditOpenOverride ?? visibleMismatches.length > 0

  const handleIgnorePlant = (plantId: string) => {
    setAuditOpenOverride(true)
    const next = Array.from(new Set([...ignoredIds, plantId]))
    setIgnoredIds(next)
    writeIgnoredLightPlantIds(next)
  }

  const handleRestorePlant = (plantId: string) => {
    const next = ignoredIds.filter((id) => id !== plantId)
    setIgnoredIds(next)
    writeIgnoredLightPlantIds(next)
  }

  const selectedOption =
    ROOM_LIGHT_OPTIONS.find((opt) => opt.level === effectiveLight) ??
    ROOM_LIGHT_OPTIONS[1]

  const renderGroup = (
    key: 'ideal' | 'caution' | 'avoid',
    title: string,
    entries: PlacementEntry[],
  ) => {
    if (entries.length === 0) return null

    const Icon =
      key === 'ideal'
        ? CheckCircle2
        : key === 'caution'
          ? AlertTriangle
          : XCircle

    return (
      <div className={`placement-group placement-group-${key}`}>
        <div className="placement-group-head">
          <Icon size={15} aria-hidden="true" />
          <span>{title}</span>
          <span className="placement-group-count">{entries.length}</span>
        </div>

        <div className="placement-items">
          {entries.map(({ plant, tip }) => {
            const photoUrl = plant.photoId
              ? (photoUrls[plant.photoId] ?? null)
              : null
            const content = (
              <>
                <PlantAvatar
                  photoUrl={photoUrl}
                  name={plant.name}
                  artwork={getArtworkKeyForPlant(plant)}
                  size={38}
                />
                <div className="placement-item-body">
                  <div className="placement-item-top">
                    <span className="placement-item-name">{plant.name}</span>
                    {plant.location.trim() ? (
                      <span className="placement-item-room">
                        <MapPin size={11} aria-hidden="true" />
                        {plant.location.trim()}
                      </span>
                    ) : null}
                  </div>
                  <p className="placement-item-tip">{tip}</p>
                </div>
                {onSelectPlant ? (
                  <ChevronRight
                    size={16}
                    className="placement-item-arrow"
                    aria-hidden="true"
                  />
                ) : null}
              </>
            )

            return onSelectPlant ? (
              <button
                key={plant.id}
                type="button"
                className="placement-item placement-item-btn"
                onClick={() => onSelectPlant(plant)}
              >
                {content}
              </button>
            ) : (
              <div key={plant.id} className="placement-item">
                {content}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <section
      className="placement-assistant"
      aria-labelledby="placement-assistant-heading"
    >
      <div className="placement-head placement-head-row">
        <div className="placement-head-main">
          <span className="placement-head-icon" aria-hidden="true">
            <SunMedium size={18} />
          </span>
          <div>
            <h3 id="placement-assistant-heading" className="placement-title">
              Où placer mes plantes ?
            </h3>
          </div>
        </div>
        <div className="placement-head-actions">
          <button
            type="button"
            className={`btn btn-sm ${
              showAudit
                ? 'btn-primary'
                : visibleMismatches.length > 0
                  ? 'btn-secondary'
                  : 'btn-secondary'
            }`}
            aria-expanded={showAudit}
            title="Vérifier quelles plantes n’ont pas un éclairage adapté"
            onClick={() => setAuditOpenOverride(!showAudit)}
          >
            <span className="btn-emoji" aria-hidden="true">
              {visibleMismatches.length > 0 ? '⚠️' : '✅'}
            </span>
            Vérifier l’éclairage
            {visibleMismatches.length > 0 ? ` (${visibleMismatches.length})` : ''}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            title="Gérer les pièces de votre appartement et leur lumière"
            onPointerDown={() => void loadRoomsManagerModal().catch(() => {})}
            onClick={() => setRoomsOpen(true)}
          >
            <span className="btn-emoji" aria-hidden="true">
              🏠
            </span>
            Mes pièces
          </button>
        </div>
      </div>

      {showAudit ? (
        <div
          className="light-audit-panel"
          role="region"
          aria-label="Vérification de l’éclairage des plantes"
        >
          {visibleMismatches.length === 0 ? (
            <div className="light-audit-ok">
              <span className="btn-emoji" aria-hidden="true">
                ✅
              </span>
              <span>
                {roomSpots.length === 0 && allMismatches.length === 0
                  ? 'Aucune alerte détectée (configurez vos pièces pour un contrôle précis).'
                  : 'Toutes vos plantes sont bien placées.'}
              </span>
            </div>
          ) : (
            <div className="light-audit-list">
              {visibleMismatches.map((item) => {
                const photoUrl = item.plant.photoId
                  ? (photoUrls[item.plant.photoId] ?? null)
                  : null
                return (
                  <article
                    key={item.plant.id}
                    className={`light-audit-card severity-${item.severity}`}
                  >
                    <div className="light-audit-top">
                      <button
                        type="button"
                        className="light-audit-plant-btn"
                        onClick={() => onSelectPlant?.(item.plant)}
                        disabled={!onSelectPlant}
                      >
                        <PlantAvatar
                          photoUrl={photoUrl}
                          name={item.plant.name}
                          artwork={getArtworkKeyForPlant(item.plant)}
                          size={40}
                        />
                        <div className="light-audit-info">
                          <div className="light-audit-name-row">
                            <strong className="light-audit-name">
                              {item.plant.name}
                            </strong>
                            <span
                              className={`chip ${
                                item.severity === 'avoid' ? 'chip-due' : 'chip-week'
                              }`}
                            >
                              {item.direction === 'too_dark'
                                ? 'Trop sombre'
                                : 'Trop fort'}
                            </span>
                          </div>
                          <span className="light-audit-meta">
                            Actuel : {item.currentLabel} · Idéal :{' '}
                            {item.idealLabel}
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm light-audit-ignore-btn"
                        title="Ignorer si vous considérez que cette plante est à la bonne place"
                        onClick={() => handleIgnorePlant(item.plant.id)}
                      >
                        <span className="btn-emoji" aria-hidden="true">
                          🙈
                        </span>
                        Ignorer
                      </button>
                    </div>
                    <p className="light-audit-reco">
                      <span className="btn-emoji" aria-hidden="true">
                        💡
                      </span>
                      {item.recommendation}
                    </p>
                  </article>
                )
              })}
            </div>
          )}

          {ignoredMismatches.length > 0 ? (
            <div className="light-audit-ignored-wrap">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-expanded={showIgnored}
                onClick={() => setShowIgnored((prev) => !prev)}
              >
                <span className="btn-emoji" aria-hidden="true">
                  🙈
                </span>
                Ignorées ({ignoredMismatches.length})
              </button>
              {showIgnored ? (
                <div className="light-audit-ignored-list">
                  {ignoredMismatches.map((item) => (
                    <div key={item.plant.id} className="light-audit-ignored-row">
                      <span>
                        <strong>{item.plant.name}</strong> · {item.currentLabel}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleRestorePlant(item.plant.id)}
                      >
                        Rétablir
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {roomSpots.length > 0 ? (
        <div
          className="placement-saved-rooms"
          role="group"
          aria-label="Tester une de mes pièces enregistrées"
        >
          {roomSpots.map((spot) => {
            const meta = getLightSourceMeta(spot.lightSource)
            const active = selectedSpot?.id === spot.id
            return (
              <button
                key={spot.id}
                type="button"
                className={`filter-pill ${active ? 'active' : ''}`}
                aria-pressed={active}
                onClick={() =>
                  setSelectedSpotId(active ? null : spot.id)
                }
              >
                {spot.lightSource === 'grow_lamp' ? (
                  <LampDesk size={13} aria-hidden="true" />
                ) : (
                  <MapPin size={13} aria-hidden="true" />
                )}
                {spot.name} · {meta.shortLabel}
              </button>
            )
          })}
        </div>
      ) : null}

      <div
        className="placement-light-picker"
        role="group"
        aria-label="Niveau de lumière de l’emplacement"
      >
        {ROOM_LIGHT_OPTIONS.map((option) => {
          const active = !selectedSpot && option.level === selectedLight
          return (
            <button
              key={option.level}
              type="button"
              className={`placement-light-btn ${active ? 'active' : ''}`}
              aria-pressed={active}
              onClick={() => {
                setSelectedSpotId(null)
                setSelectedLight(option.level)
              }}
            >
              <span className="placement-light-icon" aria-hidden="true">
                {renderLightEmoji(option.level)}
              </span>
              <span className="placement-light-label">{option.shortLabel}</span>
            </button>
          )
        })}
      </div>

      <p className="placement-hint" role="status" aria-live="polite">
        {selectedSpot ? (
          <>
            <strong>
              {selectedSpot.name} (
              {getLightSourceMeta(selectedSpot.lightSource).label}) :
            </strong>{' '}
            {selectedSpot.distanceNote ||
              getLightSourceMeta(selectedSpot.lightSource).hint}
          </>
        ) : (
          <>
            <strong>{selectedOption.label} :</strong> {selectedOption.hint}
          </>
        )}
      </p>

      {activePlants.length === 0 ? (
        <p className="placement-empty">
          Ajoutez vos plantes dans l’herbier pour obtenir des recommandations de
          placement personnalisées.
        </p>
      ) : (
        <div className="placement-results">
          {renderGroup('ideal', 'Idéal ici', groups.ideal)}
          {renderGroup('caution', 'Acceptable avec précaution', groups.caution)}
          {renderGroup('avoid', 'À éviter ici', groups.avoid)}
        </div>
      )}

      {roomsOpen ? (
        <Suspense fallback={null}>
          <RoomsManagerModal
            open
            plants={plants}
            onClose={() => setRoomsOpen(false)}
          />
        </Suspense>
      ) : null}
    </section>
  )
}
