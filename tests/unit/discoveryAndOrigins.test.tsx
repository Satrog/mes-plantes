import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HerbierOriginsTab } from '../../src/components/HerbierOriginsTab'
import { PlantDiscoveryTab } from '../../src/components/PlantDiscoveryTab'
import { PLANT_ORIGINS } from '../../src/data/plantOrigins'
import { ARTWORK_KEYS, type Plant } from '../../src/types/models'
import { getRecommendedSpecies } from '../../src/utils/plantDiscovery'

function makePlant(overrides: Partial<Plant>): Plant {
  const now = '2026-01-01T10:00:00Z'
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

describe('V3.2 — Onglets Découvrir & Origines', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('fournit une fiche origine/biotope/bouturage complète pour toutes les 30 espèces', () => {
    const keys = Object.keys(PLANT_ORIGINS)
    expect(keys.length).toBe(ARTWORK_KEYS.length)
    expect(keys.length).toBe(30)
    for (const profile of Object.values(PLANT_ORIGINS)) {
      expect(profile.regionTag.length).toBeGreaterThan(3)
      expect(profile.originStory.length).toBeGreaterThan(20)
      expect(profile.propagationTip.length).toBeGreaterThan(5)
    }
  })

  it('recommande des plantes non possédées, filtre par critère et déclenche l’ajout 1-tap', () => {
    const owned = [
      makePlant({ id: 'zz', name: 'Plante ZZ', botanicalName: 'Zamioculcas zamiifolia' }),
      makePlant({ id: 'maranta', name: 'Maranta', botanicalName: 'Maranta leuconeura' }),
    ]

    const allSuggestions = getRecommendedSpecies(owned, 'all')
    expect(allSuggestions.some((s) => s.key === 'zz')).toBe(false)
    expect(allSuggestions.some((s) => s.key === 'maranta')).toBe(false)
    expect(allSuggestions.length).toBeGreaterThan(5)

    const onQuickAddSuggestion = vi.fn()
    render(
      <PlantDiscoveryTab
        plants={owned}
        onQuickAddSuggestion={onQuickAddSuggestion}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Peu de lumière' }))
    const addButtons = screen.getAllByRole('button', {
      name: /Ajouter .+ à mon herbier/i,
    })
    expect(addButtons.length).toBeGreaterThan(0)
    fireEvent.click(addButtons[0])
    expect(onQuickAddSuggestion).toHaveBeenCalledTimes(1)
  })

  it('affiche l’atlas des régions avec dossier pédagogique et accès rapide aux plantes de la région', () => {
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
    const onSelectPlant = vi.fn()

    render(
      <HerbierOriginsTab
        plants={[zz, maranta]}
        photoUrls={{}}
        onSelectPlant={onSelectPlant}
      />,
    )

    expect(screen.queryByText('Carnet de voyage de votre herbier')).toBeNull()
    expect(screen.getByText('Atlas botanique du monde')).toBeTruthy()

    // Sélectionne la région Afrique & Madagascar -> affiche le dossier pédagogique + Plante ZZ
    fireEvent.click(
      screen.getByRole('button', { name: /Explorer Afrique & Madagascar/i }),
    )
    expect(screen.getByText(/3 règles pratiques en appartement/i)).toBeTruthy()
    expect(screen.getByText(/Le saviez-vous/i)).toBeTruthy()
    expect(
      screen.getByRole('button', { name: /Ouvrir la fiche de Plante ZZ/i }),
    ).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: /Ouvrir la fiche de Maranta/i }),
    ).toBeNull()

    fireEvent.click(
      screen.getByRole('button', { name: /Ouvrir la fiche de Plante ZZ/i }),
    )
    expect(onSelectPlant).toHaveBeenCalledWith(zz)
  })

  it('propose un large catalogue de plantes d’intérieur filtrable par style et recherche', () => {
    const all = getRecommendedSpecies([], 'all', true)
    expect(all.length).toBeGreaterThanOrEqual(55)

    render(<PlantDiscoveryTab plants={[]} onQuickAddSuggestion={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Retombantes' }))
    expect(screen.getByText('Chaîne de cœurs')).toBeTruthy()
    expect(screen.queryByText('Oiseau de paradis (Strelitzia)')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Toutes' }))
    fireEvent.change(
      screen.getByLabelText(/Rechercher une plante d’intérieur/i),
      { target: { value: 'Sansevieria' } },
    )
    expect(screen.getByText(/Sansevieria \(Langue de belle-mère\)/i)).toBeTruthy()
  })
})
