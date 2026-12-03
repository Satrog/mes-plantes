import { describe, expect, it } from 'vitest'
import { createStarterPlants } from '../../src/data/starterPlants'
import {
  DEFAULT_MAX_BATCH_BYTES,
  chunkBatchedOps,
  compareIsoTimestamp,
  determineCloudInitAction,
  hasCustomLocalData,
  mergeSnapshots,
  withPreservedCreatedAt,
  type CloudSnapshot,
} from '../../src/firebase/cloudSyncHelpers'
import type { Plant } from '../../src/types/models'

function emptySnapshot(overrides: Partial<CloudSnapshot> = {}): CloudSnapshot {
  return {
    plants: [],
    events: [],
    potItems: [],
    repottings: [],
    photos: [],
    starterBannerDismissed: false,
    ...overrides,
  }
}

function makeCustomPlant(overrides: Partial<Plant> = {}): Plant {
  return {
    id: 'custom-1',
    name: 'Monstera',
    botanicalName: 'Monstera deliciosa',
    photoId: null,
    location: 'Salon',
    lightNeeds: 'Indirecte',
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

describe('cloudSync conflict detection, merge, and byte-size batching', () => {
  it('detects untouched starter guides as non-custom local data', () => {
    const starters = createStarterPlants()
    expect(hasCustomLocalData(emptySnapshot({ plants: starters }))).toBe(false)

    const modifiedStarters = starters.map((p, idx) =>
      idx === 0 ? { ...p, notes: 'Note personnalisée' } : p,
    )
    expect(hasCustomLocalData(emptySnapshot({ plants: modifiedStarters }))).toBe(
      true,
    )
  })

  it('chooses created_from_local, using_cloud, or conflict accurately', () => {
    const starters = createStarterPlants()
    const cloudPlant = makeCustomPlant({ id: 'cloud-1', name: 'Ficus' })
    const cloudNonEmpty = emptySnapshot({ plants: [cloudPlant] })

    // Same lastSyncedUid -> normal reload, always using_cloud
    expect(
      determineCloudInitAction({
        uid: 'u1',
        lastSyncedUid: 'u1',
        localData: emptySnapshot({ plants: [makeCustomPlant()] }),
        cloudSnapshot: cloudNonEmpty,
      }),
    ).toEqual({ status: 'using_cloud' })

    // Empty cloud -> created_from_local
    expect(
      determineCloudInitAction({
        uid: 'u1',
        lastSyncedUid: null,
        localData: emptySnapshot({ plants: starters }),
        cloudSnapshot: emptySnapshot(),
      }),
    ).toEqual({ status: 'created_from_local' })

    // Non-empty cloud + untouched local starters -> using_cloud
    expect(
      determineCloudInitAction({
        uid: 'u1',
        lastSyncedUid: null,
        localData: emptySnapshot({ plants: starters }),
        cloudSnapshot: cloudNonEmpty,
      }),
    ).toEqual({ status: 'using_cloud' })

    // Non-empty cloud + custom local data -> conflict with summary
    const localCustom = emptySnapshot({
      plants: [makeCustomPlant({ id: 'local-1', name: 'Pothos' })],
    })
    const result = determineCloudInitAction({
      uid: 'u1',
      lastSyncedUid: null,
      localData: localCustom,
      cloudSnapshot: cloudNonEmpty,
    })
    expect(result.status).toBe('conflict')
    if (result.status === 'conflict') {
      expect(result.summary).toEqual({
        localCount: 1,
        cloudCount: 1,
        localPlantNames: ['Pothos'],
        cloudPlantNames: ['Ficus'],
      })
    }
  })

  it('merges snapshots by id keeping newer updatedAt and protecting cloud-modified starters from newer untouched local starters', () => {
    const untouchedLocalStarters = createStarterPlants().map((p) => ({
      ...p,
      createdAt: '2026-06-10T10:00:00Z',
      updatedAt: '2026-06-10T10:00:00Z',
    }))
    const cloudModifiedStarter: Plant = {
      ...createStarterPlants()[0],
      notes: 'Édité sur iPhone',
      checkIntervalDays: 14,
      createdAt: '2026-05-01T10:00:00Z',
      updatedAt: '2026-05-05T10:00:00Z',
    }

    const localShared = makeCustomPlant({
      id: 'shared',
      name: 'Local Older',
      updatedAt: '2026-05-01T10:00:00Z',
    })
    const cloudShared = makeCustomPlant({
      id: 'shared',
      name: 'Cloud Newer',
      updatedAt: '2026-05-10T10:00:00Z',
    })
    const localOnly = makeCustomPlant({ id: 'local-only', name: 'Calathea' })

    const merged = mergeSnapshots(
      emptySnapshot({
        plants: [untouchedLocalStarters[0], localShared, localOnly],
        starterBannerDismissed: false,
      }),
      emptySnapshot({
        plants: [cloudModifiedStarter, cloudShared],
        starterBannerDismissed: true,
      }),
    )

    expect(merged.starterBannerDismissed).toBe(true)
    const starterAfter = merged.plants.find(
      (p) => p.id === cloudModifiedStarter.id,
    )
    expect(starterAfter?.notes).toBe('Édité sur iPhone')
    expect(starterAfter?.checkIntervalDays).toBe(14)

    expect(merged.plants.find((p) => p.id === 'shared')?.name).toBe(
      'Cloud Newer',
    )
    expect(merged.plants.find((p) => p.id === 'local-only')?.name).toBe(
      'Calathea',
    )
  })

  it('chunks batched ops by both maxOps (400) and maxBytes (4 MiB)', () => {
    const smallItems = Array.from({ length: 450 }, (_, i) => ({
      op: `op-${i}`,
      estimatedBytes: 256,
    }))
    const countChunks = chunkBatchedOps(smallItems)
    expect(countChunks).toHaveLength(2)
    expect(countChunks[0]).toHaveLength(400)
    expect(countChunks[1]).toHaveLength(50)

    const largeItems = Array.from({ length: 10 }, (_, i) => ({
      op: `photo-${i}`,
      estimatedBytes: 600_000,
    }))
    const byteChunks = chunkBatchedOps(largeItems)
    // 6 * 600_000 = 3_600_000 <= 4_194_304; 7 * 600_000 = 4_200_000 > 4_194_304
    expect(byteChunks).toHaveLength(2)
    expect(byteChunks[0]).toHaveLength(6)
    expect(byteChunks[1]).toHaveLength(4)

    // Single item larger than maxBytes does not loop or drop
    const oversized = [{ op: 'huge', estimatedBytes: DEFAULT_MAX_BATCH_BYTES + 10 }]
    expect(chunkBatchedOps(oversized)).toEqual([['huge']])
  })

  it('preserves cloudItem.createdAt when localItem wins on colliding IDs in mergeSnapshots', () => {
    const localModifiedStarter: Plant = {
      ...createStarterPlants()[0],
      notes: 'Modifiée localement',
      createdAt: '2026-06-20T10:00:00Z',
      updatedAt: '2026-06-20T10:00:00Z',
    }
    const cloudUntouchedStarter: Plant = {
      ...createStarterPlants()[0],
      createdAt: '2026-05-01T08:00:00Z',
      updatedAt: '2026-05-01T08:00:00Z',
    }

    const localNewerPlant = makeCustomPlant({
      id: 'shared-plant',
      name: 'Monstera Local',
      createdAt: '2026-06-15T10:00:00Z',
      updatedAt: '2026-06-16T10:00:00Z',
    })
    const cloudOlderPlant = makeCustomPlant({
      id: 'shared-plant',
      name: 'Monstera Cloud',
      createdAt: '2026-05-02T09:00:00Z',
      updatedAt: '2026-05-10T09:00:00Z',
    })

    const merged = mergeSnapshots(
      emptySnapshot({
        plants: [localModifiedStarter, localNewerPlant],
        events: [
          {
            id: 'ev-shared',
            plantId: 'shared-plant',
            type: 'watered',
            date: '2026-06-16',
            createdAt: '2026-06-16T10:00:00Z',
          },
        ],
        potItems: [
          {
            id: 'pot-shared',
            category: 'grow_pot',
            diameterCm: 18,
            quantity: 2,
            status: 'available',
            plantId: 'shared-plant',
            notes: 'Local newer',
            createdAt: '2026-06-15T10:00:00Z',
            updatedAt: '2026-06-16T10:00:00Z',
          },
        ],
        repottings: [
          {
            id: 'repot-shared',
            plantId: 'shared-plant',
            currentPotInfo: '16 cm',
            targetDiameterCm: 18,
            neededItemsNote: '',
            linkedItemIds: [],
            plannedDate: '2026-06-20',
            completedDate: null,
            status: 'ready',
            notes: 'Local newer',
            createdAt: '2026-06-15T10:00:00Z',
            updatedAt: '2026-06-16T10:00:00Z',
          },
        ],
      }),
      emptySnapshot({
        plants: [cloudUntouchedStarter, cloudOlderPlant],
        events: [
          {
            id: 'ev-shared',
            plantId: 'shared-plant',
            type: 'watered',
            date: '2026-05-10',
            createdAt: '2026-05-10T09:00:00Z',
          },
        ],
        potItems: [
          {
            id: 'pot-shared',
            category: 'grow_pot',
            diameterCm: 16,
            quantity: 1,
            status: 'available',
            plantId: 'shared-plant',
            notes: 'Cloud older',
            createdAt: '2026-05-02T09:00:00Z',
            updatedAt: '2026-05-10T09:00:00Z',
          },
        ],
        repottings: [
          {
            id: 'repot-shared',
            plantId: 'shared-plant',
            currentPotInfo: '14 cm',
            targetDiameterCm: 16,
            neededItemsNote: '',
            linkedItemIds: [],
            plannedDate: '2026-05-20',
            completedDate: null,
            status: 'to_prepare',
            notes: 'Cloud older',
            createdAt: '2026-05-02T09:00:00Z',
            updatedAt: '2026-05-10T09:00:00Z',
          },
        ],
      }),
    )

    const starter = merged.plants.find((p) => p.id === cloudUntouchedStarter.id)
    expect(starter?.notes).toBe('Modifiée localement')
    expect(starter?.createdAt).toBe('2026-05-01T08:00:00Z')

    const sharedPlant = merged.plants.find((p) => p.id === 'shared-plant')
    expect(sharedPlant?.name).toBe('Monstera Local')
    expect(sharedPlant?.createdAt).toBe('2026-05-02T09:00:00Z')

    expect(merged.events[0].createdAt).toBe('2026-05-10T09:00:00Z')
    expect(merged.potItems[0].notes).toBe('Local newer')
    expect(merged.potItems[0].createdAt).toBe('2026-05-02T09:00:00Z')
    expect(merged.repottings[0].notes).toBe('Local newer')
    expect(merged.repottings[0].createdAt).toBe('2026-05-02T09:00:00Z')

    expect(
      withPreservedCreatedAt(localNewerPlant, '2026-01-01T00:00:00Z').createdAt,
    ).toBe('2026-01-01T00:00:00Z')
  })

  it('prefers valid ISO timestamps over malformed strings in compareIsoTimestamp', () => {
    expect(compareIsoTimestamp('2026-06-03T10:00:00Z', 'not-a-date')).toBe(1)
    expect(compareIsoTimestamp('not-a-date', '2026-06-03T10:00:00Z')).toBe(-1)
    expect(compareIsoTimestamp('2026-06-03T10:00:00Z', '')).toBe(1)

    const validPlant = makeCustomPlant({
      id: 'ts-check',
      name: 'Valid',
      updatedAt: '2026-06-03T10:00:00Z',
    })
    const invalidPlant = makeCustomPlant({
      id: 'ts-check',
      name: 'Malformed',
      updatedAt: 'zzz-not-a-date',
    })
    const merged = mergeSnapshots(
      emptySnapshot({ plants: [invalidPlant] }),
      emptySnapshot({ plants: [validPlant] }),
    )
    expect(merged.plants[0].name).toBe('Valid')
  })
})
