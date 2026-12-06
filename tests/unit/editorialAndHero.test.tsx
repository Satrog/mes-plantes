import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TodayView } from '../../src/components/TodayView'
import type { Plant, PlantEvent } from '../../src/types/models'
import { addDays, getTodayParis } from '../../src/utils/dates'
import {
  getAllClearMessage,
  getHumidIntervalSuggestion,
  getSeasonLabelFr,
  getTimeGreetingFr,
  summarizeRecentCare,
} from '../../src/utils/editorial'

function makePlant(overrides: Partial<Plant>): Plant {
  const now = '2026-01-01T10:00:00Z'
  return {
    id: overrides.id ?? 'p-1',
    name: overrides.name ?? 'Plante test',
    botanicalName: '',
    photoId: null,
    location: 'Salon',
    lightNeeds: 'Lumière douce',
    wateringCriteria: 'Sec sur 2 cm',
    wateringMode: 'classic',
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

describe('Editorial & Jungle Hero (V2.2-A)', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('calcule correctement salutations horaires, saisons et bilan de soins récents', () => {
    expect(getTimeGreetingFr(8)).toBe('Bon matin')
    expect(getTimeGreetingFr(15)).toBe('Bel après-midi')
    expect(getTimeGreetingFr(20)).toBe('Douce soirée')
    expect(getTimeGreetingFr(2)).toBe('Nuit paisible')

    expect(getSeasonLabelFr('2026-04-10')).toBe('Printemps')
    expect(getSeasonLabelFr('2026-07-15')).toBe('Été')
    expect(getSeasonLabelFr('2026-10-05')).toBe('Automne')
    expect(getSeasonLabelFr('2026-01-12')).toBe('Hiver')

    expect(getAllClearMessage('2026-04-10').length).toBeGreaterThan(10)

    const today = '2026-04-10'
    const events: PlantEvent[] = [
      {
        id: 'e1',
        plantId: 'p1',
        type: 'watered',
        date: today,
        createdAt: '2026-04-10T09:00:00Z',
      },
      {
        id: 'e2',
        plantId: 'p2',
        type: 'soil_humid',
        date: '2026-04-06',
        createdAt: '2026-04-06T09:00:00Z',
      },
      {
        id: 'e3',
        plantId: 'p2',
        type: 'watered',
        date: '2026-03-25',
        createdAt: '2026-03-25T09:00:00Z',
      },
    ]
    expect(summarizeRecentCare(events, today)).toEqual({
      todayCount: 1,
      last7DaysCount: 2,
    })
  })

  it('affiche la carte Hero « Jungle sereine » et le bilan de soins quand toutes les plantes sont vérifiées', () => {
    const today = getTodayParis()
    const plants = [
      makePlant({ id: 'p1', name: 'Maranta', nextCheckDate: addDays(today, 2) }),
      makePlant({ id: 'p2', name: 'Plante ZZ', nextCheckDate: addDays(today, 5) }),
    ]
    const events: PlantEvent[] = [
      {
        id: 'e1',
        plantId: 'p1',
        type: 'watered',
        date: today,
        createdAt: `${today}T09:00:00Z`,
      },
    ]

    render(
      <TodayView
        plants={plants}
        events={events}
        photoUrls={{}}
        showStarterBanner={false}
        onDismissStarterBanner={vi.fn()}
        onSelectPlant={vi.fn()}
        onWatered={vi.fn()}
        onQuickHumid={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
      />,
    )

    expect(screen.getByText('Jungle sereine')).toBeTruthy()
    expect(screen.getByText('2/2')).toBeTruthy()
    expect(screen.getByText('1 geste aujourd’hui')).toBeTruthy()
    expect(screen.getByText('1 soin sur 7 j')).toBeTruthy()
  })

  it('propose d’espacer l’intervalle en 1 tap quand une plante cumule >= 2 reports soil_humid récents', () => {
    const today = getTodayParis()
    const plant = makePlant({
      id: 'p1',
      name: 'Maranta',
      checkIntervalDays: 7,
      nextCheckDate: today,
    })
    const events: PlantEvent[] = [
      {
        id: 'e1',
        plantId: 'p1',
        type: 'soil_humid',
        date: addDays(today, -2),
        createdAt: '2026-04-08T09:00:00Z',
      },
      {
        id: 'e2',
        plantId: 'p1',
        type: 'soil_humid',
        date: addDays(today, -4),
        createdAt: '2026-04-06T09:00:00Z',
      },
    ]
    expect(getHumidIntervalSuggestion(plant, events)).toBe(9)

    const onAdjustInterval = vi.fn()
    render(
      <TodayView
        plants={[plant]}
        events={events}
        photoUrls={{}}
        showStarterBanner={false}
        onDismissStarterBanner={vi.fn()}
        onSelectPlant={vi.fn()}
        onWatered={vi.fn()}
        onQuickHumid={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onAdjustInterval={onAdjustInterval}
      />,
    )

    const btn = screen.getByRole('button', { name: /Souvent humide/ })
    fireEvent.click(btn)
    expect(onAdjustInterval).toHaveBeenCalledWith(plant, 9)
  })
})
