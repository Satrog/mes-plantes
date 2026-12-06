import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Home,
  LampDesk,
  MapPin,
  Sun,
  SunMedium,
  XCircle,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { getArtworkKeyForPlant, type GaugeLevel } from '../data/careGuides'
import type { Plant } from '../types/models'
import {
  evaluateLightPlacement,
  ROOM_LIGHT_OPTIONS,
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

function renderLightIcon(level: GaugeLevel) {
  if (level === 1) return <Cloud size={17} aria-hidden="true" />
  if (level === 2) return <SunMedium size={17} aria-hidden="true" />
  return <Sun size={17} aria-hidden="true" />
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
            <p className="placement-sub">
              Testez un niveau de lumière ou l’une de vos pièces (fenêtre /
              lampe) pour savoir quelles plantes s’y plairont.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onPointerDown={() => void loadRoomsManagerModal().catch(() => {})}
          onClick={() => setRoomsOpen(true)}
        >
          <Home size={14} aria-hidden="true" />
          Mes pièces
        </button>
      </div>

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
              <span className="placement-light-icon">
                {renderLightIcon(option.level)}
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
