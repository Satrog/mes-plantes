import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PlantDetailModal } from '../../src/components/PlantDetailModal'
import { PlantsView } from '../../src/components/PlantsView'
import { PotsView } from '../../src/components/PotsView'
import type { Plant, PotItem, RepottingPlan } from '../../src/types/models'
import { addDays, getTodayParis } from '../../src/utils/dates'
import {
  getHerbierTileStatus,
  getRepottingMaterialStatus,
} from '../../src/utils/viewHelpers'

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})

function makePlant(overrides: Partial<Plant> = {}): Plant {
  const today = getTodayParis()
  return {
    id: 'plant-1',
    name: 'Monstera du salon',
    botanicalName: 'Monstera deliciosa',
    photoId: null,
    illustrationKey: 'monstera',
    location: 'Salon',
    lightNeeds: 'Lumière vive indirecte',
    wateringCriteria: 'Sec sur 3 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 18,
    notes: '',
    nextCheckDate: today,
    lastWateredDate: addDays(today, -7),
    lastReservoirFillDate: null,
    lastCheckedDate: addDays(today, -7),
    archived: false,
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-03T10:00:00Z',
    ...overrides,
  }
}

function makePotItem(overrides: Partial<PotItem> = {}): PotItem {
  return {
    id: 'pot-1',
    category: 'grow_pot',
    diameterCm: 18,
    quantity: 1,
    status: 'available',
    plantId: null,
    notes: '',
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-01T10:00:00Z',
    ...overrides,
  }
}

function makeRepotting(overrides: Partial<RepottingPlan> = {}): RepottingPlan {
  return {
    id: 'repot-1',
    plantId: 'plant-1',
    currentPotInfo: 'Ø 16 cm',
    targetDiameterCm: 18,
    neededItemsNote: 'Terreau aéré',
    linkedItemIds: [],
    plannedDate: null,
    status: 'to_prepare',
    completedDate: null,
    notes: '',
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-01T10:00:00Z',
    ...overrides,
  }
}

describe('UI-2 — Mon herbier (PlantsView)', () => {
  it('generates dynamic 1-tap room filter pills with counts, aria-pressed, and accurate filtering', () => {
    const today = getTodayParis()
    const plants = [
      makePlant({
        id: 'p-salon-1',
        name: 'Monstera',
        location: 'Salon',
        nextCheckDate: today,
      }),
      makePlant({
        id: 'p-salon-2',
        name: 'Pothos doré',
        botanicalName: 'Epipremnum aureum',
        location: 'salon',
        nextCheckDate: addDays(today, 3),
      }),
      makePlant({
        id: 'p-bureau-1',
        name: 'Plante ZZ',
        botanicalName: 'Zamioculcas zamiifolia',
        location: 'Bureau',
        nextCheckDate: addDays(today, 12),
      }),
      makePlant({
        id: 'p-unplaced',
        name: 'Calathea',
        botanicalName: 'Calathea orbifolia',
        location: '',
        nextCheckDate: addDays(today, 1),
      }),
    ]

    render(
      <PlantsView
        plants={plants}
        photoUrls={{}}
        onSelectPlant={vi.fn()}
        onAddPlant={vi.fn()}
        onNotify={vi.fn()}
      />,
    )

    const filterGroup = screen.getByRole('group', { name: 'Filtrer les plantes' })
    const salonBtn = within(filterGroup).getByRole('button', {
      name: /Salon\s*2/i,
    })
    const bureauBtn = within(filterGroup).getByRole('button', {
      name: /Bureau\s*1/i,
    })

    expect(salonBtn).toHaveAttribute('aria-pressed', 'false')
    expect(bureauBtn).toHaveAttribute('aria-pressed', 'false')
    // Unplaced plants must not create a bogus room pill
    expect(
      within(filterGroup).queryByRole('button', { name: /À placer|Emplacement/i }),
    ).toBeNull()

    // Tap Salon -> shows only the 2 salon plants
    fireEvent.click(salonBtn)
    expect(salonBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Monstera/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Pothos doré/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Plante ZZ/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /Calathea/i })).toBeNull()

    // Tap Bureau -> switches directly to Bureau
    fireEvent.click(bureauBtn)
    expect(bureauBtn).toHaveAttribute('aria-pressed', 'true')
    expect(salonBtn).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: /Plante ZZ/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Monstera/i })).toBeNull()

    // Tap active room pill again -> toggles back to Toutes
    fireEvent.click(bureauBtn)
    expect(bureauBtn).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: /Monstera/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Calathea/i })).toBeInTheDocument()
  })

  it('distinguishes 3 scannable tile states (due, week, calm) with room line and micro gauges', () => {
    const today = getTodayParis()
    const dueStatus = getHerbierTileStatus(today, today)
    const tomorrowStatus = getHerbierTileStatus(addDays(today, 1), today)
    const weekStatus = getHerbierTileStatus(addDays(today, 5), today)
    const calmStatus = getHerbierTileStatus(addDays(today, 14), today)

    expect(dueStatus.state).toBe('due')
    expect(dueStatus.pillLabel).toBe('Aujourd’hui')
    expect(tomorrowStatus.state).toBe('week')
    expect(tomorrowStatus.pillLabel).toBe('Demain')
    expect(weekStatus.state).toBe('week')
    expect(weekStatus.pillLabel).toBe('Dans 5 j')
    expect(calmStatus.state).toBe('calm')

    const plants = [
      makePlant({
        id: 'p-due',
        name: 'Ficus urgent',
        location: 'Salon',
        nextCheckDate: today,
      }),
      makePlant({
        id: 'p-week',
        name: 'Maranta semaine',
        location: 'Chambre',
        nextCheckDate: addDays(today, 3),
      }),
      makePlant({
        id: 'p-calm',
        name: 'ZZ tranquille',
        location: 'Bureau',
        nextCheckDate: addDays(today, 15),
      }),
    ]

    render(
      <PlantsView
        plants={plants}
        photoUrls={{}}
        onSelectPlant={vi.fn()}
        onAddPlant={vi.fn()}
        onNotify={vi.fn()}
      />,
    )

    const dueTile = screen.getByRole('button', { name: /Ficus urgent/i })
    const weekTile = screen.getByRole('button', { name: /Maranta semaine/i })
    const calmTile = screen.getByRole('button', { name: /ZZ tranquille/i })

    expect(dueTile).toHaveAttribute('data-tile-state', 'due')
    expect(within(dueTile).getByText('Aujourd’hui')).toBeInTheDocument()
    expect(within(dueTile).getByText('Salon')).toBeInTheDocument()

    expect(weekTile).toHaveAttribute('data-tile-state', 'week')
    expect(within(weekTile).getByText('Dans 3 j')).toBeInTheDocument()
    expect(within(weekTile).getByText('Chambre')).toBeInTheDocument()

    expect(calmTile).toHaveAttribute('data-tile-state', 'calm')
    expect(within(calmTile).getByText('Bureau')).toBeInTheDocument()

    // Compact controls expose search, layout toggle, and Ajouter button
    expect(
      screen.getByRole('searchbox', { name: 'Rechercher une plante' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Affichage grille botanique' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('button', { name: 'Affichage liste détaillée' }),
    ).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Ajouter' })).toBeInTheDocument()
  })
})

describe('UI-2 — Atelier pots (PotsView)', () => {
  const noopPotsHandlers = {
    onSavePotItem: vi.fn(),
    onDeletePotItem: vi.fn(),
    onMarkPotAvailable: vi.fn(),
    onSaveRepotting: vi.fn(),
    onDeleteRepotting: vi.fn(),
    onChangeRepottingStatus: vi.fn(),
    onCompleteRepotting: vi.fn(),
    onNotify: vi.fn(),
  }

  it('separates Prêts / À préparer, shows material status banners, and collapses Terminés by default', () => {
    const plants = [
      makePlant({ id: 'p-ready', name: 'Monstera prête' }),
      makePlant({ id: 'p-missing', name: 'Calathea en attente' }),
      makePlant({ id: 'p-done', name: 'Pilea terminée' }),
    ]

    const potItems = [
      makePotItem({
        id: 'item-avail',
        category: 'grow_pot',
        diameterCm: 20,
        status: 'available',
        plantId: 'p-ready',
      }),
      makePotItem({
        id: 'item-buy-1',
        category: 'cache_pot',
        diameterCm: 16,
        quantity: 2,
        status: 'to_buy',
        plantId: 'p-missing',
      }),
    ]

    const repottings = [
      makeRepotting({
        id: 'r-ready',
        plantId: 'p-ready',
        status: 'ready',
        linkedItemIds: ['item-avail'],
      }),
      makeRepotting({
        id: 'r-missing',
        plantId: 'p-missing',
        status: 'to_prepare',
        linkedItemIds: ['item-buy-1'],
      }),
      makeRepotting({
        id: 'r-done',
        plantId: 'p-done',
        status: 'done',
        completedDate: getTodayParis(),
      }),
    ]

    expect(getRepottingMaterialStatus(repottings[0], potItems)).toEqual({
      kind: 'complete',
    })
    expect(getRepottingMaterialStatus(repottings[1], potItems)).toEqual({
      kind: 'missing',
      missingCount: 2,
    })

    render(
      <PotsView
        plants={plants}
        potItems={potItems}
        repottings={repottings}
        {...noopPotsHandlers}
      />,
    )

    // Active headings Prêts and À préparer shown; Terminés folded by default
    expect(screen.getByText('Prêts (1)')).toBeInTheDocument()
    expect(screen.getByText('À préparer (1)')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: 'Monstera prête' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: 'Calathea en attente' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { level: 3, name: 'Pilea terminée' }),
    ).toBeNull()

    // Immediate material status banners on active repottings
    expect(screen.getByText('Matériel complet ✓')).toBeInTheDocument()
    expect(screen.getByText('Manque 2 articles à acheter')).toBeInTheDocument()

    // Expand Terminés (1)
    const doneToggle = screen.getByRole('button', { name: 'Terminés (1)' })
    expect(doneToggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(doneToggle)
    expect(doneToggle).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('heading', { level: 3, name: 'Pilea terminée' }),
    ).toBeInTheDocument()

    // Clicking inline Achats shortcut on the missing-material banner switches to Achats tab
    fireEvent.click(screen.getByRole('button', { name: 'Achats' }))
    expect(
      screen.getByRole('tab', { name: 'Achats (2)' }),
    ).toHaveAttribute('aria-selected', 'true')
  })

  it('removes duplicated À acheter section from Inventaire, links to Achats, and folds Utilisés by default', () => {
    const onMarkPotAvailable = vi.fn()
    const plants = [makePlant({ id: 'p1', name: 'Monstera' })]
    const potItems = [
      makePotItem({
        id: 'pot-buy',
        category: 'cache_pot',
        diameterCm: 22,
        quantity: 1,
        status: 'to_buy',
        plantId: 'p1',
      }),
      makePotItem({
        id: 'pot-avail',
        category: 'grow_pot',
        diameterCm: 18,
        quantity: 2,
        status: 'available',
      }),
      makePotItem({
        id: 'pot-used',
        category: 'saucer',
        diameterCm: 14,
        quantity: 1,
        status: 'used',
      }),
    ]

    render(
      <PotsView
        plants={plants}
        potItems={potItems}
        repottings={[]}
        {...noopPotsHandlers}
        onMarkPotAvailable={onMarkPotAvailable}
      />,
    )

    fireEvent.click(screen.getByRole('tab', { name: 'Inventaire' }))

    // No duplicated to_buy card in Inventaire; shows link to Achats instead
    expect(
      screen.queryByRole('heading', { level: 3, name: 'Cache-pot · Ø 22 cm' }),
    ).toBeNull()
    const shoppingShortcut = screen.getByRole('button', {
      name: /1 article dans Achats/i,
    })
    expect(shoppingShortcut).toBeInTheDocument()

    // Available stock shown directly
    expect(
      screen.getByRole('heading', { level: 3, name: 'Pot de culture · Ø 18 cm' }),
    ).toBeInTheDocument()

    // Used items folded by default
    expect(
      screen.queryByRole('heading', { level: 3, name: 'Soucoupe · Ø 14 cm' }),
    ).toBeNull()
    const usedToggle = screen.getByRole('button', { name: 'Utilisés (1)' })
    expect(usedToggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(usedToggle)
    expect(usedToggle).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('heading', { level: 3, name: 'Soucoupe · Ø 14 cm' }),
    ).toBeInTheDocument()

    // Shortcut navigates to Achats tab and 1-tap Acheté works
    fireEvent.click(shoppingShortcut)
    expect(screen.getByRole('tab', { name: 'Achats (1)' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByText('1 × Ø 22 cm')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Acheté' }))
    expect(onMarkPotAvailable).toHaveBeenCalledWith(potItems[0])
  })
})

describe('UI-2 — Lien rempotage dans PlantDetailModal', () => {
  it('shows a discreet repotting banner on Suivi tab when an active plan exists and opens Atelier pots', () => {
    const onOpenPots = vi.fn()
    const plant = makePlant({ id: 'p-1', name: 'Monstera' })
    const repottings = [
      makeRepotting({
        id: 'r-1',
        plantId: 'p-1',
        targetDiameterCm: 22,
        status: 'ready',
      }),
    ]

    render(
      <PlantDetailModal
        plant={plant}
        photoUrl={null}
        events={[]}
        repottings={repottings}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onToggleArchive={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onEditEvent={vi.fn()}
        onAddManualEvent={vi.fn()}
        onOpenPots={onOpenPots}
      />,
    )

    expect(screen.getByText(/Rempotage prévu/i)).toBeInTheDocument()
    expect(screen.getByText(/Ø 22 cm/i)).toBeInTheDocument()
    expect(screen.getByText('Prêt')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Atelier pots/i }))
    expect(onOpenPots).toHaveBeenCalledTimes(1)
  })

  it('hides the repotting banner when the plant only has a completed repotting', () => {
    const plant = makePlant({ id: 'p-1', name: 'Monstera' })
    const repottings = [
      makeRepotting({
        id: 'r-done',
        plantId: 'p-1',
        targetDiameterCm: 20,
        status: 'done',
      }),
    ]

    render(
      <PlantDetailModal
        plant={plant}
        photoUrl={null}
        events={[]}
        repottings={repottings}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onToggleArchive={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onEditEvent={vi.fn()}
        onAddManualEvent={vi.fn()}
        onOpenPots={vi.fn()}
      />,
    )

    expect(screen.queryByText(/Rempotage prévu/i)).toBeNull()
  })
})
