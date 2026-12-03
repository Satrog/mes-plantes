import { describe, expect, it } from 'vitest'
import type { BackupPayload, Plant } from '../../src/types/models'
import {
  createBackupPayload,
  parseAndValidateBackup,
} from '../../src/utils/backup'

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
const TINY_PNG_DATA_URL = `data:image/png;base64,${TINY_PNG_BASE64}`

function makePlant(overrides: Partial<Plant> = {}): Plant {
  return {
    id: 'plant-1',
    name: 'Monstera Deliciosa',
    botanicalName: 'Monstera deliciosa',
    photoId: null,
    illustrationKey: 'monstera',
    location: 'Salon',
    lightNeeds: 'Lumière indirecte',
    wateringCriteria: 'Sec sur 3 cm',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 18,
    notes: 'Belle croissance',
    nextCheckDate: '2026-06-01',
    lastWateredDate: '2026-05-25',
    lastReservoirFillDate: null,
    lastCheckedDate: '2026-05-25',
    archived: false,
    isStarterGuide: false,
    createdAt: '2026-05-01T10:00:00Z',
    updatedAt: '2026-05-25T10:00:00Z',
    ...overrides,
  }
}

function makePayload(overrides: Partial<BackupPayload> = {}): BackupPayload {
  return {
    app: 'mes-plantes',
    schemaVersion: 1,
    exportedAt: '2026-05-25T12:00:00Z',
    plants: [makePlant()],
    events: [
      {
        id: 'ev-1',
        plantId: 'plant-1',
        type: 'watered',
        date: '2026-05-25',
        createdAt: '2026-05-25T10:00:00Z',
      },
    ],
    potItems: [
      {
        id: 'pot-1',
        category: 'grow_pot',
        diameterCm: 20,
        quantity: 2,
        status: 'available',
        plantId: 'plant-1',
        notes: 'Terre cuite',
        createdAt: '2026-05-01T10:00:00Z',
        updatedAt: '2026-05-01T10:00:00Z',
      },
    ],
    repottings: [
      {
        id: 'repot-1',
        plantId: 'plant-1',
        currentPotInfo: '18 cm',
        targetDiameterCm: 20,
        neededItemsNote: 'Billes argile',
        linkedItemIds: ['pot-1'],
        plannedDate: '2026-06-15',
        completedDate: null,
        status: 'ready',
        notes: '',
        createdAt: '2026-05-01T10:00:00Z',
        updatedAt: '2026-05-01T10:00:00Z',
      },
    ],
    photos: [],
    ...overrides,
  }
}

describe('backup export and validation', () => {
  it('validates a full backup round-trip with illustrationKey and raster photo', async () => {
    const payload = makePayload({
      plants: [makePlant({ photoId: 'photo-1', illustrationKey: 'monstera' })],
      photos: [
        {
          id: 'photo-1',
          mimeType: 'image/png',
          dataUrl: TINY_PNG_DATA_URL,
          updatedAt: '2026-05-25T10:00:00Z',
        },
      ],
    })

    const validated = parseAndValidateBackup(JSON.stringify(payload))
    expect(validated.plants).toHaveLength(1)
    expect(validated.plants[0].photoId).toBe('photo-1')
    expect(validated.plants[0].illustrationKey).toBe('monstera')
    expect(validated.photos).toHaveLength(1)
    expect(validated.photos[0].blob.size).toBeGreaterThan(0)

    const reExported = await createBackupPayload({
      plants: validated.plants,
      events: validated.events,
      potItems: validated.potItems,
      repottings: validated.repottings,
      photos: validated.photos,
    })
    expect(reExported.app).toBe('mes-plantes')
    expect(reExported.photos).toHaveLength(1)
  })

  it('clears orphan plant.photoId when the referenced photo is absent', () => {
    const payload = makePayload({
      plants: [makePlant({ photoId: 'missing-photo-id' })],
      photos: [],
    })
    const validated = parseAndValidateBackup(JSON.stringify(payload))
    expect(validated.plants[0].photoId).toBeNull()
  })

  it('maps unknown illustrationKey values within length bounds to null', () => {
    const payload = makePayload({
      plants: [makePlant({ illustrationKey: 'future-species' as never })],
    })
    const validated = parseAndValidateBackup(JSON.stringify(payload))
    expect(validated.plants[0].illustrationKey).toBeNull()
  })

  it('rejects malformed headers, schema versions, and missing collections', () => {
    expect(() => parseAndValidateBackup('{bad json')).toThrow()
    expect(() =>
      parseAndValidateBackup(JSON.stringify({ ...makePayload(), app: 'other' })),
    ).toThrow()
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({ ...makePayload(), schemaVersion: 2 }),
      ),
    ).toThrow()
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({ app: 'mes-plantes', schemaVersion: 1 }),
      ),
    ).toThrow()
  })

  it('enforces field length and numeric bounds across plants, pots, and repottings', () => {
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(makePayload({ plants: [makePlant({ name: '   ' })] })),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({ plants: [makePlant({ name: 'a'.repeat(121) })] }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            plants: [makePlant({ botanicalName: 'b'.repeat(121) })],
          }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            plants: [makePlant({ wateringCriteria: 'w'.repeat(241) })],
          }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({ plants: [makePlant({ notes: 'n'.repeat(2001) })] }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({ plants: [makePlant({ checkIntervalDays: 0 })] }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({ plants: [makePlant({ checkIntervalDays: 366 })] }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({ plants: [makePlant({ potDiameterCm: 201 })] }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            plants: [makePlant({ illustrationKey: 'x'.repeat(41) as never })],
          }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            potItems: [
              {
                ...makePayload().potItems[0],
                quantity: 1000,
              },
            ],
          }),
        ),
      ),
    ).toThrow()

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            repottings: [
              {
                ...makePayload().repottings[0],
                linkedItemIds: Array.from({ length: 51 }, (_, i) => `pot-${i}`),
              },
            ],
          }),
        ),
      ),
    ).toThrow()
  })

  it('rejects image/svg+xml in photo mimeType or dataUrl', () => {
    const svgBase64 = btoa('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            photos: [
              {
                id: 'photo-svg',
                mimeType: 'image/svg+xml',
                dataUrl: `data:image/svg+xml;base64,${svgBase64}`,
                updatedAt: '2026-05-25T10:00:00Z',
              },
            ],
          }),
        ),
      ),
    ).toThrow(/SVG/i)

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            photos: [
              {
                id: 'photo-svg-spoof',
                mimeType: 'image/png',
                dataUrl: `data:image/svg+xml;base64,${svgBase64}`,
                updatedAt: '2026-05-25T10:00:00Z',
              },
            ],
          }),
        ),
      ),
    ).toThrow(/SVG/i)
  })

  it('enforces the strict raster MIME allowlist, normalizes uppercase/parameter MIME, and rejects malformed dataUrls', () => {
    // Normalizes uppercase/parameterized MIME and uppercase dataUrl prefix
    const normalized = parseAndValidateBackup(
      JSON.stringify(
        makePayload({
          plants: [makePlant({ photoId: 'photo-upper' })],
          photos: [
            {
              id: 'photo-upper',
              mimeType: 'IMAGE/PNG;charset=utf-8',
              dataUrl: `data:IMAGE/PNG;base64,${TINY_PNG_BASE64}`,
              updatedAt: '2026-05-25T10:00:00Z',
            },
          ],
        }),
      ),
    )
    expect(normalized.photos[0].mimeType).toBe('image/png')

    // Rejects non-allowlisted raster MIME (e.g. image/bmp)
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            photos: [
              {
                id: 'photo-bmp',
                mimeType: 'image/bmp',
                dataUrl: 'data:image/bmp;base64,Qk0=',
                updatedAt: '2026-05-25T10:00:00Z',
              },
            ],
          }),
        ),
      ),
    ).toThrow()

    // Rejects whitespace inside base64 payload (which Firestore RE2 regex rejects)
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            photos: [
              {
                id: 'photo-ws',
                mimeType: 'image/png',
                dataUrl: `data:image/png;base64, ${TINY_PNG_BASE64}`,
                updatedAt: '2026-05-25T10:00:00Z',
              },
            ],
          }),
        ),
      ),
    ).toThrow()
  })

  it('enforces the 840_000 dataUrl length cap and replaces empty timestamps with valid ISO strings', () => {
    const prefix = 'data:image/png;base64,'
    const atCapPayload = 'A'.repeat(840_000 - prefix.length)
    const overCapPayload = 'A'.repeat(840_001 - prefix.length)

    const atCap = parseAndValidateBackup(
      JSON.stringify(
        makePayload({
          photos: [
            {
              id: 'photo-cap',
              mimeType: 'image/png',
              dataUrl: `${prefix}${atCapPayload}`,
              updatedAt: '',
            },
          ],
        }),
      ),
    )
    expect(atCap.photos[0].updatedAt.length).toBeGreaterThanOrEqual(1)
    expect(atCap.photos[0].updatedAt.length).toBeLessThanOrEqual(40)

    expect(() =>
      parseAndValidateBackup(
        JSON.stringify(
          makePayload({
            photos: [
              {
                id: 'photo-over',
                mimeType: 'image/png',
                dataUrl: `${prefix}${overCapPayload}`,
                updatedAt: '2026-05-25T10:00:00Z',
              },
            ],
          }),
        ),
      ),
    ).toThrow(/volumineuse/i)

    const emptyTimestamps = parseAndValidateBackup(
      JSON.stringify(
        makePayload({
          exportedAt: '',
          plants: [makePlant({ createdAt: '', updatedAt: '' })],
          events: [
            {
              ...makePayload().events[0],
              createdAt: '',
            },
          ],
          potItems: [
            {
              ...makePayload().potItems[0],
              createdAt: '',
              updatedAt: '',
            },
          ],
          repottings: [
            {
              ...makePayload().repottings[0],
              createdAt: '',
              updatedAt: '',
            },
          ],
        }),
      ),
    )

    for (const ts of [
      emptyTimestamps.exportedAt,
      emptyTimestamps.plants[0].createdAt,
      emptyTimestamps.plants[0].updatedAt,
      emptyTimestamps.events[0].createdAt,
      emptyTimestamps.potItems[0].createdAt,
      emptyTimestamps.potItems[0].updatedAt,
      emptyTimestamps.repottings[0].createdAt,
      emptyTimestamps.repottings[0].updatedAt,
    ]) {
      expect(ts.length).toBeGreaterThanOrEqual(1)
      expect(ts.length).toBeLessThanOrEqual(40)
      expect(Number.isNaN(Date.parse(ts))).toBe(false)
    }
  })
})
