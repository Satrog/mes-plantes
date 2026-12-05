import { useState } from 'react'
import type {
  Plant,
  PotCategory,
  PotItem,
  PotItemStatus,
  RepottingPlan,
  RepottingStatus,
} from '../types/models'
import { getTodayParis } from '../utils/dates'
import { potCategoryLabel } from '../utils/labels'
import { BottomSheet } from './BottomSheet'

interface PotItemModalProps {
  open: boolean
  item: PotItem | null
  plants: Plant[]
  defaultStatus?: 'to_buy' | 'available'
  onClose: () => void
  onSave: (values: {
    category: PotCategory
    diameterCm: number | null
    quantity: number
    status: PotItemStatus
    plantId: string | null
    notes: string
  }) => void
  onDelete?: (itemId: string) => void
}

function PotItemModalContent({
  item,
  plants,
  defaultStatus,
  onClose,
  onSave,
  onDelete,
}: Omit<PotItemModalProps, 'open'>) {
  const [category, setCategory] = useState<PotCategory>(
    item?.category ?? 'grow_pot',
  )
  const [diameterStr, setDiameterStr] = useState(
    item?.diameterCm != null ? String(item.diameterCm) : '',
  )
  const [quantityStr, setQuantityStr] = useState(
    item ? String(item.quantity) : '1',
  )
  const [status, setStatus] = useState<PotItemStatus>(
    item?.status ?? defaultStatus ?? 'to_buy',
  )
  const [plantId, setPlantId] = useState(item?.plantId ?? '')
  const [notes, setNotes] = useState(item?.notes ?? '')
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const activePlants = plants
    .filter((p) => !p.archived || p.id === item?.plantId)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

  const handleSave = () => {
    const trimmedQty = quantityStr.trim()
    if (!/^\d+$/.test(trimmedQty)) {
      setError('La quantité doit être un entier compris entre 1 et 999.')
      return
    }
    const qty = Number.parseInt(trimmedQty, 10)
    if (!Number.isInteger(qty) || qty < 1 || qty > 999) {
      setError('La quantité doit être un entier compris entre 1 et 999.')
      return
    }
    const diameter = diameterStr.trim()
      ? Number.parseFloat(diameterStr.trim().replace(',', '.'))
      : null
    if (
      diameter !== null &&
      (!Number.isFinite(diameter) || diameter < 1 || diameter > 200)
    ) {
      setError('Le diamètre doit être compris entre 1 et 200 cm.')
      return
    }
    const trimmedNotes = notes.trim()
    if (trimmedNotes.length > 1000) {
      setError('La note ne doit pas dépasser 1000 caractères.')
      return
    }

    onSave({
      category,
      diameterCm: diameter,
      quantity: qty,
      status,
      plantId: plantId || null,
      notes: trimmedNotes,
    })
    onClose()
  }

  return (
    <BottomSheet
      open
      title={item ? 'Modifier l’article' : 'Ajouter un article'}
      onClose={onClose}
      footer={
        item && onDelete && confirmDelete ? (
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
              onClick={() => {
                onDelete(item.id)
                onClose()
              }}
            >
              Confirmer la suppression
            </button>
          </>
        ) : (
          <>
            {item && onDelete ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setConfirmDelete(true)}
              >
                Supprimer
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Annuler
              </button>
            )}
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

        <div className="field">
          <span className="field-label">Type d’article</span>
          <div className="segmented">
            {(['grow_pot', 'cache_pot', 'saucer'] as PotCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`segmented-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {potCategoryLabel(cat)}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="form-grid-2">
          <label className="field">
            <span className="field-label">Diamètre (cm)</span>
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
          <label className="field">
            <span className="field-label">Quantité</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              className="input"
              value={quantityStr}
              onChange={(e) => setQuantityStr(e.target.value)}
            />
          </label>
        </div>

        <div className="field">
          <span className="field-label">Statut</span>
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${status === 'to_buy' ? 'active' : ''}`}
              onClick={() => setStatus('to_buy')}
            >
              À acheter
            </button>
            <button
              type="button"
              className={`segmented-btn ${status === 'available' ? 'active' : ''}`}
              onClick={() => setStatus('available')}
            >
              Disponible
            </button>
          </div>
        </div>

        <label className="field">
          <span className="field-label">Plante concernée (facultatif)</span>
          <select
            className="select"
            value={plantId}
            onChange={(e) => setPlantId(e.target.value)}
          >
            <option value="">Aucune plante réservée</option>
            {activePlants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <span className="field-hint">
            Un article disponible réservé à une plante sera automatiquement
            marqué utilisé lors de son rempotage.
          </span>
        </label>

        <label className="field">
          <span className="field-label">Note facultative</span>
          <input
            type="text"
            className="input"
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex. Terre cuite, plastique transparent…"
          />
        </label>
      </div>
    </BottomSheet>
  )
}

export function PotItemModal(props: PotItemModalProps) {
  if (!props.open) return null
  return (
    <PotItemModalContent
      key={props.item?.id ?? `new-pot-item-${props.defaultStatus ?? 'to_buy'}`}
      item={props.item}
      plants={props.plants}
      defaultStatus={props.defaultStatus}
      onClose={props.onClose}
      onSave={props.onSave}
      onDelete={props.onDelete}
    />
  )
}

interface RepottingModalProps {
  open: boolean
  plan: RepottingPlan | null
  plants: Plant[]
  potItems: PotItem[]
  onClose: () => void
  onSave: (values: {
    plantId: string
    currentPotInfo: string
    targetDiameterCm: number | null
    neededItemsNote: string
    linkedItemIds: string[]
    plannedDate: string | null
    status: RepottingStatus
    notes: string
  }) => void
  onDelete?: (planId: string) => void
}

function RepottingFormContent({
  plan,
  plants,
  potItems,
  onClose,
  onSave,
  onDelete,
}: Omit<RepottingModalProps, 'open'>) {
  const activePlants = plants
    .filter((p) => !p.archived || p.id === plan?.plantId)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

  const defaultPlant = plan
    ? plants.find((p) => p.id === plan.plantId)
    : activePlants[0]

  const [plantId, setPlantId] = useState(
    plan?.plantId ?? defaultPlant?.id ?? '',
  )
  const [currentPotInfo, setCurrentPotInfo] = useState(
    plan?.currentPotInfo ??
      (defaultPlant?.potDiameterCm != null
        ? `Ø ${defaultPlant.potDiameterCm} cm`
        : ''),
  )
  const [targetDiameterStr, setTargetDiameterStr] = useState(
    plan?.targetDiameterCm != null ? String(plan.targetDiameterCm) : '',
  )
  const [neededItemsNote, setNeededItemsNote] = useState(
    plan?.neededItemsNote ?? '',
  )
  const [linkedItemIds, setLinkedItemIds] = useState<string[]>(
    plan?.linkedItemIds ?? [],
  )
  const [plannedDate, setPlannedDate] = useState(plan?.plannedDate ?? '')
  const [status, setStatus] = useState<RepottingStatus>(
    plan?.status ?? 'to_prepare',
  )
  const [notes, setNotes] = useState(plan?.notes ?? '')
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const selectableItems = potItems.filter(
    (item) =>
      item.status !== 'used' || (plan && plan.linkedItemIds.includes(item.id)),
  )

  const toggleLinkedItem = (id: string) => {
    setLinkedItemIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 50) return prev
      return [...prev, id]
    })
  }

  const handlePlantChange = (nextId: string) => {
    setPlantId(nextId)
    if (!plan) {
      const selected = plants.find((p) => p.id === nextId)
      setCurrentPotInfo(
        selected?.potDiameterCm != null ? `Ø ${selected.potDiameterCm} cm` : '',
      )
    }
  }

  const handleSave = () => {
    if (!plantId) {
      setError('Sélectionnez la plante à rempoter.')
      return
    }
    const trimmedCurrentPot = currentPotInfo.trim()
    if (trimmedCurrentPot.length > 120) {
      setError('L’info sur le pot actuel ne doit pas dépasser 120 caractères.')
      return
    }
    const parsedTarget = targetDiameterStr.trim()
      ? Number.parseFloat(targetDiameterStr.trim().replace(',', '.'))
      : null
    if (
      parsedTarget !== null &&
      (!Number.isFinite(parsedTarget) || parsedTarget < 1 || parsedTarget > 200)
    ) {
      setError('Le diamètre cible doit être compris entre 1 et 200 cm.')
      return
    }
    const trimmedNeeded = neededItemsNote.trim()
    if (trimmedNeeded.length > 500) {
      setError('La note d’articles nécessaires ne doit pas dépasser 500 caractères.')
      return
    }
    if (linkedItemIds.length > 50) {
      setError('Vous ne pouvez pas lier plus de 50 articles.')
      return
    }
    const trimmedNotes = notes.trim()
    if (trimmedNotes.length > 2000) {
      setError('Les notes ne doivent pas dépasser 2000 caractères.')
      return
    }

    onSave({
      plantId,
      currentPotInfo: trimmedCurrentPot,
      targetDiameterCm: parsedTarget,
      neededItemsNote: trimmedNeeded,
      linkedItemIds,
      plannedDate: plannedDate || null,
      status,
      notes: trimmedNotes,
    })
    onClose()
  }

  return (
    <BottomSheet
      open
      title={plan ? 'Modifier le rempotage' : 'Préparer un rempotage'}
      onClose={onClose}
      footer={
        plan && onDelete && confirmDelete ? (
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
              onClick={() => {
                onDelete(plan.id)
                onClose()
              }}
            >
              Confirmer la suppression
            </button>
          </>
        ) : (
          <>
            {plan && onDelete ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setConfirmDelete(true)}
              >
                Supprimer
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Annuler
              </button>
            )}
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
          <span className="field-label">Plante *</span>
          <select
            className="select"
            value={plantId}
            onChange={(e) => handlePlantChange(e.target.value)}
          >
            <option value="">Choisir une plante…</option>
            {activePlants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <div className="form-grid-2">
          <label className="field">
            <span className="field-label">Pot actuel</span>
            <input
              type="text"
              className="input"
              maxLength={120}
              value={currentPotInfo}
              onChange={(e) => setCurrentPotInfo(e.target.value)}
              placeholder="À mesurer"
            />
          </label>
          <label className="field">
            <span className="field-label">Diamètre cible (cm)</span>
            <input
              type="number"
              inputMode="decimal"
              step="0.5"
              min={1}
              max={200}
              className="input"
              value={targetDiameterStr}
              onChange={(e) => setTargetDiameterStr(e.target.value)}
              placeholder="À mesurer"
            />
          </label>
        </div>

        <label className="field">
          <span className="field-label">Articles nécessaires</span>
          <input
            type="text"
            className="input"
            maxLength={500}
            value={neededItemsNote}
            onChange={(e) => setNeededItemsNote(e.target.value)}
            placeholder="Ex. Pot de culture 16 cm, soucoupe, perlite…"
          />
        </label>

        {selectableItems.length > 0 ? (
          <div className="field">
            <span className="field-label">
              Lier des articles de l’inventaire
            </span>
            <div className="form-stack" style={{ gap: 6 }}>
              {selectableItems.map((item) => {
                const linked = linkedItemIds.includes(item.id)
                const reservedFor = item.plantId
                  ? plants.find((p) => p.id === item.plantId)?.name
                  : null
                return (
                  <label key={item.id} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={linked}
                      onChange={() => toggleLinkedItem(item.id)}
                    />
                    <span>
                      <strong>{potCategoryLabel(item.category)}</strong> ·{' '}
                      {item.diameterCm != null
                        ? `Ø ${item.diameterCm} cm`
                        : 'À mesurer'}{' '}
                      ({item.status === 'available' ? 'Disponible' : 'À acheter'}
                      {reservedFor ? `, pour ${reservedFor}` : ''})
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
        ) : null}

        <label className="field">
          <span className="field-label">Date prévue</span>
          <input
            type="date"
            className="input"
            value={plannedDate}
            onChange={(e) => setPlannedDate(e.target.value)}
          />
        </label>

        <div className="field">
          <span className="field-label">Statut</span>
          <div className="segmented">
            <button
              type="button"
              className={`segmented-btn ${status === 'to_prepare' ? 'active' : ''}`}
              onClick={() => setStatus('to_prepare')}
            >
              À préparer
            </button>
            <button
              type="button"
              className={`segmented-btn ${status === 'ready' ? 'active' : ''}`}
              onClick={() => setStatus('ready')}
            >
              Prêt
            </button>
          </div>
          <span className="field-hint">
            Utilisez « Marquer comme fait » sur la carte pour finaliser et
            mettre à jour la fiche de la plante.
          </span>
        </div>

        <label className="field">
          <span className="field-label">Notes</span>
          <textarea
            className="textarea"
            maxLength={2000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Substrat prévu, racines à démêler…"
          />
        </label>
      </div>
    </BottomSheet>
  )
}

export function RepottingFormModal(props: RepottingModalProps) {
  if (!props.open) return null
  return (
    <RepottingFormContent
      key={props.plan?.id ?? 'new-repotting'}
      plan={props.plan}
      plants={props.plants}
      potItems={props.potItems}
      onClose={props.onClose}
      onSave={props.onSave}
      onDelete={props.onDelete}
    />
  )
}

interface CompleteRepottingModalProps {
  plan: RepottingPlan | null
  plant: Plant | null
  reservedItemsToConsume: PotItem[]
  onClose: () => void
  onConfirm: (params: {
    completedDate: string
    targetDiameterCm: number | null
  }) => void
}

function CompleteRepottingContent({
  plan,
  plant,
  reservedItemsToConsume,
  onClose,
  onConfirm,
}: Omit<CompleteRepottingModalProps, 'plan' | 'plant'> & {
  plan: RepottingPlan
  plant: Plant
}) {
  const [completedDate, setCompletedDate] = useState(getTodayParis())
  const [diameterStr, setDiameterStr] = useState(
    plan.targetDiameterCm != null ? String(plan.targetDiameterCm) : '',
  )
  const [error, setError] = useState<string | null>(null)

  const handleConfirm = () => {
    if (!completedDate) {
      setError('Indiquez la date du rempotage.')
      return
    }
    const trimmedDiameter = diameterStr.trim()
    const parsed = trimmedDiameter
      ? Number.parseFloat(trimmedDiameter.replace(',', '.'))
      : null
    if (
      parsed !== null &&
      (!Number.isFinite(parsed) || parsed < 1 || parsed > 200)
    ) {
      setError('Le diamètre doit être compris entre 1 et 200 cm.')
      return
    }
    setError(null)
    onConfirm({
      completedDate,
      targetDiameterCm: parsed,
    })
    onClose()
  }

  return (
    <BottomSheet
      open
      title={`Terminer le rempotage — ${plant.name}`}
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
            Confirmer « Fait »
          </button>
        </>
      }
    >
      <div className="form-stack">
        {error ? <div className="alert-error">{error}</div> : null}

        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
          La date du rempotage sera ajoutée à l’historique de{' '}
          <strong>{plant.name}</strong>.
        </p>

        <div className="form-grid-2">
          <label className="field">
            <span className="field-label">Date du rempotage</span>
            <input
              type="date"
              className="input"
              value={completedDate}
              onChange={(e) => setCompletedDate(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field-label">Nouveau diamètre (cm)</span>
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

        {reservedItemsToConsume.length > 0 ? (
          <div className="info-banner">
            <div>
              <strong>Articles qui seront marqués utilisés :</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {reservedItemsToConsume.map((item) => (
                  <li key={item.id}>
                    {potCategoryLabel(item.category)} ·{' '}
                    {item.diameterCm != null
                      ? `Ø ${item.diameterCm} cm`
                      : 'À mesurer'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </BottomSheet>
  )
}

export function CompleteRepottingModal(props: CompleteRepottingModalProps) {
  if (!props.plan || !props.plant) return null
  return (
    <CompleteRepottingContent
      key={props.plan.id}
      plan={props.plan}
      plant={props.plant}
      reservedItemsToConsume={props.reservedItemsToConsume}
      onClose={props.onClose}
      onConfirm={props.onConfirm}
    />
  )
}
