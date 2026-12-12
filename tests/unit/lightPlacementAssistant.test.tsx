import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LightPlacementAssistant } from '../../src/components/LightPlacementAssistant'
import type { Plant } from '../../src/types/models'
import { evaluateLightPlacement } from '../../src/utils/lightPlacement'

function makePlant(overrides: Partial<Plant>): Plant {
  const now = '2026-01-01T10:00:00Z'
  return {
    id: overrides.id ?? 'p-1',
    name: overrides.name ?? 'Plante test',
    botanicalName: overrides.botanicalName ?? '',
    photoId: null,
    location: overrides.location ?? '',
    lightNeeds: '',
    wateringCriteria: '',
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

describe('LightPlacementAssistant — Où placer mes plantes ?', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('classe correctement les plantes selon le niveau de lumière (Idéal / Précaution / À éviter)', () => {
    const plants: Plant[] = [
      makePlant({ id: 'zz', name: 'Plante ZZ', botanicalName: 'Zamioculcas zamiifolia' }),
      makePlant({ id: 'maranta', name: 'Maranta', botanicalName: 'Maranta leuconeura' }),
      makePlant({
        id: 'kalanchoe',
        name: 'Kalanchoé blanc',
        botanicalName: 'Kalanchoe blossfeldiana',
      }),
      makePlant({
        id: 'arch',
        name: 'Archivée',
        botanicalName: 'Zamioculcas zamiifolia',
        archived: true,
      }),
    ]

    // Coin peu lumineux (niveau 1) : ZZ idéal, Maranta précaution, Kalanchoé à éviter
    const low = evaluateLightPlacement(plants, 1)
    expect(low.ideal.map((e) => e.plant.id)).toEqual(['zz'])
    expect(low.caution.map((e) => e.plant.id)).toEqual(['maranta'])
    expect(low.avoid.map((e) => e.plant.id)).toEqual(['kalanchoe'])

    // Plein soleil (niveau 3) : Kalanchoé idéal, Maranta précaution, ZZ à éviter
    const bright = evaluateLightPlacement(plants, 3)
    expect(bright.ideal.map((e) => e.plant.id)).toEqual(['kalanchoe'])
    expect(bright.caution.map((e) => e.plant.id)).toEqual(['maranta'])
    expect(bright.avoid.map((e) => e.plant.id)).toEqual(['zz'])
  })

  it('bascule le niveau de lumière en 1 tap et permet d’ouvrir la fiche d’une plante', () => {
    const zz = makePlant({
      id: 'zz',
      name: 'Plante ZZ',
      botanicalName: 'Zamioculcas zamiifolia',
      location: 'Couloir',
    })
    const kalanchoe = makePlant({
      id: 'kalanchoe',
      name: 'Kalanchoé blanc',
      botanicalName: 'Kalanchoe blossfeldiana',
      location: 'Salon',
    })
    const onSelectPlant = vi.fn()

    render(
      <LightPlacementAssistant
        plants={[zz, kalanchoe]}
        onSelectPlant={onSelectPlant}
      />,
    )

    // Par défaut : Lumière douce indirecte (niveau 2)
    const indirectBtn = screen.getByRole('button', { name: 'Indirecte' })
    expect(indirectBtn.getAttribute('aria-pressed')).toBe('true')

    // Clic sur Plein soleil (niveau 3)
    const brightBtn = screen.getByRole('button', { name: 'Plein soleil' })
    fireEvent.click(brightBtn)
    expect(brightBtn.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('Idéal ici')).toBeTruthy()
    expect(screen.getByText('À éviter ici')).toBeTruthy()
    expect(screen.getByText('Couloir')).toBeTruthy()

    // Clic sur Plante ZZ ouvre sa fiche
    fireEvent.click(screen.getByRole('button', { name: /Plante ZZ/ }))
    expect(onSelectPlant).toHaveBeenCalledWith(zz)
  })

  it('détecte les plantes mal éclairées, affiche une recommandation et permet d’ignorer / rétablir', () => {
    window.localStorage.clear()
    const kalanchoe = makePlant({
      id: 'kal-1',
      name: 'Kalanchoé blanc',
      botanicalName: 'Kalanchoe blossfeldiana',
      location: 'Couloir',
      lightNeeds: 'Couloir sombre',
    })

    render(<LightPlacementAssistant plants={[kalanchoe]} />)

    // L'audit s'ouvre proactivement quand 1 plante a un éclairage inadapté
    const auditBtn = screen.getByRole('button', {
      name: /Vérifier l’éclairage \(1\)/i,
    })
    expect(auditBtn).toHaveAttribute('aria-expanded', 'true')

    expect(screen.getByText('Trop sombre')).toBeInTheDocument()
    expect(screen.getByText(/Manque de soleil/i)).toBeInTheDocument()

    // Cliquer sur Ignorer masque l'alerte
    fireEvent.click(screen.getByRole('button', { name: /Ignorer/i }))
    expect(
      screen.getByText(/Toutes vos plantes sont bien placées/i),
    ).toBeInTheDocument()

    // Possibilité de rétablir la plante ignorée
    fireEvent.click(screen.getByRole('button', { name: /Ignorées \(1\)/i }))
    fireEvent.click(screen.getByRole('button', { name: /Rétablir/i }))
    expect(screen.getByText('Trop sombre')).toBeInTheDocument()
  })
})
