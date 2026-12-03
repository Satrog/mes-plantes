import { useState } from 'react'
import type { Plant, PlantEvent } from '../types/models'
import {
  addDays,
  diffDays,
  formatFullDate,
  getTodayParis,
} from '../utils/dates'
import { BottomSheet } from './BottomSheet'

interface NextCheckModalProps {
  plant: Plant | null
  actionType: 'watered' | 'reservoir_filled'
  onClose: () => void
  onConfirm: (params: {
    date: string
    nextCheckDate: string
    saveIntervalDays: number | null
  }) => void
}

const INTERVAL_PRESETS = [3, 5, 7, 10, 14]

function FirstCheckDateContent({
  plant,
  actionType,
  onClose,
  onConfirm,
}: Omit<NextCheckModalProps, 'plant'> & { plant: Plant }) {
  const today = getTodayParis()
  const initialDays = Math.min(365, Math.max(1, plant.checkIntervalDays ?? 7))
  const [selectedDays, setSelectedDays] = useState<number>(initialDays)
  const [nextDate, setNextDate] = useState<string>(addDays(today, initialDays))
  const [saveAsDefault, setSaveAsDefault] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const title =
    actionType === 'reservoir_filled'
      ? `Réserve remplie — ${plant.name}`
      : `Arrosage enregistré — ${plant.name}`

  const handlePreset = (days: number) => {
    setError(null)
    setSelectedDays(days)
    setNextDate(addDays(today, days))
  }

  const handleConfirm = () => {
    if (!nextDate) {
      setError('Indiquez une date de vérification valide.')
      return
    }
    const delta = diffDays(today, nextDate)
    if (!Number.isFinite(delta) || delta < 1 || delta > 365) {
      setError(
        'La prochaine vérification doit être comprise entre 1 et 365 jours.',
      )
      return
    }
    setError(null)
    onConfirm({
      date: today,
      nextCheckDate: nextDate,
      saveIntervalDays: saveAsDefault ? delta : null,
    })
  }

  return (
    <BottomSheet
      open
      title={title}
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
            onClick={handleConfirm}
          >
            Valider le rappel
          </button>
        </>
      }
    >
      {error ? <div className="alert-error">{error}</div> : null}

      <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
        Choisissez quand vérifier à nouveau le terreau. Ce rappel sert uniquement
        à contrôler l’humidité, jamais à arroser automatiquement.
      </p>

      <div className="field">
        <span className="field-label">Prochaine vérification rapide</span>
        <div className="quick-choices">
          {INTERVAL_PRESETS.map((days) => (
            <button
              key={days}
              type="button"
              className={`choice-chip ${nextDate === addDays(today, days) ? 'active' : ''}`}
              onClick={() => handlePreset(days)}
            >
              Dans {days} j
            </button>
          ))}
        </div>
      </div>

      <label className="field">
        <span className="field-label">Ou choisir une date précise</span>
        <input
          type="date"
          className="input"
          min={addDays(today, 1)}
          max={addDays(today, 365)}
          value={nextDate}
          onChange={(e) => {
            const val = e.target.value
            setNextDate(val)
            setError(null)
            if (val) {
              const delta = diffDays(today, val)
              setSelectedDays(Math.max(1, delta))
            }
          }}
        />
        {nextDate ? (
          <span className="field-hint">
            Prochaine vérification : {formatFullDate(nextDate)}
          </span>
        ) : null}
      </label>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={saveAsDefault}
          onChange={(e) => setSaveAsDefault(e.target.checked)}
        />
        <span>
          Enregistrer {selectedDays} jour{selectedDays > 1 ? 's' : ''} comme
          intervalle de vérification habituel (modifiable à tout moment)
        </span>
      </label>
    </BottomSheet>
  )
}

export function FirstCheckDateModal(props: NextCheckModalProps) {
  if (!props.plant) return null
  return (
    <FirstCheckDateContent
      key={`${props.plant.id}-${props.actionType}`}
      plant={props.plant}
      actionType={props.actionType}
      onClose={props.onClose}
      onConfirm={props.onConfirm}
    />
  )
}

interface PostponeModalProps {
  plant: Plant | null
  onClose: () => void
  onConfirm: (params: { days: number; nextCheckDate: string }) => void
}

const POSTPONE_OPTIONS = [1, 2, 3, 5, 7]

function PostponeCheckContent({
  plant,
  onClose,
  onConfirm,
}: Omit<PostponeModalProps, 'plant'> & { plant: Plant }) {
  const today = getTodayParis()
  const [days, setDays] = useState<number>(2)
  const [customDate, setCustomDate] = useState<string>(addDays(today, 2))
  const [error, setError] = useState<string | null>(null)

  const handleConfirm = () => {
    if (!customDate) {
      setError('Indiquez une date de report valide.')
      return
    }
    const delta = diffDays(today, customDate)
    if (!Number.isFinite(delta) || delta < 1 || delta > 365) {
      setError('Le report doit être compris entre 1 et 365 jours.')
      return
    }
    setError(null)
    onConfirm({ days: delta, nextCheckDate: customDate })
  }

  return (
    <BottomSheet
      open
      title={`Terreau encore humide — ${plant.name}`}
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
            onClick={handleConfirm}
          >
            {customDate
              ? `Reporter au ${formatFullDate(customDate)}`
              : 'Confirmer le report'}
          </button>
        </>
      }
    >
      {error ? <div className="alert-error">{error}</div> : null}

      <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
        Le contrôle d’aujourd’hui sera enregistré sans modifier la date du
        dernier arrosage.
      </p>

      <div className="field">
        <span className="field-label">Reporter la vérification de</span>
        <div className="quick-choices">
          {POSTPONE_OPTIONS.map((d) => (
            <button
              key={d}
              type="button"
              className={`choice-chip ${customDate === addDays(today, d) ? 'active' : ''}`}
              onClick={() => {
                setError(null)
                setDays(d)
                setCustomDate(addDays(today, d))
              }}
            >
              +{d} jour{d > 1 ? 's' : ''}
            </button>
          ))}
        </div>
      </div>

      <label className="field">
        <span className="field-label">Ou choisir une autre date</span>
        <input
          type="date"
          className="input"
          min={addDays(today, 1)}
          max={addDays(today, 365)}
          value={customDate}
          onChange={(e) => {
            const val = e.target.value
            setCustomDate(val)
            setError(null)
            if (val) {
              const delta = diffDays(today, val)
              setDays(Math.max(1, delta))
            }
          }}
        />
        <span className="field-hint">
          Report de {days} jour{days > 1 ? 's' : ''} (max 365 jours).
        </span>
      </label>
    </BottomSheet>
  )
}

export function PostponeCheckModal(props: PostponeModalProps) {
  if (!props.plant) return null
  return (
    <PostponeCheckContent
      key={props.plant.id}
      plant={props.plant}
      onClose={props.onClose}
      onConfirm={props.onConfirm}
    />
  )
}

interface EventEditModalProps {
  event: PlantEvent | null
  plantName: string
  onClose: () => void
  onSave: (updated: PlantEvent) => void
  onDelete: (eventId: string) => void
}

function EventEditContent({
  event,
  plantName,
  onClose,
  onSave,
  onDelete,
}: Omit<EventEditModalProps, 'event'> & { event: PlantEvent }) {
  const [date, setDate] = useState(event.date)
  const [note, setNote] = useState(event.note ?? '')
  const [type, setType] = useState<PlantEvent['type']>(event.type)
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleSave = () => {
    if (!date) {
      setError('Indiquez une date valide.')
      return
    }
    const trimmedNote = note.trim()
    if (trimmedNote.length > 1000) {
      setError('La note ne doit pas dépasser 1000 caractères.')
      return
    }
    setError(null)
    onSave({
      ...event,
      type,
      date,
      note: trimmedNote || undefined,
    })
  }

  return (
    <BottomSheet
      open
      title={`Corriger l’événement — ${plantName}`}
      onClose={onClose}
      footer={
        confirmDelete ? (
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setConfirmDelete(false)}
            >
              Annuler
            </button>
            <button
              type="button"
              className="btn btn-danger"
              style={{ flex: 1 }}
              onClick={() => onDelete(event.id)}
            >
              Confirmer la suppression
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmDelete(true)}
            >
              Supprimer
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={handleSave}
            >
              Enregistrer
            </button>
          </>
        )
      }
    >
      <div className="form-stack">
        {error ? <div className="alert-error">{error}</div> : null}

        <label className="field">
          <span className="field-label">Type d’événement</span>
          <select
            className="select"
            value={type}
            onChange={(e) => setType(e.target.value as PlantEvent['type'])}
          >
            <option value="watered">Arrosage</option>
            <option value="soil_humid">Contrôle — terreau encore humide</option>
            <option value="reservoir_filled">Réserve remplie</option>
            <option value="repotted">Rempotage</option>
          </select>
        </label>

        <label className="field">
          <span className="field-label">Date (Europe/Paris)</span>
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        <label className="field">
          <span className="field-label">Note facultative</span>
          <textarea
            className="textarea"
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex. Eau filtrée, terreau sec en surface…"
          />
        </label>
      </div>
    </BottomSheet>
  )
}

export function EventEditModal(props: EventEditModalProps) {
  if (!props.event) return null
  return (
    <EventEditContent
      key={props.event.id}
      event={props.event}
      plantName={props.plantName}
      onClose={props.onClose}
      onSave={props.onSave}
      onDelete={props.onDelete}
    />
  )
}
