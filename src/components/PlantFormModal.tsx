import { Camera, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import type { Plant, WateringMode } from '../types/models'
import { preparePhotoBlob } from '../utils/photos'
import { BottomSheet } from './BottomSheet'
import { PlantAvatar } from './PlantAvatar'

export interface PlantFormValues {
  name: string
  botanicalName: string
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

function PlantFormContent({
  plant,
  existingPhotoUrl,
  onClose,
  onSubmit,
}: Omit<PlantFormModalProps, 'open'>) {
  const [name, setName] = useState(plant?.name ?? '')
  const [botanicalName, setBotanicalName] = useState(plant?.botanicalName ?? '')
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
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const tempUrlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (tempUrlRef.current) {
        URL.revokeObjectURL(tempUrlRef.current)
        tempUrlRef.current = null
      }
    }
  }, [])

  const handlePhotoFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    try {
      const prepared = await preparePhotoBlob(file)
      if (tempUrlRef.current) {
        URL.revokeObjectURL(tempUrlRef.current)
      }
      const nextUrl = URL.createObjectURL(prepared.blob)
      tempUrlRef.current = nextUrl
      setPhotoPreview(nextUrl)
      setPhotoChange({
        kind: 'replace',
        blob: prepared.blob,
        mimeType: prepared.mimeType,
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible de charger cette photo.',
      )
    }
  }

  const handleRemovePhoto = () => {
    if (tempUrlRef.current) {
      URL.revokeObjectURL(tempUrlRef.current)
      tempUrlRef.current = null
    }
    setPhotoPreview(null)
    setPhotoChange({ kind: 'remove' })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async () => {
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Indiquez au moins le nom courant de la plante.')
      return
    }

    const parsedInterval = intervalStr.trim()
      ? Number.parseInt(intervalStr.trim(), 10)
      : null
    if (
      parsedInterval !== null &&
      (!Number.isFinite(parsedInterval) ||
        parsedInterval < 1 ||
        parsedInterval > 180)
    ) {
      setError(
        'L’intervalle de vérification doit être compris entre 1 et 180 jours.',
      )
      return
    }

    const parsedDiameter = diameterStr.trim()
      ? Number.parseFloat(diameterStr.trim().replace(',', '.'))
      : null
    if (
      parsedDiameter !== null &&
      (!Number.isFinite(parsedDiameter) ||
        parsedDiameter <= 0 ||
        parsedDiameter > 200)
    ) {
      setError('Le diamètre du pot doit être un nombre positif en cm.')
      return
    }

    setSaving(true)
    setError(null)
    try {
      await onSubmit({
        name: trimmedName,
        botanicalName: botanicalName.trim(),
        location: location.trim(),
        lightNeeds: lightNeeds.trim(),
        wateringCriteria: wateringCriteria.trim(),
        wateringMode,
        checkIntervalDays: parsedInterval,
        potDiameterCm: parsedDiameter,
        notes: notes.trim(),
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

        <div className="photo-uploader">
          <PlantAvatar
            photoUrl={photoPreview}
            name={name || 'Plante'}
            artwork={getArtworkKeyForPlant({
              id: plant?.id ?? '',
              name,
              botanicalName,
            })}
            size={64}
          />
          <div className="photo-uploader-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              id="plant-photo-input"
              onChange={(e) => void handlePhotoFile(e.target.files?.[0])}
            />
            <label
              htmlFor="plant-photo-input"
              className="btn btn-secondary btn-sm"
            >
              <Camera size={15} />
              {photoPreview ? 'Changer la photo' : 'Ajouter une photo'}
            </label>
            {photoPreview ? (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleRemovePhoto}
              >
                <Trash2 size={15} />
                Retirer
              </button>
            ) : null}
          </div>
        </div>

        <label className="field">
          <span className="field-label">Nom courant *</span>
          <input
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Philodendron ‘Brasil’"
          />
        </label>

        <label className="field">
          <span className="field-label">Nom botanique</span>
          <input
            type="text"
            className="input"
            value={botanicalName}
            onChange={(e) => setBotanicalName(e.target.value)}
            placeholder="Ex. Philodendron hederaceum"
          />
        </label>

        <label className="field">
          <span className="field-label">Pièce ou emplacement</span>
          <input
            type="text"
            className="input"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Ex. Salon — étagère fenêtre sud"
          />
        </label>

        <label className="field">
          <span className="field-label">Besoins en lumière</span>
          <input
            type="text"
            className="input"
            value={lightNeeds}
            onChange={(e) => setLightNeeds(e.target.value)}
            placeholder="Ex. Lumière vive indirecte"
          />
        </label>

        <label className="field">
          <span className="field-label">Critère d’arrosage</span>
          <textarea
            className="textarea"
            value={wateringCriteria}
            onChange={(e) => setWateringCriteria(e.target.value)}
            placeholder="Ex. Arroser quand les 2 à 3 premiers cm sont secs"
          />
          <span className="field-hint">
            Ajustez cette consigne selon la température et l’humidité de votre
            appartement.
          </span>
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

        <div className="form-grid-2">
          <label className="field">
            <span className="field-label">Rappel vérif. (jours)</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={180}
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

        <label className="field">
          <span className="field-label">Notes d’entretien</span>
          <textarea
            className="textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex. Retirer les fleurs fanées, eau peu calcaire…"
          />
        </label>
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
