import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PlantDetailModal } from '../../src/components/PlantDetailModal'
import type { Plant } from '../../src/types/models'
import {
  getParisSeason,
  getSeasonalWateringAdvice,
  readAmbientTempPreset,
  writeAmbientTempPreset,
} from '../../src/utils/seasonalWatering'

function makePlant(overrides: Partial<Plant> = {}): Plant {
  return {
    id: 'p-1',
    name: 'Calathea Orbifolia',
    botanicalName: 'Goeppertia orbifolia',
    photoId: null,
    illustrationKey: 'calathea',
    location: 'Salon',
    lightNeeds: 'Lumière douce',
    wateringCriteria: 'Terreau frais',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 16,
    notes: '',
    nextCheckDate: '2026-12-15',
    lastWateredDate: '2026-12-08',
    lastReservoirFillDate: null,
    lastCheckedDate: '2026-12-08',
    archived: false,
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: '2026-12-08T10:00:00Z',
    ...overrides,
  }
}

describe('V3.9 — Arrosage saisonnier & température ambiante (Paris)', () => {
  afterEach(() => {
    cleanup()
    window.localStorage.clear()
  })

  it('adapte les intervalles d’arrosage selon la saison à Paris et la température ambiante', () => {
    expect(getParisSeason('2026-12-08').key).toBe('winter')
    expect(getParisSeason('2026-04-15').key).toBe('spring')
    expect(getParisSeason('2026-07-20').key).toBe('summer')
    expect(getParisSeason('2026-10-05').key).toBe('autumn')

    const zz = makePlant({
      name: 'Plante ZZ',
      botanicalName: 'Zamioculcas zamiifolia',
      illustrationKey: 'zz',
      checkIntervalDays: 14,
    })

    const zzWinter = getSeasonalWateringAdvice(zz, '2026-12-08', 'standard')
    const zzSummerHeatwave = getSeasonalWateringAdvice(
      zz,
      '2026-07-20',
      'heatwave',
    )

    expect(zzWinter.recommendedDays).toBeGreaterThan(zz.checkIntervalDays!)
    expect(zzSummerHeatwave.recommendedDays).toBeLessThan(zz.checkIntervalDays!)
    expect(zzSummerHeatwave.parisTip).toMatch(/Canicule à Paris/i)

    const calathea = makePlant()
    const calatheaDry = getSeasonalWateringAdvice(
      calathea,
      '2026-12-08',
      'heated_dry',
    )
    expect(calatheaDry.parisTip).toMatch(/Radiateurs/i)
    expect(calatheaDry.waterQualityTip).toMatch(/calcaire/i)
  })

  it('permet de changer la température ambiante et d’appliquer le rythme conseillé en 1 tap dans PlantDetailModal', () => {
    writeAmbientTempPreset('standard')
    const onAdjustInterval = vi.fn()
    const zz = makePlant({
      name: 'Plante ZZ',
      botanicalName: 'Zamioculcas zamiifolia',
      illustrationKey: 'zz',
      checkIntervalDays: 10,
    })

    render(
      <PlantDetailModal
        plant={zz}
        photoUrl={null}
        events={[]}
        onClose={vi.fn()}
        onEdit={vi.fn()}
        onToggleArchive={vi.fn()}
        onWatered={vi.fn()}
        onQuickHumid={vi.fn()}
        onSoilHumid={vi.fn()}
        onReservoirFilled={vi.fn()}
        onEditEvent={vi.fn()}
        onAddManualEvent={vi.fn()}
        onAdjustInterval={onAdjustInterval}
      />,
    )

    fireEvent.click(screen.getByRole('tab', { name: /Fiche d’entretien/i }))
    fireEvent.click(screen.getByRole('button', { name: /Voir les détails/i }))
    fireEvent.click(screen.getByRole('button', { name: '< 18 °C' }))
    expect(readAmbientTempPreset()).toBe('cool')

    const applyBtn = screen.getByRole('button', { name: /Appliquer \(\d+ j\)/i })
    fireEvent.click(applyBtn)
    expect(onAdjustInterval).toHaveBeenCalledTimes(1)
  })
})
