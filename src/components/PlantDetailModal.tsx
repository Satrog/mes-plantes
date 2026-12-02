import {
  Archive,
  ArchiveRestore,
  Droplets,
  GlassWater,
  Pencil,
  Plus,
  Sprout,
} from 'lucide-react'
import { useState } from 'react'
import type { Plant, PlantEvent } from '../types/models'
import {
  formatFullDate,
  formatNextCheckLabel,
  formatRelativePast,
  getTodayParis,
} from '../utils/dates'
import { BottomSheet } from './BottomSheet'
import { PlantAvatar } from './PlantAvatar'

interface PlantDetailModalProps {
  plant: Plant | null
  photoUrl: string | null
  events: PlantEvent[]
  onClose: () => void
  onEdit: (plant: Plant) => void
  onToggleArchive: (plant: Plant) => void
  onWatered: (plant: Plant) => void
  onSoilHumid: (plant: Plant) => void
  onReservoirFilled: (plant: Plant) => void
  onEditEvent: (event: PlantEvent) => void
  onAddManualEvent: (plant: Plant, event: { type: PlantEvent['type']; date: string; note: string }) => void
}

function eventTypeLabel(type: PlantEvent['type']): string {
  switch (type) {
    case 'watered':
      return 'Arrosage'
    case 'soil_humid':
      return 'Contrôle — terreau encore humide'
    case 'reservoir_filled':
      return 'Réserve remplie'
    case 'repotted':
      return 'Rempotage'
  }
}

export function PlantDetailModal({
  plant,
  photoUrl,
  events,
  onClose,
  onEdit,
  onToggleArchive,
  onWatered,
  onSoilHumid,
  onReservoirFilled,
  onEditEvent,
  onAddManualEvent,
}: PlantDetailModalProps) {
  const [showManualAdd, setShowManualAdd] = useState(false)
  const [manualType, setManualType] = useState<PlantEvent['type']>('watered')
  const [manualDate, setManualDate] = useState(getTodayParis())
  const [manualNote, setManualNote] = useState('')

  if (!plant) return null

  const today = getTodayParis()
  const status = formatNextCheckLabel(plant.nextCheckDate, today)
  const plantEvents = [...events]
    .filter((e) => e.plantId === plant.id)
    .sort((a, b) => {
      const cmp = b.date.localeCompare(a.date)
      return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt)
    })

  const handleAddManual = () => {
    if (!manualDate) return
    onAddManualEvent(plant, {
      type: manualType,
      date: manualDate,
      note: manualNote.trim(),
    })
    setManualNote('')
    setShowManualAdd(false)
  }

  return (
    <BottomSheet
      open={Boolean(plant)}
      title={plant.name}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onToggleArchive(plant)}
          >
            {plant.archived ? (
              <>
                <ArchiveRestore size={16} />
                Restaurer
              </>
            ) : (
              <>
                <Archive size={16} />
                Archiver
              </>
            )}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={() => onEdit(plant)}
          >
            <Pencil size={16} />
            Modifier la fiche
          </button>
        </>
      }
    >
      <div className="plant-card-top">
        <PlantAvatar photoUrl={photoUrl} name={plant.name} size={74} />
        <div className="plant-info">
          {plant.botanicalName ? (
            <p className="plant-botanical" style={{ marginTop: 0 }}>
              {plant.botanicalName}
            </p>
          ) : null}
          <div className="meta-row">
            <span className={`chip ${status.isDue ? 'chip-due' : 'chip-green'}`}>
              {status.label}
            </span>
            <span
              className={`chip ${plant.wateringMode === 'reservoir' ? 'chip-teal' : ''}`}
            >
              {plant.wateringMode === 'reservoir'
                ? 'Pot à réserve'
                : 'Pot classique'}
            </span>
            {plant.archived ? (
              <span className="chip chip-due">Archivée</span>
            ) : null}
          </div>
          <p className="last-watered-line">
            <span>
              {plant.lastWateredDate
                ? `Dernier arrosage : ${formatRelativePast(plant.lastWateredDate, today)}`
                : 'Dernier arrosage inconnu'}
            </span>
            {plant.wateringMode === 'reservoir' && plant.lastReservoirFillDate ? (
              <span>
                Réserve : {formatRelativePast(plant.lastReservoirFillDate, today)}
              </span>
            ) : null}
          </p>
        </div>
      </div>

      {!plant.archived ? (
        <div className="card-actions" style={{ marginTop: 0 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onWatered(plant)}
          >
            <Droplets size={16} />
            Arrosée
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onSoilHumid(plant)}
          >
            <Sprout size={16} />
            Terreau humide
          </button>
          {plant.wateringMode === 'reservoir' ? (
            <button
              type="button"
              className="btn btn-teal card-actions-full"
              onClick={() => onReservoirFilled(plant)}
            >
              <GlassWater size={16} />
              Réserve remplie
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="detail-grid">
        <div className="detail-cell">
          <div className="detail-cell-label">Emplacement</div>
          <div className="detail-cell-value">
            {plant.location || 'Non renseigné'}
          </div>
        </div>
        <div className="detail-cell">
          <div className="detail-cell-label">Diamètre du pot</div>
          <div className="detail-cell-value">
            {plant.potDiameterCm != null ? `Ø ${plant.potDiameterCm} cm` : 'À mesurer'}
          </div>
        </div>
        <div className="detail-cell">
          <div className="detail-cell-label">Rappel vérification</div>
          <div className="detail-cell-value">
            {plant.checkIntervalDays != null
              ? `Tous les ${plant.checkIntervalDays} j`
              : 'À définir au contrôle'}
          </div>
        </div>
        <div className="detail-cell">
          <div className="detail-cell-label">Mode d’arrosage</div>
          <div className="detail-cell-value">
            {plant.wateringMode === 'reservoir'
              ? 'Pot à réserve'
              : 'Pot classique'}
          </div>
        </div>
        <div className="detail-cell detail-cell-full">
          <div className="detail-cell-label">Besoins en lumière</div>
          <div className="detail-cell-value">
            {plant.lightNeeds || 'Non renseigné'}
          </div>
        </div>
        <div className="detail-cell detail-cell-full">
          <div className="detail-cell-label">Critère d’arrosage</div>
          <div className="detail-cell-value">
            {plant.wateringCriteria || 'Non renseigné'}
          </div>
        </div>
        {plant.notes ? (
          <div className="detail-cell detail-cell-full">
            <div className="detail-cell-label">Notes</div>
            <div className="detail-cell-value">{plant.notes}</div>
          </div>
        ) : null}
      </div>

      <div className="section-block">
        <div className="section-header">
          <h3 className="section-title" style={{ fontSize: 15 }}>
            Historique ({plantEvents.length})
          </h3>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowManualAdd((prev) => !prev)}
          >
            <Plus size={14} />
            Ajouter une date
          </button>
        </div>

        {showManualAdd ? (
          <div className="card form-stack">
            <div className="form-grid-2">
              <label className="field">
                <span className="field-label">Type</span>
                <select
                  className="select"
                  value={manualType}
                  onChange={(e) =>
                    setManualType(e.target.value as PlantEvent['type'])
                  }
                >
                  <option value="watered">Arrosage</option>
                  <option value="soil_humid">Terreau humide</option>
                  <option value="reservoir_filled">Réserve remplie</option>
                  <option value="repotted">Rempotage</option>
                </select>
              </label>
              <label className="field">
                <span className="field-label">Date</span>
                <input
                  type="date"
                  className="input"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                />
              </label>
            </div>
            <label className="field">
              <span className="field-label">Note</span>
              <input
                type="text"
                className="input"
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder="Facultatif"
              />
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowManualAdd(false)}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={handleAddManual}
              >
                Ajouter à l’historique
              </button>
            </div>
          </div>
        ) : null}

        {plantEvents.length === 0 ? (
          <div className="empty-state" style={{ padding: 16 }}>
            <p>Aucun arrosage, contrôle ou rempotage enregistré pour l’instant.</p>
          </div>
        ) : (
          <div className="history-list">
            {plantEvents.map((ev) => (
              <div key={ev.id} className="history-item">
                <div className="history-item-main">
                  <div className="history-type">{eventTypeLabel(ev.type)}</div>
                  <div className="history-date">
                    {formatFullDate(ev.date)}
                    {ev.postponedDays
                      ? ` · reporté de ${ev.postponedDays} j`
                      : ''}
                    {ev.newPotDiameterCm
                      ? ` · pot Ø ${ev.newPotDiameterCm} cm`
                      : ''}
                  </div>
                  {ev.note ? <div className="history-note">{ev.note}</div> : null}
                </div>
                <div className="history-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onEditEvent(ev)}
                    aria-label="Corriger cet événement"
                  >
                    <Pencil size={14} />
                    Corriger
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
