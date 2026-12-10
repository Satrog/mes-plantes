import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TodayView } from '../../src/components/TodayView'
import type { Plant } from '../../src/types/models'
import { getTodayParis } from '../../src/utils/dates'

function makePlant(overrides: Partial<Plant>): Plant {
  const now = '2026-01-01T10:00:00Z'
  return {
    id: overrides.id ?? 'p-1',
    name: overrides.name ?? 'Maranta',
    botanicalName: 'Maranta leuconeura',
    photoId: null,
    location: 'Salon',
    lightNeeds: 'Lumière douce',
    wateringCriteria: 'Sec sur 1 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 14,
    notes: '',
    nextCheckDate: overrides.nextCheckDate ?? getTodayParis(),
    lastWateredDate: null,
    lastReservoirFillDate: null,
    lastCheckedDate: null,
    archived: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

describe('TodayInteractiveTour — Guide rapide des boutons', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('ouvre le guide interactif en 5 étapes depuis TodayView, navigue entre les étapes et se ferme', () => {
    render(
      <TodayView
        plants={[makePlant({})]}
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

    fireEvent.click(
      screen.getByRole('button', { name: /Ouvrir le guide rapide/i }),
    )

    expect(
      screen.getByRole('dialog', { name: /Guide rapide · Aujourd’hui/i }),
    ).toBeTruthy()
    expect(
      screen.getByText('Météo de la jungle & Tournée express'),
    ).toBeTruthy()

    // Avancer à l'étape 2
    fireEvent.click(screen.getByRole('button', { name: /Suivant/i }))
    expect(screen.getByText('Bouton « Arrosée »')).toBeTruthy()

    // Sauter directement à l'étape 4 via la pastille
    fireEvent.click(screen.getByRole('tab', { name: /Étape 4/i }))
    expect(screen.getByText('Frise 7 jours & Routines')).toBeTruthy()

    // Terminer le guide
    fireEvent.click(screen.getByRole('button', { name: /C’est compris/i }))
    expect(
      screen.queryByRole('dialog', { name: /Guide rapide · Aujourd’hui/i }),
    ).toBeNull()
  })
})
