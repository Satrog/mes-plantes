import { describe, expect, it } from 'vitest'
import {
  applyRepottingCompletion,
  completeRepottingTransaction,
  getDb,
  getSyncedUid,
  initializeAndLoadAll,
  recomputePlantDatesFromEvents,
  selectConsumedPotItems,
  setSyncedUid,
} from '../../src/db/storage'
import type {
  Plant,
  PlantEvent,
  PotItem,
  RepottingPlan,
} from '../../src/types/models'

function makePlant(overrides: Partial<Plant> = {}): Plant {
  return {
    id: 'p1',
    name: 'Anthurium',
    botanicalName: 'Anthurium crystallinum',
    photoId: null,
    location: 'Salon',
    lightNeeds: 'Vive indirecte',
    wateringCriteria: '2 cm secs',
    wateringMode: 'reservoir',
    checkIntervalDays: 7,
    potDiameterCm: 14,
    notes: '',
    nextCheckDate: '2026-05-20',
    lastWateredDate: '2026-05-10',
    lastReservoirFillDate: '2026-05-12',
    lastCheckedDate: '2026-05-12',
    archived: false,
    createdAt: '2026-05-01T10:00:00Z',
    updatedAt: '2026-05-12T10:00:00Z',
    ...overrides,
  }
}

describe('storage domain logic and IndexedDB persistence', () => {
  it('recomputes lastWateredDate, lastReservoirFillDate, and lastCheckedDate from unordered events', () => {
    const plant = makePlant()
    const events: PlantEvent[] = [
      {
        id: 'e1',
        plantId: 'p1',
        type: 'watered',
        date: '2026-05-02',
        createdAt: '2026-05-02T10:00:00Z',
      },
      {
        id: 'e2',
        plantId: 'p1',
        type: 'repotted',
        date: '2026-05-25',
        createdAt: '2026-05-25T10:00:00Z',
      },
      {
        id: 'e3',
        plantId: 'p1',
        type: 'soil_humid',
        date: '2026-05-18',
        createdAt: '2026-05-18T10:00:00Z',
      },
      {
        id: 'e4',
        plantId: 'p1',
        type: 'reservoir_filled',
        date: '2026-05-14',
        createdAt: '2026-05-14T10:00:00Z',
      },
    ]

    const recomputed = recomputePlantDatesFromEvents(plant, events)
    expect(recomputed.lastWateredDate).toBe('2026-05-02')
    expect(recomputed.lastReservoirFillDate).toBe('2026-05-14')
    expect(recomputed.lastCheckedDate).toBe('2026-05-18')

    const reset = recomputePlantDatesFromEvents(plant, [])
    expect(reset.lastWateredDate).toBeNull()
    expect(reset.lastReservoirFillDate).toBeNull()
    expect(reset.lastCheckedDate).toBeNull()
  })

  it('consumes ONLY available potItems explicitly in plan.linkedItemIds (never unlinked plantId matches)', () => {
    const plant = makePlant({ id: 'plant-1', potDiameterCm: 14 })
    const potItems: PotItem[] = [
      {
        id: 'pot-linked-single',
        category: 'grow_pot',
        diameterCm: 18,
        quantity: 1,
        status: 'available',
        plantId: 'plant-1',
        notes: 'Linked single',
        createdAt: '2026-05-01T10:00:00Z',
        updatedAt: '2026-05-01T10:00:00Z',
      },
      {
        id: 'pot-linked-multi',
        category: 'saucer',
        diameterCm: 18,
        quantity: 3,
        status: 'available',
        plantId: null,
        notes: 'Linked multi',
        createdAt: '2026-05-01T10:00:00Z',
        updatedAt: '2026-05-01T10:00:00Z',
      },
      {
        id: 'pot-unlinked-same-plant',
        category: 'cache_pot',
        diameterCm: 20,
        quantity: 1,
        status: 'available',
        plantId: 'plant-1',
        notes: 'Reserved for plant-1 but NOT checked for this repotting',
        createdAt: '2026-05-01T10:00:00Z',
        updatedAt: '2026-05-01T10:00:00Z',
      },
      {
        id: 'pot-linked-to-buy',
        category: 'grow_pot',
        diameterCm: 18,
        quantity: 1,
        status: 'to_buy',
        plantId: 'plant-1',
        notes: 'Not yet bought',
        createdAt: '2026-05-01T10:00:00Z',
        updatedAt: '2026-05-01T10:00:00Z',
      },
    ]

    const plan: RepottingPlan = {
      id: 'repot-1',
      plantId: 'plant-1',
      currentPotInfo: '14 cm',
      targetDiameterCm: 18,
      neededItemsNote: '',
      linkedItemIds: [
        'pot-linked-single',
        'pot-linked-multi',
        'pot-linked-to-buy',
      ],
      plannedDate: '2026-06-01',
      completedDate: null,
      status: 'ready',
      notes: 'Printemps',
      createdAt: '2026-05-01T10:00:00Z',
      updatedAt: '2026-05-01T10:00:00Z',
    }

    const selected = selectConsumedPotItems(plan, potItems)
    expect(selected.map((i) => i.id)).toEqual([
      'pot-linked-single',
      'pot-linked-multi',
    ])

    const result = applyRepottingCompletion({
      plan,
      plant,
      potItems,
      completedDate: '2026-06-02',
      targetDiameterCm: 18,
      nowIso: '2026-06-02T10:00:00Z',
      createPotId: () => 'pot-split-used',
      createEventId: () => 'ev-repot-1',
    })

    expect(result.repotting.status).toBe('done')
    expect(result.repotting.completedDate).toBe('2026-06-02')
    expect(result.plant.potDiameterCm).toBe(18)
    expect(result.repottingEvent).toMatchObject({
      id: 'ev-repot-1',
      type: 'repotted',
      repottingPlanId: 'repot-1',
      newPotDiameterCm: 18,
    })

    // Unlinked item with same plantId remains untouched!
    const unlinkedAfter = result.nextPotItems.find(
      (i) => i.id === 'pot-unlinked-same-plant',
    )
    expect(unlinkedAfter?.status).toBe('available')
    expect(unlinkedAfter?.usedByRepottingId).toBeUndefined()

    // Single linked item transitioned to 'used'
    const singleAfter = result.nextPotItems.find(
      (i) => i.id === 'pot-linked-single',
    )
    expect(singleAfter).toMatchObject({
      status: 'used',
      usedByRepottingId: 'repot-1',
    })

    // Multi linked item decremented to 2 and split a 'used' copy of qty 1
    const multiRemaining = result.nextPotItems.find(
      (i) => i.id === 'pot-linked-multi',
    )
    const multiUsedCopy = result.nextPotItems.find(
      (i) => i.id === 'pot-split-used',
    )
    expect(multiRemaining?.quantity).toBe(2)
    expect(multiRemaining?.status).toBe('available')
    expect(multiUsedCopy).toMatchObject({
      quantity: 1,
      status: 'used',
      usedByRepottingId: 'repot-1',
    })
  })

  it('persists starter plants, syncedUid, and atomic repotting transactions in IndexedDB', async () => {
    const initial = await initializeAndLoadAll()
    expect(initial.plants.length).toBe(5)
    expect(await getSyncedUid()).toBeNull()

    await setSyncedUid('user-123')
    expect(await getSyncedUid()).toBe('user-123')
    await setSyncedUid(null)
    expect(await getSyncedUid()).toBeNull()

    const plant = initial.plants[0]
    const pot: PotItem = {
      id: 'pot-db-1',
      category: 'grow_pot',
      diameterCm: 16,
      quantity: 1,
      status: 'available',
      plantId: plant.id,
      notes: '',
      createdAt: '2026-05-01T10:00:00Z',
      updatedAt: '2026-05-01T10:00:00Z',
    }
    const db = await getDb()
    await db.put('potItems', pot)

    const plan: RepottingPlan = {
      id: 'repot-db-1',
      plantId: plant.id,
      currentPotInfo: '12 cm',
      targetDiameterCm: 16,
      neededItemsNote: '',
      linkedItemIds: ['pot-db-1'],
      plannedDate: '2026-06-01',
      completedDate: null,
      status: 'ready',
      notes: '',
      createdAt: '2026-05-01T10:00:00Z',
      updatedAt: '2026-05-01T10:00:00Z',
    }

    const completion = applyRepottingCompletion({
      plan,
      plant,
      potItems: [pot],
      completedDate: '2026-06-01',
      targetDiameterCm: 16,
    })

    await completeRepottingTransaction({
      repotting: completion.repotting,
      plant: completion.plant,
      repottingEvent: completion.repottingEvent,
      updatedPotItems: completion.updatedPotItems,
    })

    const savedPot = await db.get('potItems', 'pot-db-1')
    const savedRepotting = await db.get('repottings', 'repot-db-1')
    const savedPlant = await db.get('plants', plant.id)
    expect(savedPot?.status).toBe('used')
    expect(savedRepotting?.status).toBe('done')
    expect(savedPlant?.potDiameterCm).toBe(16)
  })
})
