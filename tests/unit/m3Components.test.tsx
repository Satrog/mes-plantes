import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import type { User } from 'firebase/auth'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  EventEditModal,
  FirstCheckDateModal,
  PostponeCheckModal,
} from '../../src/components/ActionModals'
import { BottomSheet } from '../../src/components/BottomSheet'
import { PlantDetailModal } from '../../src/components/PlantDetailModal'
import { PlantFormModal } from '../../src/components/PlantFormModal'
import { PlantsView } from '../../src/components/PlantsView'
import {
  CompleteRepottingModal,
  PotItemModal,
  RepottingFormModal,
} from '../../src/components/PotModals'
import { SettingsModal } from '../../src/components/SettingsModal'
import { TodayView } from '../../src/components/TodayView'
import type { Plant, PlantEvent, PotItem, RepottingPlan } from '../../src/types/models'
import { addDays, getTodayParis } from '../../src/utils/dates'

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})

function makePlant(overrides: Partial<Plant> = {}): Plant {
  const today = getTodayParis()
  return {
    id: 'plant-1',
    name: 'Monstera du salon',
    botanicalName: 'Monstera deliciosa',
    photoId: null,
    illustrationKey: 'monstera',
    location: 'Salon',
    lightNeeds: 'Lumière vive indirecte',
    wateringCriteria: 'Sec sur 3 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 18,
    notes: '',
    nextCheckDate: today,
    lastWateredDate: addDays(today, -7),
    lastReservoirFillDate: null,
    lastCheckedDate: addDays(today, -7),
    archived: false,
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-03T10:00:00Z',
    ...overrides,
  }
}

function makePotItem(overrides: Partial<PotItem> = {}): PotItem {
  return {
    id: 'pot-1',
    category: 'grow_pot',
    diameterCm: 16,
    quantity: 1,
    status: 'available',
    plantId: null,
    notes: '',
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-01T10:00:00Z',
    ...overrides,
  }
}

function makeRepotting(overrides: Partial<RepottingPlan> = {}): RepottingPlan {
  return {
    id: 'repot-1',
    plantId: 'plant-1',
    currentPotInfo: 'Ø 16 cm',
    targetDiameterCm: 18,
    neededItemsNote: 'Terreau aéré',
    linkedItemIds: [],
    plannedDate: null,
    status: 'to_prepare',
    completedDate: null,
    notes: '',
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-01T10:00:00Z',
    ...overrides,
  }
}

function makeEvent(overrides: Partial<PlantEvent> = {}): PlantEvent {
  return {
    id: 'ev-1',
    plantId: 'plant-1',
    type: 'watered',
    date: getTodayParis(),
    note: 'Arrosage normal',
    createdAt: '2026-06-01T10:00:00Z',
    ...overrides,
  }
}

describe('PlantDetailModal', () => {
  it('resets detailTab and showManualAdd when switching plants while keeping BottomSheet mounted', () => {
    const plantA = makePlant({ id: 'plant-a', name: 'Monstera Alpha' })
    const plantB = makePlant({ id: 'plant-b', name: 'Calathea Beta' })

    const commonProps = {
      photoUrl: null,
      events: [],
      onClose: vi.fn(),
      onEdit: vi.fn(),
      onToggleArchive: vi.fn(),
      onWatered: vi.fn(),
      onSoilHumid: vi.fn(),
      onReservoirFilled: vi.fn(),
      onEditEvent: vi.fn(),
      onAddManualEvent: vi.fn(),
      onOpenCareGuide: vi.fn(),
    }

    const { rerender } = render(
      <PlantDetailModal {...commonProps} plant={plantA} />,
    )

    // Switch to Fiche d'entretien tab on plantA
    const guideTab = screen.getByRole('tab', { name: /Fiche d’entretien/i })
    fireEvent.click(guideTab)
    expect(guideTab).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.getByRole('button', { name: /Ouvrir SOS/i }),
    ).toBeInTheDocument()

    // Switch directly to plantB -> tab must reset back to Suivi & historique
    rerender(<PlantDetailModal {...commonProps} plant={plantB} />)
    expect(
      screen.getByRole('tab', { name: /Suivi & historique/i }),
    ).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.getByRole('tab', { name: /Fiche d’entretien/i }),
    ).toHaveAttribute('aria-selected', 'false')

    // History is collapsed by default; expand it, open manual add form on plantB, then switch back to plantA -> form closes
    const historyToggle = screen.getByRole('button', { name: /Historique \(0\)/i })
    expect(historyToggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(historyToggle)
    fireEvent.click(screen.getByRole('button', { name: /Ajouter une date/i }))
    expect(
      screen.getByRole('button', { name: /Ajouter à l’historique/i }),
    ).toBeInTheDocument()

    rerender(<PlantDetailModal {...commonProps} plant={plantA} />)
    expect(
      screen.queryByRole('button', { name: /Ajouter à l’historique/i }),
    ).toBeNull()
  })

  it('falls back to BotanicalLeafArtwork SVG on hero <img> error and invokes onOpenCareGuide', () => {
    const onOpenCareGuide = vi.fn()
    const plant = makePlant({ photoId: 'legacy-1' })

    const { container } = render(
      <PlantDetailModal
        plant={plant}
        photoUrl="blob:http://localhost/broken-hero"
        events={[]}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onToggleArchive={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onEditEvent={vi.fn()}
        onAddManualEvent={vi.fn()}
        onOpenCareGuide={onOpenCareGuide}
      />,
    )

    const img = screen.getByRole('img', { name: plant.name })
    fireEvent.error(img)
    expect(screen.queryByRole('img', { name: plant.name })).toBeNull()
    expect(container.querySelector('.plant-detail-stage svg')).not.toBeNull()

    fireEvent.click(screen.getByRole('tab', { name: /Fiche d’entretien/i }))
    fireEvent.click(
      screen.getByRole('button', { name: /Ouvrir SOS/i }),
    )
    expect(onOpenCareGuide).toHaveBeenCalledTimes(1)
  })
})

describe('TodayView', () => {
  it('renders full cards for due plants and compact scannable buttons for upcoming plants', () => {
    const today = getTodayParis()
    const duePlant = makePlant({
      id: 'due-1',
      name: 'Plante à arroser',
      nextCheckDate: today,
      wateringCriteria: 'Terreau sec sur 3 cm',
    })
    const upcomingPlant = makePlant({
      id: 'up-1',
      name: 'Plante tranquille',
      location: 'Chambre',
      nextCheckDate: addDays(today, 4),
      wateringCriteria: 'Critère caché en compact',
    })
    const onSelectPlant = vi.fn()

    render(
      <TodayView
        plants={[duePlant, upcomingPlant]}
        photoUrls={{}}
        showStarterBanner={false}
        onDismissStarterBanner={vi.fn()}
        onSelectPlant={onSelectPlant}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
      />,
    )

    // Due section keeps full card with criteria and watering buttons
    expect(screen.getByText('Terreau sec sur 3 cm')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Arrosée/i })).toHaveLength(1)

    // Upcoming section uses compact .upcoming-row button without criteria box
    expect(screen.queryByText('Critère caché en compact')).toBeNull()
    const upcomingBtn = screen.getByRole('button', {
      name: /Plante tranquille/i,
    })
    expect(upcomingBtn).toHaveClass('upcoming-row')
    expect(within(upcomingBtn).getByText('Chambre')).toBeInTheDocument()
    expect(within(upcomingBtn).getByText('Dans 4 j')).toBeInTheDocument()

    fireEvent.click(upcomingBtn)
    expect(onSelectPlant).toHaveBeenCalledWith(upcomingPlant)
  })
})

describe('PlantsView', () => {
  it('uses aria-pressed on filter/density controls, falls back to SVG on tile image error, and renders native buttons in recap', () => {
    const plant = makePlant({
      id: 'p1',
      name: 'Ficus lyrata',
      photoId: 'photo-1',
      location: 'Salon',
    })
    const onSelectPlant = vi.fn()

    const { container } = render(
      <PlantsView
        plants={[plant]}
        photoUrls={{ 'photo-1': 'blob:http://localhost/broken-tile' }}
        onSelectPlant={onSelectPlant}
        onAddPlant={vi.fn()}
        onNotify={vi.fn()}
      />,
    )

    // Heading hierarchy: h2 exists
    expect(container.querySelector('h2')).not.toBeNull()

    // aria-pressed on filter pills & density toggle
    const allFilter = screen.getByRole('button', { name: /Toutes \(1\)/i })
    expect(allFilter).toHaveAttribute('aria-pressed', 'true')
    const filterGroup = screen.getByRole('group', { name: /Filtrer les plantes/i })
    const roomFilter = within(filterGroup).getByRole('button', { name: /Salon/i })
    expect(roomFilter).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByRole('button', { name: 'Débutant' })).toBeNull()

    const herbiBtn = screen.getByRole('button', {
      name: /Affichage grille botanique/i,
    })
    expect(herbiBtn).toHaveAttribute('aria-pressed', 'true')

    // Tile image error falls back to SVG
    const tileImg = screen.getByRole('img', { name: 'Ficus lyrata' })
    fireEvent.error(tileImg)
    expect(screen.queryByRole('img', { name: 'Ficus lyrata' })).toBeNull()
    expect(container.querySelector('.botanical-tile-stage svg')).not.toBeNull()

    // Direct 1-tap memo copy replaces old Récap tableau sub-tab
    expect(
      screen.getByRole('button', { name: /Copier le mémo/i }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: /Récap tableau/i })).toBeNull()
  })
})

describe('BottomSheet accessibility & stacking', () => {
  it('moves initial focus, traps Tab/Shift+Tab, locks body scroll, dismisses only topmost on Escape, and restores focus on close', () => {
    function TestHarness() {
      const [openA, setOpenA] = useState(false)
      const [openB, setOpenB] = useState(false)
      return (
        <div>
          <button type="button" onClick={() => setOpenA(true)}>
            Ouvrir A
          </button>
          <BottomSheet
            open={openA}
            title="Feuille A"
            onClose={() => setOpenA(false)}
          >
            <button type="button" onClick={() => setOpenB(true)}>
              Ouvrir B
            </button>
            <input type="text" aria-label="Champ A" />
          </BottomSheet>
          <BottomSheet
            open={openB}
            title="Feuille B"
            onClose={() => setOpenB(false)}
          >
            <input type="text" aria-label="Champ B" />
          </BottomSheet>
        </div>
      )
    }

    render(<TestHarness />)

    const openerA = screen.getByRole('button', { name: 'Ouvrir A' })
    openerA.focus()
    expect(document.activeElement).toBe(openerA)

    // Open sheet A -> scroll locked & focus moved inside sheet A
    fireEvent.click(openerA)
    expect(document.body.style.overflow).toBe('hidden')
    const dialogs = screen.getAllByRole('dialog')
    expect(dialogs).toHaveLength(1)
    expect(dialogs[0].contains(document.activeElement)).toBe(true)

    // Tab trap inside sheet A: Shift+Tab from first wraps to last; Tab from last wraps to first
    const closeBtnA = within(dialogs[0]).getByRole('button', { name: 'Fermer' })
    const inputA = within(dialogs[0]).getByLabelText('Champ A')
    closeBtnA.focus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(inputA)
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(document.activeElement).toBe(closeBtnA)

    // Open stacked sheet B
    const openerB = within(dialogs[0]).getByRole('button', { name: 'Ouvrir B' })
    openerB.focus()
    fireEvent.click(openerB)
    expect(screen.getAllByRole('dialog')).toHaveLength(2)
    expect(document.body.style.overflow).toBe('hidden')

    // Escape closes ONLY topmost sheet B; scroll remains locked; focus restores to openerB
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(screen.queryByText('Feuille B')).toBeNull()
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.activeElement).toBe(openerB)

    // Escape closes sheet A; scroll unlocked; focus restores to openerA
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.body.style.overflow).toBe('')
    expect(document.activeElement).toBe(openerA)
  })
})

describe('Modals validation bounds & 2-step delete confirmation', () => {
  it('enforces PlantFormModal bounds (365 allowed, 366/7.5/name>120/diameter>200 rejected)', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()

    render(
      <PlantFormModal
        open
        plant={null}
        existingPhotoUrl={null}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    )

    const nameInput = screen.getByPlaceholderText(/Philodendron ‘Brasil’/i)
    const intervalInput = screen.getByLabelText(/Rappel vérif\. \(jours\)/i)
    const diameterInput = screen.getByLabelText(/Diamètre pot \(cm\)/i)
    const saveBtn = screen.getByRole('button', { name: 'Enregistrer' })

    // name > 120 rejected
    fireEvent.change(nameInput, { target: { value: 'A'.repeat(121) } })
    fireEvent.click(saveBtn)
    expect(screen.getByText(/120 caractères/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    // 366 days rejected
    fireEvent.change(nameInput, { target: { value: 'Monstera' } })
    fireEvent.change(intervalInput, { target: { value: '366' } })
    fireEvent.click(saveBtn)
    expect(screen.getByText(/1 et 365 jours/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    // fractional interval 7.5 rejected
    fireEvent.change(intervalInput, { target: { value: '7.5' } })
    fireEvent.click(saveBtn)
    expect(screen.getByText(/1 et 365 jours/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    // diameter > 200 rejected
    fireEvent.change(intervalInput, { target: { value: '365' } })
    fireEvent.change(diameterInput, { target: { value: '201' } })
    fireEvent.click(saveBtn)
    expect(screen.getByText(/1 et 200 cm/i)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    // valid 365 days & 200 cm accepted
    fireEvent.change(diameterInput, { target: { value: '200' } })
    fireEvent.click(saveBtn)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      name: 'Monstera',
      checkIntervalDays: 365,
      potDiameterCm: 200,
    })
  })

  it('requires 2-step delete confirmation and validates bounds in PotItemModal, RepottingFormModal, and CompleteRepottingModal', () => {
    const onDeletePot = vi.fn()
    const onSavePot = vi.fn()

    render(
      <PotItemModal
        open
        item={makePotItem()}
        plants={[makePlant()]}
        onClose={vi.fn()}
        onSave={onSavePot}
        onDelete={onDeletePot}
      />,
    )

    // Bounds: quantity > 999 and diameter > 200 rejected
    fireEvent.change(screen.getByLabelText('Quantité'), {
      target: { value: '1000' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(screen.getByText(/1 et 999/i)).toBeInTheDocument()
    expect(onSavePot).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Quantité'), {
      target: { value: '2' },
    })
    fireEvent.change(screen.getByLabelText('Diamètre (cm)'), {
      target: { value: '250' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(screen.getByText(/1 et 200 cm/i)).toBeInTheDocument()
    expect(onSavePot).not.toHaveBeenCalled()

    // 2-step delete confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }))
    expect(onDeletePot).not.toHaveBeenCalled()
    expect(
      screen.getByRole('button', { name: 'Confirmer la suppression' }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(
      screen.queryByRole('button', { name: 'Confirmer la suppression' }),
    ).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmer la suppression' }),
    )
    expect(onDeletePot).toHaveBeenCalledWith('pot-1')

    // RepottingFormModal 2-step delete
    cleanup()
    const onDeleteRepot = vi.fn()
    render(
      <RepottingFormModal
        open
        plan={makeRepotting()}
        plants={[makePlant()]}
        potItems={[]}
        onClose={vi.fn()}
        onSave={vi.fn()}
        onDelete={onDeleteRepot}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }))
    expect(onDeleteRepot).not.toHaveBeenCalled()
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmer la suppression' }),
    )
    expect(onDeleteRepot).toHaveBeenCalledWith('repot-1')

    // CompleteRepottingModal rejects diameter > 200 with inline error
    cleanup()
    const onConfirmComplete = vi.fn()
    render(
      <CompleteRepottingModal
        plan={makeRepotting()}
        plant={makePlant()}
        reservedItemsToConsume={[]}
        onClose={vi.fn()}
        onConfirm={onConfirmComplete}
      />,
    )
    fireEvent.change(screen.getByLabelText('Nouveau diamètre (cm)'), {
      target: { value: '250' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Confirmer « Fait »/i }))
    expect(screen.getByText(/1 et 200 cm/i)).toBeInTheDocument()
    expect(onConfirmComplete).not.toHaveBeenCalled()
  })

  it('enforces 1..365 bounds in ActionModals and 2-step delete in EventEditModal', () => {
    const today = getTodayParis()
    const plant = makePlant({ checkIntervalDays: null })
    const onConfirmFirst = vi.fn()

    render(
      <FirstCheckDateModal
        plant={plant}
        actionType="watered"
        onClose={vi.fn()}
        onConfirm={onConfirmFirst}
      />,
    )

    fireEvent.change(screen.getByLabelText(/Ou choisir une date précise/i), {
      target: { value: addDays(today, 400) },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Valider le rappel' }))
    expect(screen.getByText(/1 et 365 jours/i)).toBeInTheDocument()
    expect(onConfirmFirst).not.toHaveBeenCalled()

    cleanup()
    const onConfirmPostpone = vi.fn()
    render(
      <PostponeCheckModal
        plant={plant}
        onClose={vi.fn()}
        onConfirm={onConfirmPostpone}
      />,
    )
    fireEvent.change(screen.getByLabelText(/Ou choisir une autre date/i), {
      target: { value: addDays(today, 370) },
    })
    fireEvent.click(screen.getByRole('button', { name: /Reporter au/i }))
    expect(screen.getByText(/1 et 365 jours/i)).toBeInTheDocument()
    expect(onConfirmPostpone).not.toHaveBeenCalled()

    cleanup()
    const onSaveEvent = vi.fn()
    const onDeleteEvent = vi.fn()
    render(
      <EventEditModal
        event={makeEvent()}
        plantName="Monstera"
        onClose={vi.fn()}
        onSave={onSaveEvent}
        onDelete={onDeleteEvent}
      />,
    )

    // Empty date rejected
    fireEvent.change(screen.getByLabelText(/Date \(Europe\/Paris\)/i), {
      target: { value: '' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(screen.getByText(/date valide/i)).toBeInTheDocument()
    expect(onSaveEvent).not.toHaveBeenCalled()

    // 2-step delete confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }))
    expect(onDeleteEvent).not.toHaveBeenCalled()
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirmer la suppression' }),
    )
    expect(onDeleteEvent).toHaveBeenCalledWith('ev-1')
  })
})

describe('SettingsModal', () => {
  it('displays À propos commit info, resolves cloud conflicts, and triggers JSON import via native button', () => {
    const onResolve = vi.fn().mockResolvedValue(undefined)
    const mockUser = {
      uid: 'user-1',
      email: 'jardinier@example.com',
      displayName: 'Jardinier',
    } as unknown as User

    const { container } = render(
      <SettingsModal
        open
        isOffline={false}
        cloudUser={mockUser}
        syncState="syncing"
        syncError={null}
        cloudInitStatus="conflict"
        conflictSummary={{
          localCount: 2,
          cloudCount: 3,
          localPlantNames: ['Monstera', 'Pilea'],
          cloudPlantNames: ['Ficus', 'Aloe'],
        }}
        resolvingConflict={false}
        counts={{
          plants: 2,
          events: 1,
          photos: 0,
          potItems: 1,
          repottings: 0,
        }}
        onClose={vi.fn()}
        onSyncNow={vi.fn().mockResolvedValue(undefined)}
        onResolveCloudConflict={onResolve}
        onExport={vi.fn().mockResolvedValue(undefined)}
        onConfirmImport={vi.fn().mockResolvedValue(undefined)}
      />,
    )

    // À propos section present
    expect(screen.getByText('À propos')).toBeInTheDocument()
    expect(screen.getByText(/Mes plantes — Herbier personnel/i)).toBeInTheDocument()

    // Conflict status & 3 resolution buttons
    expect(screen.getByText('Conflit à résoudre')).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('button', { name: /Fusionner \(recommandé\)/i }),
    )
    expect(onResolve).toHaveBeenCalledWith('merge')

    fireEvent.click(screen.getByRole('button', { name: /Garder le Cloud/i }))
    expect(onResolve).toHaveBeenCalledWith('use_cloud')

    fireEvent.click(
      screen.getByRole('button', { name: /Garder mes données locales/i }),
    )
    expect(onResolve).toHaveBeenCalledWith('use_local')

    // Native button triggers hidden file input
    const importBtn = screen.getByRole('button', {
      name: /Importer une sauvegarde \(\.json\)/i,
    })
    expect(importBtn.tagName).toBe('BUTTON')
    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement
    expect(fileInput).not.toBeNull()
    const clickSpy = vi.spyOn(fileInput, 'click')
    fireEvent.click(importBtn)
    expect(clickSpy).toHaveBeenCalledTimes(1)
  })
})
