import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PlantDetailModal } from '../../src/components/PlantDetailModal'
import { PlantFormModal } from '../../src/components/PlantFormModal'
import { PlantsView } from '../../src/components/PlantsView'
import {
  PESTS_AND_DISEASES,
  getSpeciesCareHighlights,
} from '../../src/data/pestsAndDiseases'
import {
  parseChunkedMetaJson,
  toCloudPlantPayload,
} from '../../src/firebase/cloudSync'
import type { Plant } from '../../src/types/models'
import { writeRoomSpots } from '../../src/utils/roomsStorage'

function makePlant(overrides: Partial<Plant> = {}): Plant {
  return {
    id: 'p-1',
    name: 'Pilea',
    botanicalName: 'Pilea peperomioides',
    photoId: null,
    illustrationKey: 'pilea',
    location: 'Salon',
    lightNeeds: 'Lumière douce',
    wateringCriteria: 'Laisser sécher 2 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 14,
    notes: '',
    nextCheckDate: '2026-06-10',
    lastWateredDate: '2026-06-03',
    lastReservoirFillDate: null,
    lastCheckedDate: '2026-06-03',
    archived: false,
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: '2026-06-03T10:00:00Z',
    ...overrides,
  }
}

describe('V3.7 — Synchro auxiliaire, ajout express, maladies & Herbier par pièce', () => {
  afterEach(() => {
    cleanup()
    window.localStorage.clear()
  })

  it('omet illustrationKey dans toCloudPlantPayload pour éviter les erreurs de droits Firestore à la fusion', () => {
    const payload = toCloudPlantPayload(makePlant({ illustrationKey: 'pilea' }))
    expect('illustrationKey' in payload).toBe(false)
    expect(payload.name).toBe('Pilea')
  })

  it('reconstruit correctement un JSON découpé en chunks Firestore meta', () => {
    const payload = JSON.stringify([{ id: 'r1', name: 'Salon', lightSource: 'window_sunny' }])
    const map = new Map<string, unknown>([
      ['rooms_count', 2],
      ['rooms_0', payload.slice(0, 20)],
      ['rooms_1', payload.slice(20)],
    ])
    expect(parseChunkedMetaJson(map, 'rooms')).toBe(payload)
    expect(parseChunkedMetaJson(new Map(), 'rooms')).toBeUndefined()
  })

  it('pré-remplit automatiquement la fiche lors du choix d’une espèce dans PlantFormModal', () => {
    render(
      <PlantFormModal
        open
        plant={null}
        existingPhotoUrl={null}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Pilea/i }))

    expect((screen.getByLabelText('Nom courant *') as HTMLInputElement).value).toBe(
      'Pilea',
    )
    expect(
      (screen.getByLabelText('Nom botanique') as HTMLInputElement).value,
    ).toContain('Pilea')
    expect(
      (screen.getByLabelText('Rappel vérif. (jours)') as HTMLInputElement).value,
    ).toBe('7')
    expect(screen.getByText(/Fiche pré-remplie pour/i)).toBeTruthy()
  })

  it('affiche les actions épurées avec tooltips et l’encart Substrat/Engrais/Vigilances dans PlantDetailModal', () => {
    const pilea = makePlant()

    expect(getSpeciesCareHighlights('pilea').substrateMix).toContain('perlite')

    render(
      <PlantDetailModal
        plant={pilea}
        photoUrl={null}
        events={[]}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onToggleArchive={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onEditEvent={vi.fn()}
        onAddManualEvent={vi.fn()}
      />,
    )

    expect(screen.queryByText(/Actions sur cette plante/i)).toBeNull()
    expect(screen.queryByRole('button', { name: /Humide \+2 j/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /Réserve remplie/i })).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Arrosée' }).getAttribute('title'),
    ).toMatch(/arrosage/i)

    fireEvent.click(screen.getByRole('tab', { name: /Fiche d’entretien/i }))
    expect(screen.getByText(/Substrat conseillé/i)).toBeTruthy()
    expect(screen.getByText(/Points de vigilance/i)).toBeTruthy()
  })

  it('affiche et filtre les 8 fiches maladies & nuisibles dans École de Botanique', async () => {
    expect(PESTS_AND_DISEASES).toHaveLength(8)
    const { BotanySchoolTab } = await import('../../src/components/BotanySchoolTab')

    render(<BotanySchoolTab />)

    expect(
      screen.getByRole('heading', { name: /École de Botanique — Boutures/i }),
    ).toBeTruthy()
    expect(screen.getByText(/5 points qu’on oublie souvent/i)).toBeTruthy()

    // Bascule sur Maladies & nuisibles
    fireEvent.click(screen.getByRole('tab', { name: /Maladies & nuisibles/i }))
    expect(
      screen.getByRole('heading', {
        name: /École de Botanique — Maladies & nuisibles/i,
      }),
    ).toBeTruthy()
    expect(screen.getByText(/Cochenilles farineuses/i)).toBeTruthy()
    expect(screen.getByText(/Moucherons de terreau/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /^Maladies$/i }))
    expect(screen.getByText(/Oïdium/i)).toBeTruthy()
    expect(screen.queryByText(/Cochenilles farineuses/i)).toBeNull()
  })

  it('regroupe les plantes par pièce avec badge lumière dans PlantsView (mode Par pièce)', () => {
    writeRoomSpots([
      {
        id: 'spot-1',
        name: 'Salon',
        lightSource: 'grow_lamp',
        distanceNote: 'Lampe LED 10 h/j',
      },
    ])

    render(
      <PlantsView
        plants={[
          makePlant({ id: 'p-1', name: 'Pilea', location: 'Salon' }),
          makePlant({ id: 'p-2', name: 'Plante ZZ', location: 'Chambre' }),
        ]}
        today="2026-06-05"
        photoUrls={{}}
        onSelectPlant={vi.fn()}
        onAddPlant={vi.fn()}
        onNotify={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Affichage par pièce/i }))
    expect(screen.getByRole('heading', { name: 'Salon' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Chambre' })).toBeTruthy()
    expect(screen.getByText(/Lampe LED · Lampe LED 10 h\/j/i)).toBeTruthy()
  })

  it('permet de saisir et afficher le surnom et le nom botanique tout en protégeant la synchro Firestore', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(
      <PlantFormModal
        open
        plant={null}
        existingPhotoUrl={null}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    )

    fireEvent.change(screen.getByLabelText(/Nom courant/i), {
      target: { value: 'Monstera' },
    })
    fireEvent.change(screen.getByLabelText(/Surnom/i), {
      target: { value: 'Grosse Bertha' },
    })
    fireEvent.change(screen.getByLabelText(/Nom botanique/i), {
      target: { value: 'Monstera deliciosa' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Monstera',
        nickname: 'Grosse Bertha',
        botanicalName: 'Monstera deliciosa',
      }),
    )

    const plantWithNickname = makePlant({
      name: 'Monstera',
      nickname: 'Grosse Bertha',
      botanicalName: 'Monstera deliciosa',
    })
    const payload = toCloudPlantPayload(plantWithNickname)
    expect('nickname' in payload).toBe(false)
    expect(payload.botanicalName).toBe('Monstera deliciosa')

    cleanup()
    render(
      <PlantDetailModal
        plant={plantWithNickname}
        photoUrl={null}
        events={[]}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onToggleArchive={vi.fn()}
        onWatered={vi.fn()}
        onSoilHumid={vi.fn()}
        onEditEvent={vi.fn()}
        onAddManualEvent={vi.fn()}
      />,
    )
    expect(screen.getByText('« Grosse Bertha »')).toBeTruthy()
    expect(screen.getByText('Grosse Bertha')).toBeTruthy()
    expect(screen.getAllByText('Monstera deliciosa').length).toBeGreaterThanOrEqual(2)
  })
})
