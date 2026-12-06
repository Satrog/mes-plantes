import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CuttingsTab } from '../../src/components/CuttingsTab'
import { HerbierOriginsTab } from '../../src/components/HerbierOriginsTab'
import { PlantDiscoveryTab } from '../../src/components/PlantDiscoveryTab'
import { getPropagationGuide } from '../../src/data/propagationGuides'
import type { Plant } from '../../src/types/models'
import { buildNextCopyName, readCuttings } from '../../src/utils/cuttingsStorage'

function makePlant(overrides: Partial<Plant>): Plant {
  const now = '2026-06-01T10:00:00Z'
  return {
    id: overrides.id ?? 'p-1',
    name: overrides.name ?? 'Pilea',
    botanicalName: overrides.botanicalName ?? 'Pilea peperomioides',
    photoId: null,
    location: overrides.location ?? 'Salon',
    lightNeeds: 'Lumière douce',
    wateringCriteria: 'Sec sur 2 cm',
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

describe('V3.6 — Multi-exemplaires même espèce & Onglet Boutures', () => {
  afterEach(() => {
    cleanup()
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('génère des noms numérotés propres pour plusieurs exemplaires de la même espèce', () => {
    expect(buildNextCopyName('Pilea', ['Monstera'])).toBe('Pilea')
    expect(buildNextCopyName('Pilea', ['Pilea'])).toBe('Pilea #2')
    expect(buildNextCopyName('Pilea #2', ['Pilea', 'Pilea #2'])).toBe('Pilea #3')
  })

  it('regroupe plusieurs Pilea dans une seule fiche Origines avec badge ×2 et accès à chaque exemplaire', () => {
    const p1 = makePlant({ id: 'p-1', name: 'Pilea', location: 'Salon' })
    const p2 = makePlant({ id: 'p-2', name: 'Pilea #2', location: 'Bureau' })
    const onSelectPlant = vi.fn()

    render(
      <HerbierOriginsTab
        plants={[p1, p2]}
        photoUrls={{}}
        onSelectPlant={onSelectPlant}
      />,
    )

    expect(screen.getByText('×2 exemplaires')).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: /Ouvrir la fiche de Pilea #2/i }),
    )
    expect(onSelectPlant).toHaveBeenCalledWith(p2)
  })

  it('permet d’afficher les espèces déjà possédées dans Découvrir pour ajouter un 2e exemplaire', () => {
    const p1 = makePlant({ id: 'p-1', name: 'Pilea', illustrationKey: 'pilea' })
    render(<PlantDiscoveryTab plants={[p1]} onQuickAddSuggestion={vi.fn()} />)

    // Masqué par défaut
    expect(screen.queryByText('Déjà ×1')).toBeNull()

    // Activé via le toggle "Inclure mes espèces"
    fireEvent.click(
      screen.getByRole('button', { name: /Inclure mes espèces/i }),
    )
    expect(screen.getByText('Déjà ×1')).toBeTruthy()
  })

  it('crée une bouture, affiche le guide par espèce et promeut la bouture dans l’herbier', async () => {
    const pilea = makePlant({ id: 'p-1', name: 'Pilea', illustrationKey: 'pilea' })
    const onPromote = vi.fn()

    expect(getPropagationGuide('pilea').bestMethod).toBe('division')

    render(
      <CuttingsTab
        plants={[pilea]}
        today="2026-06-01"
        onPromoteCuttingToPlant={onPromote}
        onNotify={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('heading', { name: /Conditions idéales/i }),
    ).toBeTruthy()
    expect(screen.getByText(/5 points qu’on oublie souvent/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Nouvelle bouture/i }))
    fireEvent.click(screen.getByRole('button', { name: /Lancer le suivi/i }))

    expect(readCuttings()).toHaveLength(1)

    fireEvent.click(
      screen.getByRole('button', { name: /Passer dans mon herbier/i }),
    )
    expect(onPromote).toHaveBeenCalledTimes(1)
    expect(onPromote.mock.calls[0][0].name).toBe('Pilea #2')
  })
})
