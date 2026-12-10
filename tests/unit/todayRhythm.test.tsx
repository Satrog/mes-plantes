import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TodayView } from '../../src/components/TodayView'
import type { Plant, PotItem, RepottingPlan } from '../../src/types/models'
import { addDays, getTodayParis } from '../../src/utils/dates'

function makePlant(overrides: Partial<Plant>): Plant {
  const now = '2026-01-01T10:00:00Z'
  return {
    id: overrides.id ?? 'plant-1',
    name: overrides.name ?? 'Plante test',
    botanicalName: overrides.botanicalName ?? '',
    photoId: null,
    location: overrides.location ?? 'Salon',
    lightNeeds: 'Lumière douce',
    wateringCriteria: 'Sec sur 2 cm',
    wateringMode: overrides.wateringMode ?? 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 14,
    notes: '',
    nextCheckDate: overrides.nextCheckDate ?? null,
    lastWateredDate: null,
    lastReservoirFillDate: null,
    lastCheckedDate: null,
    archived: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

describe('TodayView — Pulse, rythmes 3 horizons et report express', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('affiche le bandeau Pulse (Aujourd’hui, Cette semaine, Saison & pots) et sépare Cette semaine de Plus tard', () => {
    const today = getTodayParis()
    const plants: Plant[] = [
      makePlant({ id: 'p-due', name: 'Maranta', nextCheckDate: today }),
      makePlant({
        id: 'p-week',
        name: 'Calathea',
        nextCheckDate: addDays(today, 3),
      }),
      makePlant({
        id: 'p-later',
        name: 'Plante ZZ',
        nextCheckDate: addDays(today, 12),
      }),
    ]
    const repottings: RepottingPlan[] = [
      {
        id: 'rep-1',
        plantId: 'p-due',
        currentPotInfo: '12 cm',
        targetDiameterCm: 15,
        neededItemsNote: '',
        linkedItemIds: [],
        plannedDate: null,
        completedDate: null,
        status: 'ready',
        notes: '',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ]
    const potItems: PotItem[] = []
    const onOpenPots = vi.fn()

    render(
      <TodayView
        plants={plants}
        photoUrls={{}}
        repottings={repottings}
        potItems={potItems}
        showStarterBanner={false}
        onDismissStarterBanner={vi.fn()}
        onSelectPlant={vi.fn()}
        onWatered={vi.fn()}
        onQuickHumid={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onOpenPots={onOpenPots}
      />,
    )

    expect(screen.getByText('1 terreau à sentir')).toBeInTheDocument()
    expect(screen.getByText('2/3')).toBeInTheDocument()

    // Cette semaine visible directement, Plus tard replié par défaut quand Cette semaine est non vide
    expect(screen.getByText('Cette semaine (J+1 → J+7)')).toBeInTheDocument()
    expect(screen.getByText('Calathea')).toBeInTheDocument()
    expect(screen.queryByText('Plante ZZ')).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: /Plus tard \(> 7 j\)/i }),
    )
    expect(screen.getByText('Plante ZZ')).toBeInTheDocument()
  })

  it('affiche uniquement Arrosée et Terreau encore humide avec tooltips explicatifs', () => {
    const today = getTodayParis()
    const plant = makePlant({ id: 'p-1', name: 'Philodendron', nextCheckDate: today })
    const onSoilHumid = vi.fn()

    render(
      <TodayView
        plants={[plant]}
        photoUrls={{}}
        showStarterBanner={false}
        onDismissStarterBanner={vi.fn()}
        onSelectPlant={vi.fn()}
        onWatered={vi.fn()}
        onQuickHumid={vi.fn()}
        onSoilHumid={onSoilHumid}
        onReservoirFilled={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: /Humide \+2 j/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /Réserve remplie/i })).toBeNull()

    const wateredBtn = screen.getByRole('button', { name: 'Arrosée' })
    expect(wateredBtn.getAttribute('title')).toMatch(/Enregistrer un arrosage/i)

    const humidBtn = screen.getByRole('button', { name: /Terreau encore humide/i })
    expect(humidBtn.getAttribute('title')).toMatch(/reporter la vérification/i)
    fireEvent.click(humidBtn)
    expect(onSoilHumid).toHaveBeenCalledWith(plant)
  })
})
