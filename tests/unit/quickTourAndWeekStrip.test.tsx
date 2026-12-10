import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QuickTourModal } from '../../src/components/QuickTourModal'
import { TodayView } from '../../src/components/TodayView'
import { WeekStrip } from '../../src/components/WeekStrip'
import type { Plant } from '../../src/types/models'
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
    wateringCriteria: overrides.wateringCriteria ?? 'Sec sur 2 cm',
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

describe('WeekStrip — frise 7 jours interactive', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('affiche 7 jours, regroupe les plantes dues sur Aujourd’hui et ouvre le tiroir au clic', () => {
    const today = getTodayParis()
    const inTwoDays = addDays(today, 2)
    const plants: Plant[] = [
      makePlant({ id: 'p-1', name: 'Maranta', nextCheckDate: today }),
      makePlant({ id: 'p-2', name: 'Plante ZZ', nextCheckDate: null }),
      makePlant({ id: 'p-3', name: 'Calathea', nextCheckDate: inTwoDays }),
    ]
    const onSelectPlant = vi.fn()

    render(
      <WeekStrip
        activePlants={plants}
        today={today}
        photoUrls={{}}
        onSelectPlant={onSelectPlant}
      />,
    )

    const group = screen.getByRole('group', { name: 'Jours de la semaine' })
    const dayButtons = within(group).getAllByRole('button')
    expect(dayButtons).toHaveLength(7)

    // Aujourd’hui a 2 plantes dues (today + nextCheckDate null)
    expect(dayButtons[0].getAttribute('aria-pressed')).toBe('false')
    expect(dayButtons[0].getAttribute('aria-label')).toContain('2 plantes à vérifier')

    // J+2 a 1 plante
    expect(dayButtons[2].getAttribute('aria-label')).toContain('1 plante à vérifier')

    // Clic sur J+2 ouvre le tiroir avec Calathea
    fireEvent.click(dayButtons[2])
    expect(dayButtons[2].getAttribute('aria-pressed')).toBe('true')
    const drawer = screen.getByRole('region', { name: /Détail du/ })
    expect(within(drawer).getByText('Calathea')).toBeTruthy()

    // Cliquer sur la plante déclenche onSelectPlant
    fireEvent.click(within(drawer).getByRole('button', { name: /Calathea/ }))
    expect(onSelectPlant).toHaveBeenCalledWith(plants[2])

    // Re-cliquer sur le jour ferme le tiroir
    fireEvent.click(dayButtons[2])
    expect(dayButtons[2].getAttribute('aria-pressed')).toBe('false')
    expect(screen.queryByRole('region', { name: /Détail du/ })).toBeNull()
  })
})

describe('QuickTourModal & intégration TodayView — Tournée express', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('masque le bouton Tournée express s’il y a moins de 2 plantes dues, et l’affiche dès 2 plantes', () => {
    const today = getTodayParis()
    const oneDue = [makePlant({ id: 'p-1', name: 'Maranta', nextCheckDate: today })]

    const { rerender } = render(
      <TodayView
        plants={oneDue}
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

    expect(screen.queryByRole('button', { name: /Tournée express/ })).toBeNull()

    const twoDue = [
      ...oneDue,
      makePlant({ id: 'p-2', name: 'Plante ZZ', nextCheckDate: today }),
    ]
    rerender(
      <TodayView
        plants={twoDue}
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

    expect(screen.getByRole('button', { name: /Tournée express/ })).toBeTruthy()
  })

  it('enchaîne les plantes une par une, gère Passer et affiche Tournée terminée', () => {
    const today = getTodayParis()
    const p1 = makePlant({
      id: 'p-1',
      name: 'Anthurium cristal',
      wateringMode: 'reservoir',
      nextCheckDate: today,
    })
    const p2 = makePlant({
      id: 'p-2',
      name: 'Plante ZZ',
      wateringMode: 'classic',
      nextCheckDate: today,
    })

    const onWatered = vi.fn()
    const onQuickHumid = vi.fn()
    const onSoilHumid = vi.fn()
    const onReservoirFilled = vi.fn()
    const onClose = vi.fn()

    const { rerender } = render(
      <QuickTourModal
        open
        duePlants={[p1, p2]}
        today={today}
        photoUrls={{}}
        onClose={onClose}
        onWatered={onWatered}
        onQuickHumid={onQuickHumid}
        onSoilHumid={onSoilHumid}
        onReservoirFilled={onReservoirFilled}
      />,
    )

    // Étape 1 : Anthurium cristal (boutons simplifiés sans Réserve remplie ni Humide +2 j)
    expect(screen.getByText('1 / 2')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Anthurium cristal' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Réserve remplie/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Humide \+2 j/ })).toBeNull()

    // Passer la 1re plante avance à la 2e
    fireEvent.click(screen.getByRole('button', { name: /Passer/ }))
    expect(screen.getByText('2 / 2')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Plante ZZ' })).toBeTruthy()

    // Terreau encore humide déclenche onSoilHumid
    fireEvent.click(screen.getByRole('button', { name: /Terreau encore humide/ }))
    expect(onSoilHumid).toHaveBeenCalledWith(p2)

    // Simuler la mise à jour des plantes dues après action sur p2 (p1 reste due car passée)
    rerender(
      <QuickTourModal
        open
        duePlants={[p1]}
        today={today}
        photoUrls={{}}
        onClose={onClose}
        onWatered={onWatered}
        onQuickHumid={onQuickHumid}
        onSoilHumid={onSoilHumid}
        onReservoirFilled={onReservoirFilled}
      />,
    )

    // Écran de fin avec proposition de revoir la plante passée
    expect(screen.getByText('Tournée terminée ✓')).toBeTruthy()
    const reviewBtn = screen.getByRole('button', { name: /Revoir les 1 passée/ })
    fireEvent.click(reviewBtn)

    // On revoit Anthurium cristal
    expect(screen.getByRole('heading', { name: 'Anthurium cristal' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Arrosée/ }))
    expect(onWatered).toHaveBeenCalledWith(p1)

    // Plus aucune plante due -> écran de fin complet
    rerender(
      <QuickTourModal
        open
        duePlants={[]}
        today={today}
        photoUrls={{}}
        onClose={onClose}
        onWatered={onWatered}
        onQuickHumid={onQuickHumid}
        onSoilHumid={onSoilHumid}
        onReservoirFilled={onReservoirFilled}
      />,
    )
    expect(screen.getByText('Tournée terminée ✓')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Revoir/ })).toBeNull()
  })
})
