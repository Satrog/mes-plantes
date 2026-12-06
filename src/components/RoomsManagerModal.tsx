import {
  CloudSun,
  Home,
  LampDesk,
  Moon,
  Pencil,
  Plus,
  Sun,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { Plant } from '../types/models'
import {
  LIGHT_SOURCE_OPTIONS,
  evaluatePlantInRoomSpot,
  getLightSourceMeta,
  readRoomSpots,
  subscribeRoomSpots,
  writeRoomSpots,
  type LightSourceType,
  type RoomSpot,
} from '../utils/roomsStorage'
import { BottomSheet } from './BottomSheet'

interface RoomsManagerModalProps {
  open: boolean
  plants: Plant[]
  onClose: () => void
  onNotify?: (message: string) => void
}

function renderLightSourceIcon(type: LightSourceType, size = 15) {
  switch (type) {
    case 'window_sunny':
      return <Sun size={size} aria-hidden="true" />
    case 'window_indirect':
      return <CloudSun size={size} aria-hidden="true" />
    case 'grow_lamp':
      return <LampDesk size={size} aria-hidden="true" />
    case 'low_light':
      return <Moon size={size} aria-hidden="true" />
  }
}

export function RoomsManagerModal({
  open,
  plants,
  onClose,
  onNotify,
}: RoomsManagerModalProps) {
  const [spots, setSpots] = useState<RoomSpot[]>(() => readRoomSpots())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [lightSource, setLightSource] =
    useState<LightSourceType>('window_indirect')
  const [distanceNote, setDistanceNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return subscribeRoomSpots(() => {
      setSpots(readRoomSpots())
    })
  }, [])

  const activePlants = useMemo(
    () => plants.filter((p) => !p.archived),
    [plants],
  )

  if (!open) return null

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setLightSource('window_indirect')
    setDistanceNote('')
    setError(null)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Indiquez le nom de la pièce ou de l’emplacement.')
      return
    }
    const normalized = trimmed.toLowerCase()
    const duplicate = spots.find(
      (s) => s.id !== editingId && s.name.trim().toLowerCase() === normalized,
    )
    if (duplicate) {
      setError('Une pièce portant ce nom existe déjà.')
      return
    }

    const nextSpot: RoomSpot = {
      id:
        editingId ??
        `room-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed,
      lightSource,
      distanceNote: distanceNote.trim(),
    }

    const nextSpots = editingId
      ? spots.map((s) => (s.id === editingId ? nextSpot : s))
      : [...spots, nextSpot]

    setSpots(nextSpots)
    writeRoomSpots(nextSpots)
    onNotify?.(
      editingId
        ? `Pièce « ${nextSpot.name} » mise à jour.`
        : `Pièce « ${nextSpot.name} » ajoutée.`,
    )
    resetForm()
  }

  const handleEdit = (spot: RoomSpot) => {
    setEditingId(spot.id)
    setName(spot.name)
    setLightSource(spot.lightSource)
    setDistanceNote(spot.distanceNote)
    setError(null)
  }

  const handleDelete = (spot: RoomSpot) => {
    const nextSpots = spots.filter((s) => s.id !== spot.id)
    setSpots(nextSpots)
    writeRoomSpots(nextSpots)
    if (editingId === spot.id) resetForm()
    onNotify?.(`Pièce « ${spot.name} » supprimée.`)
  }

  return (
    <BottomSheet
      open={open}
      title="Mes pièces & lumière"
      onClose={onClose}
    >
      <div className="rooms-modal-shell">
        <p className="rooms-modal-intro">
          Créez les pièces ou coins de votre appartement en précisant s’ils sont
          près d’une fenêtre ou sous une lampe de croissance. Ils seront ensuite
          proposés en 1 tap dans chaque fiche plante.
        </p>

        <form className="rooms-form-card" onSubmit={handleSave}>
          <div className="field">
            <label className="label" htmlFor="room-name-input">
              Nom de la pièce ou du coin *
            </label>
            <input
              id="room-name-input"
              type="text"
              className="input"
              maxLength={80}
              placeholder="Ex. Salon · Fenêtre Sud, Bureau · Lampe LED"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (error) setError(null)
              }}
            />
          </div>

          <div className="field">
            <span className="label">Source de lumière</span>
            <div
              className="rooms-light-grid"
              role="group"
              aria-label="Choisir la source de lumière"
            >
              {LIGHT_SOURCE_OPTIONS.map((opt) => {
                const active = lightSource === opt.type
                return (
                  <button
                    key={opt.type}
                    type="button"
                    className={`rooms-light-btn ${active ? 'active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setLightSource(opt.type)}
                  >
                    <span className="rooms-light-btn-head">
                      {renderLightSourceIcon(opt.type, 15)}
                      <span>{opt.shortLabel}</span>
                    </span>
                    <span className="rooms-light-btn-hint">{opt.hint}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="room-distance-input">
              Précision fenêtre / lampe (facultatif)
            </label>
            <input
              id="room-distance-input"
              type="text"
              className="input"
              maxLength={120}
              placeholder="Ex. À 50 cm de la fenêtre Est · Lampe LED 10 h/j"
              value={distanceNote}
              onChange={(e) => setDistanceNote(e.target.value)}
            />
          </div>

          {error ? <div className="alert-error">{error}</div> : null}

          <div className="rooms-form-actions">
            {editingId ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={resetForm}
              >
                Annuler
              </button>
            ) : null}
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={15} aria-hidden="true" />
              {editingId ? 'Enregistrer la pièce' : 'Ajouter cette pièce'}
            </button>
          </div>
        </form>

        <section className="rooms-list-section" aria-label="Pièces enregistrées">
          <h3 className="rooms-list-title">
            <Home size={15} aria-hidden="true" />
            Mes emplacements ({spots.length})
          </h3>

          {spots.length === 0 ? (
            <div className="empty-state">
              <p>
                Aucune pièce configurée pour l’instant. Ajoutez votre premier
                emplacement ci-dessus.
              </p>
            </div>
          ) : (
            <div className="rooms-list">
              {spots.map((spot) => {
                const meta = getLightSourceMeta(spot.lightSource)
                const placedPlants = activePlants.filter(
                  (p) =>
                    p.location.trim().toLowerCase() ===
                    spot.name.trim().toLowerCase(),
                )
                return (
                  <article key={spot.id} className="room-spot-card">
                    <div className="room-spot-head">
                      <div className="room-spot-titles">
                        <strong className="room-spot-name">{spot.name}</strong>
                        <span className="chip chip-green room-spot-light-chip">
                          {renderLightSourceIcon(spot.lightSource, 13)}
                          {meta.label}
                        </span>
                      </div>
                      <div className="room-spot-actions">
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          aria-label={`Modifier ${spot.name}`}
                          onClick={() => handleEdit(spot)}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm"
                          aria-label={`Supprimer ${spot.name}`}
                          onClick={() => handleDelete(spot)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {spot.distanceNote ? (
                      <p className="room-spot-note">{spot.distanceNote}</p>
                    ) : null}

                    {placedPlants.length > 0 ? (
                      <div className="room-spot-plants">
                        {placedPlants.map((plant) => {
                          const evalRes = evaluatePlantInRoomSpot(plant, spot)
                          return (
                            <span
                              key={plant.id}
                              className={`chip ${
                                evalRes.status === 'ideal'
                                  ? 'chip-green'
                                  : evalRes.status === 'caution'
                                    ? 'chip-week'
                                    : 'chip-due'
                              }`}
                              title={evalRes.tip}
                            >
                              {plant.name} · {evalRes.label}
                            </span>
                          )
                        })}
                      </div>
                    ) : (
                      <p className="room-spot-empty-hint">
                        Aucune plante placée ici — sélectionnez cette pièce dans
                        une fiche plante.
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </BottomSheet>
  )
}
