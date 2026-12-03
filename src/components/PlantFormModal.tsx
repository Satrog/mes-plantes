import { Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  SPECIES_PRESETS,
  getArtworkKeyForPlant,
  type ArtworkKey,
} from '../data/careGuides'
import type { Plant, WateringMode } from '../types/models'
import { BotanicalLeafArtwork } from './BotanicalArtwork'
import { BottomSheet } from './BottomSheet'
import { PlantAvatar } from './PlantAvatar'

export interface PlantFormValues {
  name: string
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

function PlantFormContent({
  plant,
  existingPhotoUrl,
  onClose,
  onSubmit,
}: Omit<PlantFormModalProps, 'open'>) {
  const [name, setName] = useState(plant?.name ?? '')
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
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const resolvedArtwork = getArtworkKeyForPlant({
    id: plant?.id ?? '',
    name,
    botanicalName,
    illustrationKey,
  })
  const activePreset = SPECIES_PRESETS.find((p) => p.key === resolvedArtwork)
  const hasLegacyPhoto =
    Boolean(photoPreview) ||
    (Boolean(plant?.photoId) && photoChange.kind !== 'remove')

  const handleRemoveLegacyPhoto = () => {
    setPhotoPreview(null)
    setPhotoChange({ kind: 'remove' })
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
        illustrationKey,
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
                <span className="field-label">Illustration botanique</span>
                <span className="field-hint">
                  {illustrationKey === null
                    ? `Détection automatique : ${activePreset?.label ?? 'Autre plante'}`
                    : `Sélectionnée : ${activePreset?.label ?? 'Autre plante'}`}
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
                  onClick={() => setIllustrationKey(preset.key)}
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
