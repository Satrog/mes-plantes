import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LightPlacementAssistant } from '../../src/components/LightPlacementAssistant'
import { PlantFormModal } from '../../src/components/PlantFormModal'
import { RoomsManagerModal } from '../../src/components/RoomsManagerModal'
import type { Plant } from '../../src/types/models'
import {
  evaluatePlantInRoomSpot,
  readRoomSpots,
  writeRoomSpots,
} from '../../src/utils/roomsStorage'

function makePlant(overrides: Partial<Plant>): Plant {
  const now = '2026-06-01T10:00:00Z'
  return {
    id: overrides.id ?? 'p-1',
    name: overrides.name ?? 'Maranta',
    botanicalName: overrides.botanicalName ?? 'Maranta leuconeura',
    photoId: null,
    location: overrides.location ?? 'Bureau',
    lightNeeds: '',
    wateringCriteria: 'Sec sur 1 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 14,
    notes: '',
    nextCheckDate: null,
    lastWateredDate: null,
    lastReservoirFillDate: null,
    lastCheckedDate: null,
    archived: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

describe('V3.5 — Mes pièces & sources de lumière (fenêtre / lampe)', () => {
  afterEach(() => {
    cleanup()
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('évalue la compatibilité d’une plante sous lampe LED ou près d’une fenêtre', () => {
    const maranta = makePlant({
      name: 'Maranta',
      botanicalName: 'Maranta leuconeura',
    })
    const lampSpot = {
      id: 'r-lamp',
      name: 'Bureau',
      lightSource: 'grow_lamp' as const,
      distanceNote: 'Lampe LED 10 h/j',
    }
    const sunnySpot = {
      id: 'r-sun',
      name: 'Balcon Sud',
      lightSource: 'window_sunny' as const,
      distanceNote: 'Plein soleil',
    }

    expect(evaluatePlantInRoomSpot(maranta, lampSpot).status).toBe('ideal')
    expect(evaluatePlantInRoomSpot(maranta, sunnySpot).status).toBe('caution')
  })

  it('crée une pièce avec source Lampe LED dans RoomsManagerModal et la persiste', () => {
    const maranta = makePlant({ location: 'Bureau' })
    const onNotify = vi.fn()

    render(
      <RoomsManagerModal
        open
        plants={[maranta]}
        onClose={vi.fn()}
        onNotify={onNotify}
      />,
    )

    fireEvent.change(screen.getByLabelText(/Nom de la pièce/i), {
      target: { value: 'Bureau' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Lampe LED/i }))
    fireEvent.change(screen.getByLabelText(/Précision fenêtre \/ lampe/i), {
      target: { value: 'Sous lampe horticole 10 h/j' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Ajouter cette pièce/i }))

    const saved = readRoomSpots()
    expect(saved).toHaveLength(1)
    expect(saved[0].name).toBe('Bureau')
    expect(saved[0].lightSource).toBe('grow_lamp')
    expect(screen.getByText(/Maranta · Idéal/i)).toBeTruthy()
  })

  it('propose les pièces enregistrées en 1 tap dans PlantFormModal et LightPlacementAssistant', () => {
    writeRoomSpots([
      {
        id: 'r-1',
        name: 'Salon fenêtre',
        lightSource: 'window_indirect',
        distanceNote: 'À 1 m de la fenêtre Est',
      },
    ])

    const maranta = makePlant({ location: '' })

    render(
      <PlantFormModal
        open
        plant={null}
        existingPhotoUrl={null}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: /Salon fenêtre · Fenêtre douce/i }),
    )
    expect(
      (screen.getByLabelText('Pièce ou emplacement') as HTMLInputElement).value,
    ).toBe('Salon fenêtre')
    expect(
      (screen.getByLabelText('Besoins en lumière') as HTMLInputElement).value,
    ).toContain('À 1 m de la fenêtre Est')

    cleanup()

    render(<LightPlacementAssistant plants={[maranta]} />)
    const roomChip = screen.getByRole('button', {
      name: /Salon fenêtre · Fenêtre douce/i,
    })
    fireEvent.click(roomChip)
    expect(roomChip.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText(/Idéal ici/i)).toBeTruthy()
  })
})
