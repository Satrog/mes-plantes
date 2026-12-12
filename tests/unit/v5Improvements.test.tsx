import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CareRhythmChecklist } from '../../src/components/CareRhythmChecklist'
import { HerbierOriginsTab } from '../../src/components/HerbierOriginsTab'
import { PlantDetailModal } from '../../src/components/PlantDetailModal'
import { PlantsView } from '../../src/components/PlantsView'
import { TodayView } from '../../src/components/TodayView'
import {
  applyRemoteWeeklySyncPayload,
  getWeeklyRoutineItems,
  readWeeklySyncPayload,
} from '../../src/data/careRoutines'
import type { Plant, RepottingPlan } from '../../src/types/models'
import { writeCuttings } from '../../src/utils/cuttingsStorage'

function makePlant(overrides: Partial<Plant> = {}): Plant {
  return {
    id: 'p1',
    name: 'Monstera',
    botanicalName: 'Monstera deliciosa',
    location: 'Salon',
    lightNeeds: 'Lumière indirecte',
    wateringCriteria: 'Laisser sécher sur 3 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    nextCheckDate: '2026-12-20',
    lastWateredDate: '2026-12-10',
    lastReservoirFillDate: null,
    potDiameterCm: 20,
    notes: '',
    photoId: null,
    archived: false,
    createdAt: '2026-09-01T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
    ...overrides,
  }
}

describe('V5.0 UX, sync & cross-tab improvements', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('shows discreet cuttings & repotting attention pills on TodayView and triggers navigation', () => {
    writeCuttings([
      {
        id: 'cut-1',
        speciesKey: 'pothos',
        motherPlantId: null,
        motherPlantName: 'Pothos',
        label: 'Bouture Pothos',
        method: 'water',
        stage: 'cut',
        startedAt: '2026-12-01',
        lastWaterChangeAt: '2026-12-01',
        location: 'Salon',
        notes: '',
        promotedToHerbier: false,
      },
    ])

    const repotting: RepottingPlan = {
      id: 'rep-1',
      plantId: 'p1',
      plantName: 'Monstera',
      status: 'ready',
      targetDiameterCm: 24,
      notes: '',
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    }

    const onOpenCuttings = vi.fn()
    const onOpenPots = vi.fn()

    render(
      <TodayView
        plants={[makePlant()]}
        events={[]}
        today="2026-12-12"
        photoUrls={{}}
        repottings={[repotting]}
        onSelectPlant={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onOpenCuttings={onOpenCuttings}
        onOpenPots={onOpenPots}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /1 eau de bouture à changer/i }))
    expect(onOpenCuttings).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: /1 rempotage prêt/i }))
    expect(onOpenPots).toHaveBeenCalledTimes(1)
  })

  it('renders a clickable Add Plant button when TodayView has no active plants', () => {
    const onAddPlant = vi.fn()
    render(
      <TodayView
        plants={[]}
        events={[]}
        today="2026-12-12"
        photoUrls={{}}
        onSelectPlant={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onAddPlant={onAddPlant}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Ajouter une plante/i }))
    expect(onAddPlant).toHaveBeenCalledTimes(1)
  })

  it('exposes archived plants in a collapsed drawer in PlantsView so they can be restored', () => {
    const onSelectPlant = vi.fn()
    const archivedPlant = makePlant({
      id: 'p-arch',
      name: 'Calathea archivée',
      archived: true,
    })

    render(
      <PlantsView
        plants={[makePlant(), archivedPlant]}
        today="2026-12-12"
        photoUrls={{}}
        onSelectPlant={onSelectPlant}
        onAddPlant={vi.fn()}
        onNotify={vi.fn()}
      />,
    )

    expect(screen.getByText(/Archivées \(1\)/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Calathea archivée/i }))
    expect(onSelectPlant).toHaveBeenCalledWith(archivedPlant)
  })

  it('shows tenure badge and wires Bouturer & SOS shortcuts in PlantDetailModal', () => {
    const plant = makePlant()
    const onStartCutting = vi.fn()
    const onDiagnosePlant = vi.fn()

    render(
      <PlantDetailModal
        plant={plant}
        photoUrl={null}
        events={[
          {
            id: 'e1',
            plantId: 'p1',
            type: 'watered',
            date: '2026-12-10',
            note: '',
            createdAt: '2026-12-10T10:00:00.000Z',
          },
        ]}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onToggleArchive={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onEditEvent={vi.fn()}
        onAddManualEvent={vi.fn()}
        onStartCutting={onStartCutting}
        onDiagnosePlant={onDiagnosePlant}
      />,
    )

    expect(screen.getByText(/Avec vous depuis/i)).toBeInTheDocument()
    expect(screen.getByText(/1 arrosage/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Bouturer/i }))
    expect(onStartCutting).toHaveBeenCalledWith(plant)

    fireEvent.click(screen.getByRole('button', { name: /SOS/i }))
    expect(onDiagnosePlant).toHaveBeenCalledWith(plant)
  })

  it('makes emblematic species clickable in HerbierOriginsTab', () => {
    const onExploreSpecies = vi.fn()
    render(
      <HerbierOriginsTab
        plants={[makePlant()]}
        onSelectPlant={vi.fn()}
        onExploreSpecies={onExploreSpecies}
      />,
    )

    const speciesBtn = screen.getByTitle(/Voir Monstera deliciosa dans Découvrir/i)
    fireEvent.click(speciesBtn)
    expect(onExploreSpecies).toHaveBeenCalledWith('Monstera deliciosa')
  })

  it('syncs weekly checklist payload and shows Complet badge when all tasks are checked', () => {
    const plants = [makePlant()]
    const tasks = getWeeklyRoutineItems(plants)
    const initial = readWeeklySyncPayload()

    applyRemoteWeeklySyncPayload({
      weekKey: initial.weekKey,
      ids: tasks.map((t) => t.id),
    })

    const updated = readWeeklySyncPayload()
    expect(updated.ids).toEqual(tasks.map((t) => t.id))

    render(<CareRhythmChecklist plants={plants} variant="compact" />)
    expect(screen.getByText(/Complet/i)).toBeInTheDocument()
  })
})
