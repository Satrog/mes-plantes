import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BotanicalLeafArtwork } from '../../src/components/BotanicalArtwork'
import { PlantAvatar } from '../../src/components/PlantAvatar'
import { PlantFormModal } from '../../src/components/PlantFormModal'
import { SPECIES_PRESETS } from '../../src/data/careGuides'
import { ARTWORK_KEYS, type Plant } from '../../src/types/models'

afterEach(() => {
  cleanup()
})

function makeSamplePlant(overrides: Partial<Plant> = {}): Plant {
  return {
    id: 'plant-1',
    name: 'Monstera du salon',
    botanicalName: 'Monstera deliciosa',
    photoId: null,
    illustrationKey: null,
    location: 'Salon',
    lightNeeds: 'Lumière vive indirecte',
    wateringCriteria: 'Sec sur 3 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 18,
    notes: '',
    nextCheckDate: '2026-06-10',
    lastWateredDate: '2026-06-03',
    lastReservoirFillDate: null,
    lastCheckedDate: '2026-06-03',
    archived: false,
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-03T10:00:00Z',
    ...overrides,
  }
}

describe('BotanicalLeafArtwork', () => {
  it('renders an accessible hidden svg with viewBox 0 0 80 80 for every ARTWORK_KEY', () => {
    for (const key of ARTWORK_KEYS) {
      const { container, unmount } = render(
        <BotanicalLeafArtwork kind={key} size={64} />,
      )
      const svg = container.querySelector('svg')
      expect(svg).not.toBeNull()
      expect(svg?.getAttribute('viewBox')).toBe('0 0 80 80')
      expect(svg?.getAttribute('aria-hidden')).toBe('true')
      expect(svg?.querySelectorAll('path, circle, ellipse, rect').length).toBeGreaterThan(0)
      unmount()
    }
  })

  it('generates zero duplicate <defs> IDs when multiple illustrations are rendered on the same page', () => {
    const { container } = render(
      <div>
        {ARTWORK_KEYS.map((key) => (
          <BotanicalLeafArtwork key={`a-${key}`} kind={key} size={48} />
        ))}
        {ARTWORK_KEYS.map((key) => (
          <BotanicalLeafArtwork key={`b-${key}`} kind={key} size={48} />
        ))}
      </div>,
    )

    const defsElementsWithId = Array.from(
      container.querySelectorAll('defs [id]'),
    )
    const ids = defsElementsWithId.map((el) => el.getAttribute('id'))
    expect(ids.length).toBeGreaterThan(0)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('PlantAvatar', () => {
  it('renders <img> when photoUrl is provided and falls back to BotanicalLeafArtwork <svg> on error', () => {
    const { container } = render(
      <PlantAvatar
        photoUrl="blob:http://localhost/broken-photo"
        name="Monstera"
        artwork="monstera"
        size={60}
      />,
    )

    const img = screen.getByRole('img', { name: 'Monstera' })
    expect(img).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeNull()

    fireEvent.error(img)

    expect(screen.queryByRole('img')).toBeNull()
    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    const wrapper = container.querySelector('.plant-avatar')
    expect(wrapper?.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('PlantFormModal illustration picker & legacy photo compatibility', () => {
  it('renders all SPECIES_PRESETS buttons and no file input', () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()

    const { container } = render(
      <PlantFormModal
        open
        plant={null}
        existingPhotoUrl={null}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    )

    expect(container.querySelector('input[type="file"]')).toBeNull()
    for (const preset of SPECIES_PRESETS) {
      expect(
        screen.getByRole('button', { name: preset.label }),
      ).toBeInTheDocument()
    }
    expect(
      screen.getByRole('button', { name: /Automatique \(selon le nom\)/i }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('auto-detects Monstera when illustrationKey is null, lets user pin a preset, and resets to null with Automatique', async () => {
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
    fireEvent.change(nameInput, { target: { value: 'Monstera' } })

    expect(screen.getByText(/Détection automatique : Monstera/i)).toBeInTheDocument()

    // Click a specific preset -> pins illustrationKey
    const ficusBtn = screen.getByRole('button', { name: 'Ficus' })
    fireEvent.click(ficusBtn)
    expect(ficusBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/Sélectionnée : Ficus/i)).toBeInTheDocument()

    // Submit with pinned preset
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      name: 'Monstera',
      illustrationKey: 'ficus',
      photoChange: { kind: 'keep' },
    })

    // Re-open editing the pinned plant and click Automatique -> resets back to null
    onSubmit.mockClear()
    cleanup()
    render(
      <PlantFormModal
        open
        plant={makeSamplePlant({
          name: 'Monstera',
          botanicalName: '',
          illustrationKey: 'ficus',
        })}
        existingPhotoUrl={null}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    )
    const ficusBtnReopened = screen.getByRole('button', { name: 'Ficus' })
    expect(ficusBtnReopened).toHaveAttribute('aria-pressed', 'true')

    const autoBtn = screen.getByRole('button', {
      name: /Automatique \(selon le nom\)/i,
    })
    fireEvent.click(autoBtn)
    expect(autoBtn).toHaveAttribute('aria-pressed', 'true')
    expect(ficusBtnReopened).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      name: 'Monstera',
      illustrationKey: null,
    })
  })

  it('shows "Retirer l’ancienne photo" for plants with legacy photo and submits photoChange remove', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()
    const legacyPlant = makeSamplePlant({
      photoId: 'photo-legacy-1',
      illustrationKey: 'monstera',
    })

    render(
      <PlantFormModal
        open
        plant={legacyPlant}
        existingPhotoUrl="blob:http://localhost/legacy-photo"
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    )

    const removeBtn = screen.getByRole('button', {
      name: /Retirer l’ancienne photo/i,
    })
    expect(removeBtn).toBeInTheDocument()

    fireEvent.click(removeBtn)
    expect(
      screen.queryByRole('button', { name: /Retirer l’ancienne photo/i }),
    ).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      illustrationKey: 'monstera',
      photoChange: { kind: 'remove' },
    })
  })
})
