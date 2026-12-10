import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HerbierOriginsTab } from '../../src/components/HerbierOriginsTab'
import { PlantDiscoveryTab } from '../../src/components/PlantDiscoveryTab'
import { VacationModeModal } from '../../src/components/VacationModeModal'
import type { Plant } from '../../src/types/models'
import { buildVacationPlan, formatSitterBrief } from '../../src/utils/vacationPlan'

function makePlant(overrides: Partial<Plant>): Plant {
  const now = '2026-06-01T10:00:00Z'
  return {
    id: overrides.id ?? 'p-1',
    name: overrides.name ?? 'Plante test',
    botanicalName: overrides.botanicalName ?? '',
    photoId: null,
    location: overrides.location ?? 'Salon',
    lightNeeds: 'Lumière douce',
    wateringCriteria: 'Sec sur 2 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 14,
    notes: '',
    nextCheckDate: '2026-06-01',
    lastWateredDate: null,
    lastReservoirFillDate: null,
    lastCheckedDate: null,
    archived: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

describe('V3.4 — Mode Vacances, Atlas SVG Origines & Wishlist Découvrir', () => {
  afterEach(() => {
    cleanup()
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('classe les plantes pour une absence et génère une fiche Garde de plantes lisible', () => {
    const calathea = makePlant({
      id: 'calathea',
      name: 'Calathea',
      botanicalName: 'Calathea orbifolia',
      location: 'Salle de bain',
      checkIntervalDays: 4,
      nextCheckDate: '2026-06-01',
    })
    const zz = makePlant({
      id: 'zz',
      name: 'Plante ZZ',
      botanicalName: 'Zamioculcas zamiifolia',
      location: 'Entrée',
      checkIntervalDays: 14,
      nextCheckDate: '2026-06-15',
    })

    const plan = buildVacationPlan(
      [calathea, zz],
      '2026-06-01',
      '2026-06-11',
      '2026-06-01',
    )

    expect(plan.durationDays).toBe(10)
    expect(plan.waterBeforeLeaving.map((i) => i.plant.id)).toContain('calathea')
    expect(plan.needsSitter.map((i) => i.plant.id)).toContain('calathea')
    expect(plan.autonomous.map((i) => i.plant.id)).toContain('zz')

    const brief = formatSitterBrief(plan)
    expect(brief).toContain('GARDE DE PLANTES')
    expect(brief).toContain('Calathea (Salle de bain)')
    expect(brief).toContain('Plante ZZ (Entrée)')
  })

  it('ouvre VacationModeModal, change la durée et copie la fiche Garde', () => {
    const zz = makePlant({
      id: 'zz',
      name: 'Plante ZZ',
      botanicalName: 'Zamioculcas zamiifolia',
      checkIntervalDays: 14,
      nextCheckDate: '2026-06-15',
    })
    const onNotify = vi.fn()

    render(
      <VacationModeModal
        open
        plants={[zz]}
        photoUrls={{}}
        today="2026-06-01"
        onClose={vi.fn()}
        onNotify={onNotify}
      />,
    )

    expect(screen.getByRole('dialog', { name: 'Mode Vacances & Garde' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '14 jours' }))
    expect(screen.getByRole('button', { name: '14 jours' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('explore les régions du monde via l’atlas SVG interactif', () => {
    const zz = makePlant({
      id: 'zz',
      name: 'Plante ZZ',
      botanicalName: 'Zamioculcas zamiifolia',
    })
    const maranta = makePlant({
      id: 'maranta',
      name: 'Maranta',
      botanicalName: 'Maranta leuconeura',
    })

    render(
      <HerbierOriginsTab
        plants={[zz, maranta]}
        photoUrls={{}}
        onSelectPlant={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('img', {
        name: /Atlas botanique interactif des 6 grandes régions du monde/i,
      }),
    ).toBeTruthy()

    fireEvent.click(
      screen.getByRole('button', {
        name: /Explorer Afrique & Madagascar/i,
      }),
    )
    expect(
      screen.getByRole('button', { name: /Ouvrir la fiche de Plante ZZ/i }),
    ).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: /Ouvrir la fiche de Maranta/i }),
    ).toBeNull()
  })

  it('ajoute et filtre des plantes dans la Wishlist Mes envies de Découvrir', () => {
    const zz = makePlant({
      id: 'zz',
      name: 'Plante ZZ',
      botanicalName: 'Zamioculcas zamiifolia',
    })

    render(<PlantDiscoveryTab plants={[zz]} onQuickAddSuggestion={vi.fn()} />)

    const wishButtons = screen.getAllByRole('button', {
      name: /Ajouter .+ à mes envies/i,
    })
    expect(wishButtons.length).toBeGreaterThan(0)

    fireEvent.click(wishButtons[0])
    const wishlistTab = screen.getByRole('button', { name: /Mes envies \(1\)/i })
    expect(wishlistTab).toBeTruthy()

    fireEvent.click(wishlistTab)
    expect(
      screen.getAllByRole('button', { name: /Retirer .+ de mes envies/i }),
    ).toHaveLength(1)
  })
})
