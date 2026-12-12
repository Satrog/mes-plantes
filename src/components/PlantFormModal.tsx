import { ChevronDown, Sparkles, Trash2 } from 'lucide-react'
import { Suspense, lazy, useEffect, useState } from 'react'
import {
  SPECIES_PRESETS,
  getArtworkKeyForPlant,
  getCareGuideForPlant,
  type ArtworkKey,
} from '../data/careGuides'
import type { Plant, WateringMode } from '../types/models'
import { getPlantNickname } from '../utils/nicknamesStorage'
import {
  getLightSourceMeta,
  readRoomSpots,
  subscribeRoomSpots,
} from '../utils/roomsStorage'
import { BotanicalLeafArtwork } from './BotanicalArtwork'
import { BottomSheet } from './BottomSheet'
import { PlantAvatar } from './PlantAvatar'

const loadRoomsManagerModal = () => import('./RoomsManagerModal')
const RoomsManagerModal = lazy(() =>
  loadRoomsManagerModal().then((m) => ({ default: m.RoomsManagerModal })),
)

export interface PlantFormValues {
  name: string
  nickname?: string
  botanicalName: string
  illustrationKey: ArtworkKey | null
  location: string
  lightNeeds: string
  wateringCriteria: string
  wateringMode: WateringMode
  checkIntervalDays: number | null
  potDiameterCm: number | null
  notes: string
  photoChange:
    | { kind: 'keep' }
    | { kind: 'remove' }
    | { kind: 'replace'; blob: Blob; mimeType: string }
}

interface PlantFormModalProps {
  open: boolean
  plant: Plant | null
  existingPhotoUrl: string | null
  onClose: () => void
  onSubmit: (values: PlantFormValues) => Promise<void>
}

function recommendedIntervalForWaterLevel(waterLevel: 1 | 2 | 3): string {
  if (waterLevel === 1) return '14'
  if (waterLevel === 3) return '5'
  return '7'
}

function PlantFormContent({
  plant,
  existingPhotoUrl,
  onClose,
  onSubmit,
}: Omit<PlantFormModalProps, 'open'>) {
  const [roomSpots, setRoomSpots] = useState(() => readRoomSpots())
  const [roomsOpen, setRoomsOpen] = useState(false)
  useEffect(() => {
    return subscribeRoomSpots(() => {
      setRoomSpots(readRoomSpots())
    })
  }, [])
  const [name, setName] = useState(plant?.name ?? '')
  const [nickname, setNickname] = useState(
    plant ? getPlantNickname(plant) : '',
  )
  const [botanicalName, setBotanicalName] = useState(plant?.botanicalName ?? '')
  const [illustrationKey, setIllustrationKey] = useState<ArtworkKey | null>(
    plant?.illustrationKey ?? null,
  )
  const [location, setLocation] = useState(plant?.location ?? '')
  const [lightNeeds, setLightNeeds] = useState(plant?.lightNeeds ?? '')
  const [wateringCriteria, setWateringCriteria] = useState(
    plant?.wateringCriteria ?? '',
  )
  const [wateringMode, setWateringMode] = useState<WateringMode>(
    plant?.wateringMode ?? 'classic',
  )
  const [intervalStr, setIntervalStr] = useState(
    plant?.checkIntervalDays != null ? String(plant.checkIntervalDays) : '',
  )
  const [diameterStr, setDiameterStr] = useState(
    plant?.potDiameterCm != null ? String(plant.potDiameterCm) : '',
  )
  const [notes, setNotes] = useState(plant?.notes ?? '')
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    existingPhotoUrl,
  )
  const [photoChange, setPhotoChange] = useState<PlantFormValues['photoChange']>(
    { kind: 'keep' },
  )
  const [autoFilledFrom, setAutoFilledFrom] = useState<{
    name: string
    botanicalName: string
    lightNeeds: string
    wateringCriteria: string
    intervalStr: string
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const resolvedArtwork = getArtworkKeyForPlant({
    id: plant?.id ?? '',
    name,
    botanicalName,
    illustrationKey,
  })
  const hasLegacyPhoto =
    Boolean(photoPreview) ||
    (Boolean(plant?.photoId) && photoChange.kind !== 'remove')

  const handleRemoveLegacyPhoto = () => {
    setPhotoPreview(null)
    setPhotoChange({ kind: 'remove' })
  }

  const handleSelectPreset = (key: ArtworkKey) => {
    setIllustrationKey(key)
    if (plant || key === 'generic') return
    const preset = SPECIES_PRESETS.find((p) => p.key === key)
    if (!preset) return
    const guide = getCareGuideForPlant({
      id: '',
      name: preset.label,
      botanicalName: preset.botanicalHint,
      illustrationKey: key,
    })
    const nextInterval = recommendedIntervalForWaterLevel(guide.waterLevel)

    if (!name.trim() || name === autoFilledFrom?.name) {
      setName(preset.label)
    }
    if (!botanicalName.trim() || botanicalName === autoFilledFrom?.botanicalName) {
      setBotanicalName(preset.botanicalHint)
    }
    if (!lightNeeds.trim() || lightNeeds === autoFilledFrom?.lightNeeds) {
      setLightNeeds(guide.lightBadge)
    }
    if (
      !wateringCriteria.trim() ||
      wateringCriteria === autoFilledFrom?.wateringCriteria
    ) {
      setWateringCriteria(guide.soilDryCue)
    }
    if (!intervalStr.trim() || intervalStr === autoFilledFrom?.intervalStr) {
      setIntervalStr(nextInterval)
    }

    setAutoFilledFrom({
      name: preset.label,
      botanicalName: preset.botanicalHint,
      lightNeeds: guide.lightBadge,
      wateringCriteria: guide.soilDryCue,
      intervalStr: nextInterval,
    })
  }

  const handleSubmit = async () => {
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Indiquez au moins le nom courant de la plante.')
      return
    }
    if (trimmedName.length > 120) {
      setError('Le nom courant ne doit pas dépasser 120 caractères.')
      return
    }

    const trimmedNickname = nickname.trim()
    if (trimmedNickname.length > 80) {
      setError('Le surnom ne doit pas dépasser 80 caractères.')
      return
    }

    const trimmedBotanical = botanicalName.trim()
    if (trimmedBotanical.length > 120) {
      setError('Le nom botanique ne doit pas dépasser 120 caractères.')
      return
    }

    const trimmedLocation = location.trim()
    if (trimmedLocation.length > 120) {
      setError('L’emplacement ne doit pas dépasser 120 caractères.')
      return
    }

    const trimmedLight = lightNeeds.trim()
    if (trimmedLight.length > 120) {
      setError('Les besoins en lumière ne doivent pas dépasser 120 caractères.')
      return
    }

    const trimmedCriteria = wateringCriteria.trim()
    if (trimmedCriteria.length > 240) {
      setError('Le critère d’arrosage ne doit pas dépasser 240 caractères.')
      return
    }

    const trimmedInterval = intervalStr.trim()
    let parsedInterval: number | null = null
    if (trimmedInterval) {
      if (!/^\d+$/.test(trimmedInterval)) {
        setError(
          'L’intervalle de vérification doit être un entier compris entre 1 et 365 jours.',
        )
        return
      }
      parsedInterval = Number.parseInt(trimmedInterval, 10)
      if (
        !Number.isInteger(parsedInterval) ||
        parsedInterval < 1 ||
        parsedInterval > 365
      ) {
        setError(
          'L’intervalle de vérification doit être un entier compris entre 1 et 365 jours.',
        )
        return
      }
    }

    const trimmedDiameter = diameterStr.trim()
    const parsedDiameter = trimmedDiameter
      ? Number.parseFloat(trimmedDiameter.replace(',', '.'))
      : null
    if (
      parsedDiameter !== null &&
      (!Number.isFinite(parsedDiameter) ||
        parsedDiameter < 1 ||
        parsedDiameter > 200)
    ) {
      setError('Le diamètre du pot doit être compris entre 1 et 200 cm.')
      return
    }

    const trimmedNotes = notes.trim()
    if (trimmedNotes.length > 2000) {
      setError('Les notes d’entretien ne doivent pas dépasser 2000 caractères.')
      return
    }

    setSaving(true)
    setError(null)
    try {
      await onSubmit({
        name: trimmedName,
        nickname: trimmedNickname,
        botanicalName: trimmedBotanical,
        illustrationKey,
        location: trimmedLocation,
        lightNeeds: trimmedLight,
        wateringCriteria: trimmedCriteria,
        wateringMode,
        checkIntervalDays: parsedInterval,
        potDiameterCm: parsedDiameter,
        notes: trimmedNotes,
        photoChange,
      })
      onClose()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.',
      )
      setSaving(false)
    }
  }

  return (
    <BottomSheet
      open
      title={plant ? `Modifier — ${plant.name}` : 'Ajouter une plante'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Annuler
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={saving}
            onClick={handleSubmit}
          >
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </>
      }
    >
      <div className="form-stack">
        {error ? <div className="alert-error">{error}</div> : null}

        <div className="illustration-picker" aria-label="Choix de l’illustration botanique">
          <div className="illustration-picker-header">
            <div className="illustration-picker-preview">
              <PlantAvatar
                photoUrl={photoPreview}
                name={name || 'Plante'}
                artwork={resolvedArtwork}
                size={64}
              />
              <div className="illustration-picker-meta">
                <span className="field-label">
                  {plant
                    ? 'Illustration botanique'
                    : 'Espèce & illustration (pré-remplit la fiche)'}
                </span>
              </div>
            </div>

            <div className="illustration-picker-actions">
              <button
                type="button"
                className={`choice-chip ${illustrationKey === null ? 'active' : ''}`}
                aria-pressed={illustrationKey === null}
                onClick={() => setIllustrationKey(null)}
              >
                <Sparkles size={14} aria-hidden="true" />
                Automatique (selon le nom)
              </button>
              {hasLegacyPhoto ? (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleRemoveLegacyPhoto}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Retirer l’ancienne photo
                </button>
              ) : null}
            </div>
          </div>

          <div
            className="illustration-picker-grid"
            role="group"
            aria-label="Catalogue d’illustrations botaniques"
          >
            {SPECIES_PRESETS.map((preset) => {
              const isSelected = illustrationKey === preset.key
              return (
                <button
                  key={preset.key}
                  type="button"
                  className={`illustration-option ${isSelected ? 'active' : ''}`}
                  aria-pressed={isSelected}
                  title={`${preset.label} — ${preset.botanicalHint}`}
                  onClick={() => handleSelectPreset(preset.key)}
                >
                  <BotanicalLeafArtwork kind={preset.key} size={36} />
                  <span className="illustration-option-label">
                    {preset.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <label className="field">
          <span className="field-label">Nom courant *</span>
          <input
            type="text"
            className="input"
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Philodendron ‘Brasil’"
          />
        </label>

        <div className="form-grid-2">
          <label className="field">
            <span className="field-label">Surnom (facultatif)</span>
            <input
              type="text"
              className="input"
              maxLength={80}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Ex. Grosse Bertha, Bébé Pilea…"
            />
          </label>

          <label className="field">
            <span className="field-label">Nom botanique</span>
            <input
              type="text"
              className="input"
              maxLength={120}
              value={botanicalName}
              onChange={(e) => setBotanicalName(e.target.value)}
              placeholder="Ex. Philodendron hederaceum"
            />
          </label>
        </div>

        <div className="field">
          <label className="field" style={{ gap: 6 }}>
            <span className="field-label">Pièce ou emplacement</span>
            <input
              type="text"
              className="input"
              maxLength={120}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex. Salon — étagère fenêtre sud"
            />
          </label>
          {roomSpots.length > 0 ? (
            <div
              className="room-quick-picks"
              role="group"
              aria-label="Choisir une de mes pièces"
            >
              {roomSpots.map((spot) => {
                const meta = getLightSourceMeta(spot.lightSource)
                const isSelected =
                  location.trim().toLowerCase() ===
                  spot.name.trim().toLowerCase()
                return (
                  <button
                    key={spot.id}
                    type="button"
                    className={`choice-chip ${isSelected ? 'active' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setLocation(spot.name)
                      if (!lightNeeds.trim() || lightNeeds === autoFilledFrom?.lightNeeds) {
                        setLightNeeds(
                          spot.distanceNote
                            ? `${meta.label} · ${spot.distanceNote}`
                            : meta.defaultLightNeeds,
                        )
                      }
                    }}
                  >
                    {spot.name} · {meta.shortLabel}
                  </button>
                )
              })}
            </div>
          ) : null}
          <div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              title="Créer ou modifier vos pièces (fenêtre, exposition, lampe)"
              onPointerDown={() => void loadRoomsManagerModal().catch(() => {})}
              onClick={() => setRoomsOpen(true)}
            >
              <span className="btn-emoji" aria-hidden="true">
                🏠
              </span>
              Gérer mes pièces
            </button>
          </div>
          {roomsOpen ? (
            <Suspense fallback={null}>
              <RoomsManagerModal
                open={roomsOpen}
                plants={plant ? [plant] : []}
                onClose={() => setRoomsOpen(false)}
              />
            </Suspense>
          ) : null}
        </div>

        <div className="form-grid-2">
          <label className="field">
            <span className="field-label">Rappel vérif. (jours)</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={365}
              className="input"
              value={intervalStr}
              onChange={(e) => setIntervalStr(e.target.value)}
              placeholder="Non défini"
            />
          </label>

          <label className="field">
            <span className="field-label">Diamètre pot (cm)</span>
            <input
              type="number"
              inputMode="decimal"
              step="0.5"
              min={1}
              max={200}
              className="input"
              value={diameterStr}
              onChange={(e) => setDiameterStr(e.target.value)}
              placeholder="À mesurer"
            />
          </label>
        </div>

        <details
          className="form-advanced-details"
          open={Boolean(plant) || undefined}
        >
          <summary className="form-advanced-summary">
            <span>Options avancées (lumière, arrosage, notes)</span>
            <ChevronDown
              size={16}
              className="form-advanced-chevron"
              aria-hidden="true"
            />
          </summary>

          <div className="form-advanced-body">

            <label className="field">
              <span className="field-label">Besoins en lumière</span>
              <input
                type="text"
                className="input"
                maxLength={120}
                value={lightNeeds}
                onChange={(e) => setLightNeeds(e.target.value)}
                placeholder="Ex. Lumière vive indirecte"
              />
            </label>

            <label className="field">
              <span className="field-label">Critère d’arrosage</span>
              <textarea
                className="textarea"
                maxLength={240}
                value={wateringCriteria}
                onChange={(e) => setWateringCriteria(e.target.value)}
                placeholder="Ex. Arroser quand les 2 à 3 premiers cm sont secs"
              />
            </label>

            <div className="field">
              <span className="field-label">Mode d’arrosage</span>
              <div className="segmented">
                <button
                  type="button"
                  className={`segmented-btn ${wateringMode === 'classic' ? 'active' : ''}`}
                  onClick={() => setWateringMode('classic')}
                >
                  Pot classique
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${wateringMode === 'reservoir' ? 'active' : ''}`}
                  onClick={() => setWateringMode('reservoir')}
                >
                  Pot à réserve
                </button>
              </div>
            </div>

            <label className="field">
              <span className="field-label">Notes d’entretien</span>
              <textarea
                className="textarea"
                maxLength={2000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex. Retirer les fleurs fanées, eau peu calcaire…"
              />
            </label>
          </div>
        </details>
      </div>
    </BottomSheet>
  )
}

export function PlantFormModal(props: PlantFormModalProps) {
  if (!props.open) return null
  return (
    <PlantFormContent
      key={props.plant?.id ?? 'new-plant'}
      plant={props.plant}
      existingPhotoUrl={props.existingPhotoUrl}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  )
}
