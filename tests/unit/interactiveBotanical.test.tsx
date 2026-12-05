import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CareAccordions } from '../../src/components/CareAccordions'
import { CareRhythmChecklist } from '../../src/components/CareRhythmChecklist'
import { InteractiveSosDiagnostic } from '../../src/components/InteractiveSosDiagnostic'
import { PlantDetailModal } from '../../src/components/PlantDetailModal'
import { PlantQuickGauges } from '../../src/components/PlantQuickGauges'
import {
  getIsoWeekKey,
  getWeeklyStorageKey,
} from '../../src/data/careRoutines'
import {
  getSosOutcome,
  getSpeciesSosNote,
  SOS_SYMPTOMS,
} from '../../src/data/sosDiagnostics'
import { ARTWORK_KEYS, type Plant } from '../../src/types/models'
import { getTodayParis } from '../../src/utils/dates'

function makePlant(overrides: Partial<Plant> = {}): Plant {
  const today = getTodayParis()
  return {
    id: overrides.id ?? 'p-1',
    name: overrides.name ?? 'Maranta Lemon Lime',
    botanicalName: overrides.botanicalName ?? 'Maranta leuconeura',
    photoId: null,
    illustrationKey: overrides.illustrationKey ?? 'maranta',
    location: overrides.location ?? 'Salon',
    lightNeeds: 'Lumière douce indirecte',
    wateringCriteria: 'Surface sèche (1 cm)',
    wateringMode: overrides.wateringMode ?? 'classic',
    checkIntervalDays: 5,
    potDiameterCm: 14,
    notes: '',
    nextCheckDate: today,
    lastWateredDate: null,
    lastReservoirFillDate: null,
    lastCheckedDate: null,
    archived: false,
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-01T10:00:00Z',
    ...overrides,
  }
}

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  document.body.style.overflow = ''
  vi.restoreAllMocks()
})

describe('PlantQuickGauges', () => {
  it('renders full 2x2 gauges and 3-rhythm strip for species including safe and spines badges', () => {
    const maranta = makePlant({ name: 'Maranta', illustrationKey: 'maranta' })
    const { rerender } = render(
      <PlantQuickGauges plant={maranta} variant="full" />,
    )

    expect(screen.getByText('En 10 secondes')).toBeInTheDocument()
    expect(screen.getByText('Surface sèche (1 cm)')).toBeInTheDocument()
    expect(screen.getByText('Pet-friendly')).toBeInTheDocument()
    expect(screen.getByText('Quotidien')).toBeInTheDocument()
    expect(screen.getByText('Hebdo')).toBeInTheDocument()
    expect(screen.getByText('Saisonnier')).toBeInTheDocument()

    const cactus = makePlant({
      id: 'p-cactus',
      name: 'Cactus cierge',
      botanicalName: 'Cereus',
      illustrationKey: 'cactus',
    })
    rerender(<PlantQuickGauges plant={cactus} variant="full" />)

    expect(screen.getByText('Sobriété')).toBeInTheDocument()
    expect(screen.getByText('Plein jour')).toBeInTheDocument()
    expect(screen.getByText('Épines')).toBeInTheDocument()
  })

  it('renders compact water + light micro variant for Herbier tiles', () => {
    const zz = makePlant({
      id: 'p-zz',
      name: 'Plante ZZ',
      illustrationKey: 'zz',
    })
    render(<PlantQuickGauges plant={zz} variant="micro" />)

    expect(
      screen.getByLabelText(/Eau : Sobriété, Lumière : Douce/i),
    ).toBeInTheDocument()
    expect(screen.queryByText('En 10 secondes')).toBeNull()
  })
})

describe('InteractiveSosDiagnostic & sosDiagnostics catalog', () => {
  it('covers 7 concise symptoms and provides species notes for all 18 ArtworkKeys', () => {
    expect(SOS_SYMPTOMS).toHaveLength(7)

    for (const symptom of SOS_SYMPTOMS) {
      const outcomes = symptom.soilBranch
        ? [symptom.soilBranch.dry, symptom.soilBranch.wet]
        : [getSosOutcome(symptom, null)!]

      for (const outcome of outcomes) {
        expect(outcome).toBeTruthy()
        const words = outcome.probableCause.trim().split(/\s+/)
        expect(words.length).toBeLessThanOrEqual(12)
        expect(outcome.actions.length).toBeGreaterThanOrEqual(1)
        expect(outcome.actions.length).toBeLessThanOrEqual(3)
      }

      for (const key of ARTWORK_KEYS) {
        expect(getSpeciesSosNote(symptom.id, key).trim().length).toBeGreaterThan(
          10,
        )
      }
    }
  })

  it('supports 1-tap unambiguous diagnosis with species-specific callout', () => {
    const maranta = makePlant({
      id: 'p-maranta',
      name: 'Maranta',
      illustrationKey: 'maranta',
    })

    render(<InteractiveSosDiagnostic lockedPlant={maranta} />)

    fireEvent.click(screen.getByRole('button', { name: /Pointes brunes/i }))
    expect(
      screen.getByText(/Air trop sec, eau calcaire/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/Spécial Maranta/i)).toBeInTheDocument()
    expect(screen.getByText(/eau filtrée ou de pluie/i)).toBeInTheDocument()
  })

  it('supports 2-tap dry/wet branching and triggers onSoilHumid shortcut on excess water', () => {
    const zz = makePlant({
      id: 'p-zz',
      name: 'Plante ZZ',
      botanicalName: 'Zamioculcas zamiifolia',
      illustrationKey: 'zz',
    })
    const onSoilHumid = vi.fn()

    render(
      <InteractiveSosDiagnostic lockedPlant={zz} onSoilHumid={onSoilHumid} />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Feuilles jaunes/i }))
    // Result is not shown yet before choosing soil moisture
    expect(screen.queryByText(/Cause probable/i)).toBeNull()

    fireEvent.click(
      screen.getByRole('button', { name: /Terreau encore humide/i }),
    )
    expect(
      screen.getByText(/Excès d’eau ou racines asphyxiées/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/rhizomes/i)).toBeInTheDocument()

    const humidBtn = screen.getByRole('button', {
      name: /Enregistrer terreau humide/i,
    })
    fireEvent.click(humidBtn)
    expect(onSoilHumid).toHaveBeenCalledWith(zz)
  })

  it('allows selecting a plant from the collection in general Guide SOS mode', () => {
    const cactus = makePlant({
      id: 'p-c',
      name: 'Mon Cactus',
      illustrationKey: 'cactus',
    })

    render(<InteractiveSosDiagnostic plants={[cactus]} />)

    fireEvent.click(screen.getByRole('button', { name: 'Mon Cactus' }))
    fireEvent.click(screen.getByRole('button', { name: /Parasites \/ toiles/i }))
    expect(screen.getByText(/Spécial Mon Cactus/i)).toBeInTheDocument()
    expect(screen.getByText(/cochenilles farineuses/i)).toBeInTheDocument()
  })
})

describe('CareRhythmChecklist', () => {
  it('filters tropical humidity task dynamically and persists weekly checks by ISO week', () => {
    const today = '2026-06-15'
    const zzOnly = [makePlant({ id: 'p-zz', name: 'ZZ', illustrationKey: 'zz' })]
    const withTropical = [
      ...zzOnly,
      makePlant({ id: 'p-m', name: 'Maranta', illustrationKey: 'maranta' }),
    ]

    const { rerender, unmount } = render(
      <CareRhythmChecklist plants={zzOnly} variant="full" today={today} />,
    )

    expect(screen.getAllByRole('checkbox')).toHaveLength(4)
    expect(screen.queryByText(/humidité et l’eau des tropicales/i)).toBeNull()

    rerender(
      <CareRhythmChecklist plants={withTropical} variant="full" today={today} />,
    )
    expect(screen.getAllByRole('checkbox')).toHaveLength(5)
    expect(
      screen.getByText(/Choyer l’humidité et l’eau des tropicales/i),
    ).toBeInTheDocument()

    // Check first weekly task -> persisted under mes-plantes-weekly-YYYY-Www
    const firstBox = screen.getAllByRole('checkbox')[0]!
    fireEvent.click(firstBox)
    expect(firstBox).toBeChecked()
    expect(screen.getByRole('tab', { name: /Hebdo \(1\/5\)/i })).toBeInTheDocument()

    const expectedKey = getWeeklyStorageKey(today)
    expect(expectedKey).toBe(`mes-plantes-weekly-${getIsoWeekKey(today)}`)
    expect(window.localStorage.getItem(expectedKey)).toContain('weekly-rotate')

    // Remount -> persisted state is restored
    unmount()
    render(
      <CareRhythmChecklist plants={withTropical} variant="full" today={today} />,
    )
    expect(screen.getAllByRole('checkbox')[0]).toBeChecked()
    expect(screen.getByRole('tab', { name: /Hebdo \(1\/5\)/i })).toBeInTheDocument()
  })

  it('detects growth vs winter rest season and supports compact 1-line mode', () => {
    const plants = [makePlant({ id: 'p-zz', name: 'ZZ', illustrationKey: 'zz' })]

    const { rerender } = render(
      <CareRhythmChecklist
        plants={plants}
        variant="compact"
        today="2026-05-10"
      />,
    )

    const toggleBtn = screen.getByRole('button', {
      name: /Tour hebdo · 0\/4 · Croissance/i,
    })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggleBtn)
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('tab', { name: 'Saisonnier' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Saisonnier' }))
    expect(screen.getByText('Croissance (mars–oct.)')).toBeInTheDocument()

    rerender(
      <CareRhythmChecklist
        plants={plants}
        variant="compact"
        today="2026-01-18"
      />,
    )
    expect(
      screen.getByRole('button', {
        name: /Tour hebdo · 0\/4 · Repos hivernal/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Repos (nov.–fév.)')).toBeInTheDocument()
  })
})

describe('CareAccordions & PlantDetailModal BOT-2 integrations', () => {
  it('shows interactive SOS & Rhythm checklist first and keeps detailed accordions collapsed by default', () => {
    const maranta = makePlant({ id: 'p-m', name: 'Maranta', illustrationKey: 'maranta' })
    render(<CareAccordions plants={[maranta]} />)

    expect(screen.getByText('Quel signe vois-tu ?')).toBeInTheDocument()
    expect(screen.getByText('Rythmes d’entretien')).toBeInTheDocument()
    expect(screen.queryByText('Ta plante au quotidien')).toBeNull()

    fireEvent.click(
      screen.getByRole('button', { name: /Pour aller plus loin/i }),
    )
    expect(screen.getByText('Ta plante au quotidien')).toBeInTheDocument()
  })

  it('shows PlantQuickGauges, collapsible details, and contextual SOS tab inside PlantDetailModal', () => {
    const plant = makePlant({
      id: 'p-anth',
      name: 'Anthurium cristal',
      botanicalName: 'Anthurium crystallinum',
      illustrationKey: 'anthurium',
    })

    render(
      <PlantDetailModal
        plant={plant}
        photoUrl={null}
        events={[]}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onToggleArchive={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onEditEvent={vi.fn()}
        onAddManualEvent={vi.fn()}
        onOpenCareGuide={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('tab', { name: /Fiche d’entretien/i }))
    expect(screen.getByText('En 10 secondes')).toBeInTheDocument()
    expect(screen.queryByText('IDENTITÉ BOTANIQUE')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Voir les détails/i }))
    expect(screen.getByText('IDENTITÉ BOTANIQUE')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'SOS' }))
    expect(
      screen.getByText(/Diagnostic rapide pour Anthurium cristal/i),
    ).toBeInTheDocument()
  })
})
