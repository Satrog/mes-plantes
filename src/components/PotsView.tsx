import {
  Check,
  CheckCircle2,
  Copy,
  PackageCheck,
  Pencil,
  Plus,
  ShoppingBag,
} from 'lucide-react'
import { useState } from 'react'
import { selectConsumedPotItems } from '../db/storage'
import type {
  Plant,
  PotCategory,
  PotItem,
  RepottingPlan,
  RepottingStatus,
} from '../types/models'
import { copyToClipboard } from '../utils/clipboard'
import { formatFullDate } from '../utils/dates'
import { potCategoryLabel, potCategoryPlural } from '../utils/labels'
import {
  CompleteRepottingModal,
  PotItemModal,
  RepottingFormModal,
} from './PotModals'

interface PotsViewProps {
  plants: Plant[]
  potItems: PotItem[]
  repottings: RepottingPlan[]
  onSavePotItem: (
    existingId: string | null,
    values: {
      category: PotCategory
      diameterCm: number | null
      quantity: number
      status: PotItem['status']
      plantId: string | null
      notes: string
    },
  ) => void
  onDeletePotItem: (id: string) => void
  onMarkPotAvailable: (item: PotItem) => void
  onSaveRepotting: (
    existingId: string | null,
    values: {
      plantId: string
      currentPotInfo: string
      targetDiameterCm: number | null
      neededItemsNote: string
      linkedItemIds: string[]
      plannedDate: string | null
      status: RepottingStatus
      notes: string
    },
  ) => void
  onDeleteRepotting: (id: string) => void
  onChangeRepottingStatus: (plan: RepottingPlan, status: 'to_prepare' | 'ready') => void
  onCompleteRepotting: (
    plan: RepottingPlan,
    params: { completedDate: string; targetDiameterCm: number | null },
  ) => void
  onNotify: (message: string) => void
}

function repottingStatusLabel(status: RepottingStatus): string {
  switch (status) {
    case 'to_prepare':
      return 'À préparer'
    case 'ready':
      return 'Prêt'
    case 'done':
      return 'Fait'
  }
}

export function PotsView({
  plants,
  potItems,
  repottings,
  onSavePotItem,
  onDeletePotItem,
  onMarkPotAvailable,
  onSaveRepotting,
  onDeleteRepotting,
  onChangeRepottingStatus,
  onCompleteRepotting,
  onNotify,
}: PotsViewProps) {
  const [subTab, setSubTab] = useState<'repottings' | 'inventory' | 'shopping'>(
    'repottings',
  )
  const [categoryFilter, setCategoryFilter] = useState<'all' | PotCategory>('all')
  const [showUsedItems, setShowUsedItems] = useState(false)

  const [editingItem, setEditingItem] = useState<PotItem | null>(null)
  const [showItemModal, setShowItemModal] = useState(false)

  const [editingPlan, setEditingPlan] = useState<RepottingPlan | null>(null)
  const [showPlanModal, setShowPlanModal] = useState(false)

  const [completingPlan, setCompletingPlan] = useState<RepottingPlan | null>(null)

  const plantById = new Map(plants.map((p) => [p.id, p]))

  const getItemsToConsumeForPlan = (plan: RepottingPlan): PotItem[] =>
    selectConsumedPotItems(plan, potItems)

  // Inventory grouping
  const filteredInventory = potItems.filter(
    (i) => categoryFilter === 'all' || i.category === categoryFilter,
  )
  const toBuyItems = filteredInventory.filter((i) => i.status === 'to_buy')
  const availableItems = filteredInventory.filter((i) => i.status === 'available')
  const usedItems = filteredInventory.filter((i) => i.status === 'used')

  // Shopping list grouped by category and diameter
  const shoppingByCategory = (() => {
    const categories: PotCategory[] = ['grow_pot', 'cache_pot', 'saucer']
    return categories
      .map((category) => {
        const items = potItems.filter(
          (i) => i.status === 'to_buy' && i.category === category,
        )
        const groupMap = new Map<
          string,
          {
            diameterCm: number | null
            totalQty: number
            plantNames: string[]
            itemIds: string[]
            items: PotItem[]
          }
        >()

        for (const item of items) {
          const key = item.diameterCm != null ? String(item.diameterCm) : 'measure'
          const existing = groupMap.get(key) ?? {
            diameterCm: item.diameterCm,
            totalQty: 0,
            plantNames: [],
            itemIds: [],
            items: [],
          }
          existing.totalQty += item.quantity
          existing.itemIds.push(item.id)
          existing.items.push(item)
          if (item.plantId) {
            const pName = plantById.get(item.plantId)?.name
            if (pName && !existing.plantNames.includes(pName)) {
              existing.plantNames.push(pName)
            }
          }
          groupMap.set(key, existing)
        }

        const groups = Array.from(groupMap.values()).sort((a, b) => {
          if (a.diameterCm === null && b.diameterCm !== null) return 1
          if (a.diameterCm !== null && b.diameterCm === null) return -1
          return (a.diameterCm ?? 0) - (b.diameterCm ?? 0)
        })

        return { category, groups }
      })
      .filter((entry) => entry.groups.length > 0)
  })()

  const totalToBuyCount = potItems
    .filter((i) => i.status === 'to_buy')
    .reduce((sum, i) => sum + i.quantity, 0)

  const handleCopyShoppingList = async () => {
    const lines: string[] = ['LISTE D’ACHATS — MES PLANTES', '']
    for (const section of shoppingByCategory) {
      lines.push(potCategoryPlural(section.category).toUpperCase())
      for (const g of section.groups) {
        const diamLabel =
          g.diameterCm != null ? `Ø ${g.diameterCm} cm` : 'À mesurer'
        const plantsPart =
          g.plantNames.length > 0 ? ` (${g.plantNames.join(', ')})` : ''
        lines.push(`- ${g.totalQty} × ${diamLabel}${plantsPart}`)
      }
      lines.push('')
    }

    const ok = await copyToClipboard(lines.join('\n').trim())
    onNotify(
      ok
        ? 'Liste d’achats copiée dans le presse-papiers.'
        : 'Impossible de copier automatiquement.',
    )
  }

  const orderedRepottings = [...repottings].sort((a, b) => {
    const rank: Record<RepottingStatus, number> = {
      ready: 0,
      to_prepare: 1,
      done: 2,
    }
    if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status]
    return (a.plannedDate ?? '9999').localeCompare(b.plannedDate ?? '9999')
  })

  const renderInventoryCard = (item: PotItem) => {
    const plant = item.plantId ? plantById.get(item.plantId) : null
    return (
      <article key={item.id} className="card">
        <div className="pot-row">
          <div className="pot-row-main">
            <h3 className="pot-title">
              {potCategoryLabel(item.category)} ·{' '}
              {item.diameterCm != null ? `Ø ${item.diameterCm} cm` : 'À mesurer'}
            </h3>
            <div className="meta-row">
              <span className="chip">Quantité : {item.quantity}</span>
              <span
                className={`chip ${
                  item.status === 'to_buy'
                    ? 'chip-due'
                    : item.status === 'available'
                      ? 'chip-green'
                      : 'chip-muted'
                }`}
              >
                {item.status === 'to_buy'
                  ? 'À acheter'
                  : item.status === 'available'
                    ? 'Disponible'
                    : 'Utilisé'}
              </span>
              {plant ? <span className="chip">{plant.name}</span> : null}
            </div>
            {item.notes ? <p className="pot-sub">{item.notes}</p> : null}
          </div>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            aria-label="Modifier cet article"
            onClick={() => {
              setEditingItem(item)
              setShowItemModal(true)
            }}
          >
            <Pencil size={15} />
          </button>
        </div>

        {item.status === 'to_buy' ? (
          <div style={{ marginTop: 10 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-block"
              onClick={() => onMarkPotAvailable(item)}
            >
              <PackageCheck size={15} />
              Passer en disponible (acheté)
            </button>
          </div>
        ) : null}
      </article>
    )
  }

  return (
    <>
      <div className="segmented" role="tablist" aria-label="Sections pots">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'repottings'}
          className={`segmented-btn ${subTab === 'repottings' ? 'active' : ''}`}
          onClick={() => setSubTab('repottings')}
        >
          Rempotages ({repottings.filter((r) => r.status !== 'done').length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'inventory'}
          className={`segmented-btn ${subTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setSubTab('inventory')}
        >
          Inventaire
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'shopping'}
          className={`segmented-btn ${subTab === 'shopping' ? 'active' : ''}`}
          onClick={() => setSubTab('shopping')}
        >
          Achats ({totalToBuyCount})
        </button>
      </div>

      {subTab === 'repottings' ? (
        <>
          <h2 className="sr-only">Planification des rempotages</h2>
          <div className="toolbar-row">
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Préparez vos rempotages et mettez à jour les pots en un geste.
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingPlan(null)
                setShowPlanModal(true)
              }}
            >
              <Plus size={15} />
              Nouveau rempotage
            </button>
          </div>

          {orderedRepottings.length === 0 ? (
            <div className="empty-state">
              <h3>Aucun rempotage prévu</h3>
              <p>
                Ajoutez un rempotage pour noter le diamètre cible, les pots
                nécessaires et la date envisagée.
              </p>
            </div>
          ) : (
            <div className="cards-grid">
              {orderedRepottings.map((plan) => {
                const plant = plantById.get(plan.plantId)
                const linkedItems = potItems.filter((i) =>
                  plan.linkedItemIds.includes(i.id),
                )
                return (
                  <article key={plan.id} className="card">
                    <div className="pot-row">
                      <div className="pot-row-main">
                        <h3 className="pot-title">
                          {plant?.name ?? 'Plante supprimée'}
                        </h3>
                        <div className="meta-row">
                          <span
                            className={`chip ${
                              plan.status === 'done'
                                ? 'chip-green'
                                : plan.status === 'ready'
                                  ? 'chip-teal'
                                  : 'chip-due'
                            }`}
                          >
                            {repottingStatusLabel(plan.status)}
                          </span>
                          <span className="chip">
                            Pot actuel :{' '}
                            {plan.currentPotInfo ||
                              (plant?.potDiameterCm != null
                                ? `Ø ${plant.potDiameterCm} cm`
                                : 'À mesurer')}
                          </span>
                          <span className="chip">
                            Cible :{' '}
                            {plan.targetDiameterCm != null
                              ? `Ø ${plan.targetDiameterCm} cm`
                              : 'À mesurer'}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="icon-btn icon-btn-sm"
                        aria-label="Modifier ce rempotage"
                        onClick={() => {
                          setEditingPlan(plan)
                          setShowPlanModal(true)
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                    </div>

                    <div className="pot-sub" style={{ marginTop: 8 }}>
                      {plan.status === 'done' && plan.completedDate ? (
                        <div>
                          <strong>Fait le :</strong>{' '}
                          {formatFullDate(plan.completedDate)}
                        </div>
                      ) : plan.plannedDate ? (
                        <div>
                          <strong>Date prévue :</strong>{' '}
                          {formatFullDate(plan.plannedDate)}
                        </div>
                      ) : null}

                      {plan.neededItemsNote ? (
                        <div>
                          <strong>Articles nécessaires :</strong>{' '}
                          {plan.neededItemsNote}
                        </div>
                      ) : null}

                      {linkedItems.length > 0 ? (
                        <div className="meta-row" style={{ marginTop: 6 }}>
                          {linkedItems.map((it) => (
                            <span key={it.id} className="chip">
                              {potCategoryLabel(it.category)}{' '}
                              {it.diameterCm != null
                                ? `Ø ${it.diameterCm} cm`
                                : 'À mesurer'}{' '}
                              ·{' '}
                              {it.status === 'available'
                                ? 'Dispo'
                                : it.status === 'to_buy'
                                  ? 'À acheter'
                                  : 'Utilisé'}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {plan.notes ? (
                        <div style={{ marginTop: 4 }}>{plan.notes}</div>
                      ) : null}
                    </div>

                    {plan.status !== 'done' ? (
                      <div className="status-pills-row">
                        <button
                          type="button"
                          className={`btn btn-sm ${plan.status === 'to_prepare' ? 'btn-secondary' : 'btn-ghost'}`}
                          onClick={() =>
                            onChangeRepottingStatus(plan, 'to_prepare')
                          }
                        >
                          À préparer
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${plan.status === 'ready' ? 'btn-teal' : 'btn-secondary'}`}
                          onClick={() => onChangeRepottingStatus(plan, 'ready')}
                        >
                          Prêt
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => setCompletingPlan(plan)}
                        >
                          <CheckCircle2 size={15} />
                          Marquer comme fait
                        </button>
                      </div>
                    ) : null}
                  </article>
                )
              })}
            </div>
          )}
        </>
      ) : null}

      {subTab === 'inventory' ? (
        <>
          <h2 className="sr-only">Inventaire des pots et accessoires</h2>
          <div className="toolbar-row">
            <div className="filter-row">
              {(
                [
                  ['all', 'Tous'],
                  ['grow_pot', 'Culture'],
                  ['cache_pot', 'Cache-pots'],
                  ['saucer', 'Soucoupes'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={`filter-pill ${categoryFilter === val ? 'active' : ''}`}
                  onClick={() => setCategoryFilter(val)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingItem(null)
                setShowItemModal(true)
              }}
            >
              <Plus size={15} />
              Article
            </button>
          </div>

          <section className="section-block">
            <div className="section-header">
              <h3 className="section-title">
                À acheter
                <span
                  className={`count-pill ${toBuyItems.length > 0 ? 'attention' : ''}`}
                >
                  {toBuyItems.length}
                </span>
              </h3>
            </div>
            {toBuyItems.length === 0 ? (
              <div className="empty-state" style={{ padding: 14 }}>
                <p>Aucun article à acheter dans cette catégorie.</p>
              </div>
            ) : (
              <div className="cards-grid">
                {toBuyItems.map(renderInventoryCard)}
              </div>
            )}
          </section>

          <section className="section-block">
            <div className="section-header">
              <h3 className="section-title">
                Disponibles
                <span className="count-pill">{availableItems.length}</span>
              </h3>
            </div>
            {availableItems.length === 0 ? (
              <div className="empty-state" style={{ padding: 14 }}>
                <p>Aucun article disponible enregistré.</p>
              </div>
            ) : (
              <div className="cards-grid">
                {availableItems.map(renderInventoryCard)}
              </div>
            )}
          </section>

          {usedItems.length > 0 ? (
            <section className="section-block">
              <div className="section-header">
                <h3 className="section-title">
                  Utilisés lors d’un rempotage
                  <span className="count-pill">{usedItems.length}</span>
                </h3>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowUsedItems((p) => !p)}
                >
                  {showUsedItems ? 'Masquer' : 'Afficher'}
                </button>
              </div>
              {showUsedItems ? (
                <div className="cards-grid">
                  {usedItems.map(renderInventoryCard)}
                </div>
              ) : null}
            </section>
          ) : null}
        </>
      ) : null}

      {subTab === 'shopping' ? (
        <>
          <h2 className="sr-only">Liste d’achats</h2>
          <div className="toolbar-row">
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Regroupée par type et diamètre.
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setEditingItem(null)
                  setShowItemModal(true)
                }}
              >
                <Plus size={15} />
                Ajouter
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={shoppingByCategory.length === 0}
                onClick={() => void handleCopyShoppingList()}
              >
                <Copy size={15} />
                Copier
              </button>
            </div>
          </div>

          {shoppingByCategory.length === 0 ? (
            <div className="empty-state">
              <ShoppingBag
                size={26}
                color="var(--green)"
                style={{ marginBottom: 6 }}
              />
              <h3>Liste d’achats vide</h3>
              <p>
                Ajoutez des pots, cache-pots ou soucoupes avec le statut « À
                acheter » pour préparer vos courses.
              </p>
            </div>
          ) : (
            <div className="cards-grid">
              {shoppingByCategory.map((section) => (
                <div key={section.category} className="shopping-group-card">
                  <div className="shopping-group-header">
                    {potCategoryPlural(section.category)}
                  </div>
                  {section.groups.map((g) => (
                    <div
                      key={`${section.category}-${g.diameterCm ?? 'measure'}`}
                      className="shopping-line"
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          {g.totalQty} ×{' '}
                          {g.diameterCm != null
                            ? `Ø ${g.diameterCm} cm`
                            : 'À mesurer'}
                        </div>
                        {g.plantNames.length > 0 ? (
                          <div
                            style={{
                              fontSize: 12.5,
                              color: 'var(--text-secondary)',
                            }}
                          >
                            Pour : {g.plantNames.join(', ')}
                          </div>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          for (const item of g.items) {
                            onMarkPotAvailable(item)
                          }
                        }}
                      >
                        <Check size={14} />
                        Acheté
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </>
      ) : null}

      <PotItemModal
        open={showItemModal}
        item={editingItem}
        plants={plants}
        onClose={() => setShowItemModal(false)}
        onSave={(vals) => onSavePotItem(editingItem?.id ?? null, vals)}
        onDelete={onDeletePotItem}
      />

      <RepottingFormModal
        open={showPlanModal}
        plan={editingPlan}
        plants={plants}
        potItems={potItems}
        onClose={() => setShowPlanModal(false)}
        onSave={(vals) => onSaveRepotting(editingPlan?.id ?? null, vals)}
        onDelete={onDeleteRepotting}
      />

      <CompleteRepottingModal
        plan={completingPlan}
        plant={completingPlan ? plantById.get(completingPlan.plantId) ?? null : null}
        reservedItemsToConsume={
          completingPlan ? getItemsToConsumeForPlan(completingPlan) : []
        }
        onClose={() => setCompletingPlan(null)}
        onConfirm={(params) => {
          if (completingPlan) {
            onCompleteRepotting(completingPlan, params)
          }
        }}
      />
    </>
  )
}
