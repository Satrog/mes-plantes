import { describe, expect, it } from 'vitest'
import {
  CARE_GUIDES,
  SPECIES_PRESETS,
  getArtworkKeyForPlant,
  getCareGuideForPlant,
} from '../../src/data/careGuides'
import { ARTWORK_KEYS, type ArtworkKey } from '../../src/types/models'

describe('careGuides catalog & species matching', () => {
  it('SPECIES_PRESETS covers all 18 ARTWORK_KEYS with unique keys and non-empty labels/hints', () => {
    expect(SPECIES_PRESETS).toHaveLength(ARTWORK_KEYS.length)
    const keys = SPECIES_PRESETS.map((preset) => preset.key)
    expect(new Set(keys).size).toBe(ARTWORK_KEYS.length)
    for (const key of ARTWORK_KEYS) {
      expect(keys).toContain(key)
    }
    for (const preset of SPECIES_PRESETS) {
      expect(preset.label.trim().length).toBeGreaterThan(0)
      expect(preset.botanicalHint.trim().length).toBeGreaterThan(0)
    }
    expect(SPECIES_PRESETS[SPECIES_PRESETS.length - 1]?.key).toBe('generic')
  })

  it('CARE_GUIDES provides complete non-empty French guides for all 17 non-generic species', () => {
    const nonGenericKeys = ARTWORK_KEYS.filter(
      (k): k is Exclude<ArtworkKey, 'generic'> => k !== 'generic',
    )
    expect(Object.keys(CARE_GUIDES).sort()).toEqual([...nonGenericKeys].sort())

    for (const key of nonGenericKeys) {
      const guide = CARE_GUIDES[key]
      expect(guide.artwork).toBe(key)
      expect(['Débutant', 'Intermédiaire']).toContain(guide.level)
      expect([
        'Faible arrosage',
        'Arrosage modéré',
        'Arrosage régulier',
      ]).toContain(guide.wateringPace)
      expect(typeof guide.petFriendly).toBe('boolean')
      expect(guide.lightBadge.trim().length).toBeGreaterThan(0)
      expect(guide.toxicityLabel.trim().length).toBeGreaterThan(0)
      expect(guide.family.trim().length).toBeGreaterThan(0)
      expect(guide.origin.trim().length).toBeGreaterThan(0)
      expect(guide.temperature.trim().length).toBeGreaterThan(0)
      expect(guide.humidity.trim().length).toBeGreaterThan(0)
      expect(guide.substrate.trim().length).toBeGreaterThan(0)
      expect(guide.story.trim().length).toBeGreaterThan(0)
      expect(guide.exposition.trim().length).toBeGreaterThan(0)
      expect(guide.arrosage.trim().length).toBeGreaterThan(0)
      expect(guide.arrosageTip.trim().length).toBeGreaterThan(0)
      expect(guide.rempotage.trim().length).toBeGreaterThan(0)
      expect(guide.engrais.trim().length).toBeGreaterThan(0)
    }
  })

  it('getArtworkKeyForPlant respects explicit illustrationKey override including generic', () => {
    expect(
      getArtworkKeyForPlant({
        id: 'starter-zz',
        name: 'Monstera',
        botanicalName: 'Monstera deliciosa',
        illustrationKey: 'generic',
      }),
    ).toBe('generic')

    expect(
      getArtworkKeyForPlant({
        id: 'custom-1',
        name: 'Plante mystère',
        botanicalName: '',
        illustrationKey: 'orchidee',
      }),
    ).toBe('orchidee')
  })

  it('getArtworkKeyForPlant matches all 5 starter IDs', () => {
    const starterCases: Array<[string, ArtworkKey]> = [
      ['starter-zz', 'zz'],
      ['starter-maranta', 'maranta'],
      ['starter-kalanchoe', 'kalanchoe'],
      ['starter-anthurium', 'anthurium'],
      ['starter-philodendron', 'philodendron'],
    ]
    for (const [id, expected] of starterCases) {
      expect(
        getArtworkKeyForPlant({
          id,
          name: 'Nom personnalisé',
          botanicalName: '',
        }),
      ).toBe(expected)
    }
  })

  it('getArtworkKeyForPlant matches all 17 species keywords with and without accents', () => {
    const keywordCases: Array<[string, string, ArtworkKey]> = [
      ['Plante ZZ', 'Zamioculcas zamiifolia', 'zz'],
      ['ZZ', '', 'zz'],
      ['Maranta Lemon Lime', 'Maranta leuconeura', 'maranta'],
      ['Plante à prière', '', 'maranta'],
      ['Kalanchoé blanc', '', 'kalanchoe'],
      ['Kalanchoe', 'Kalanchoe blossfeldiana', 'kalanchoe'],
      ['Anthurium cristal', 'Anthurium crystallinum', 'anthurium'],
      ['Philodendron Brasil', 'Philodendron hederaceum', 'philodendron'],
      ['Monstera', 'Monstera deliciosa', 'monstera'],
      ['Monstera Monkey Mask', 'Monstera adansonii', 'monstera'],
      ['Pothos doré', 'Epipremnum aureum', 'pothos'],
      ['Ficus caoutchouc', 'Ficus elastica', 'ficus'],
      ['Figuier lyre', 'Ficus lyrata', 'ficus'],
      ['Calathea orbifolia', 'Goeppertia orbifolia', 'calathea'],
      ['Pilea', 'Pilea peperomioides', 'pilea'],
      ['Plante à monnaie', '', 'pilea'],
      ['Fleur de lune', 'Spathiphyllum wallisii', 'spathiphyllum'],
      ['Aloès', 'Aloe vera', 'aloe'],
      ['Aloe', '', 'aloe'],
      ['Fougère de Boston', 'Nephrolepis exaltata', 'fougere'],
      ['Fougere nid d’oiseau', 'Asplenium nidus', 'fougere'],
      ['Cactus cierge', 'Cereus peruvianus', 'cactus'],
      ['Cactée', 'Opuntia microdasys', 'cactus'],
      ['Orchidée papillon', 'Phalaenopsis', 'orchidee'],
      ['Orchidee', 'Dendrobium', 'orchidee'],
      ['Palmier Areca', 'Dypsis lutescens', 'palm'],
      ['Kentia', 'Howea forsteriana', 'palm'],
      ['Dracaena marginata', 'Dragonnier', 'dracaena'],
      ['Dracaena', 'Dracaena fragrans', 'dracaena'],
      ['Sansevière panachée', 'Dracaena trifasciata', 'sansevieria'],
      ['Langue de belle-mère', '', 'sansevieria'],
      ['Oxalis pourpre', 'Oxalis triangularis', 'oxalis'],
      ['Dieffenbachia panaché', 'Dieffenbachia seguine', 'dieffenbachia'],
      ['Asparagus plumeux', 'Asparagus setaceus', 'asparagus'],
      ['Fern asparagus', '', 'asparagus'],
      ['Sophora ‘Little Baby’', 'Sophora prostrata', 'sophora'],
      ['Plante araignée', 'Chlorophytum comosum', 'chlorophytum'],
      ['Alocasia Zebrina', 'Alocasia zebrina', 'alocasia'],
      ['Bégonia Maculata', 'Begonia maculata', 'begonia'],
      ['Chaîne de cœurs', 'Ceropegia woodii', 'ceropegia'],
      ['Chaîne de perles', 'Curio rowleyanus', 'ceropegia'],
      ['Oiseau de paradis', 'Strelitzia nicolai', 'strelitzia'],
      ['Arbre de jade', 'Crassula ovata', 'crassula'],
      ['Peperomia Pastèque', 'Peperomia argyreia', 'peperomia'],
    ]

    for (const [name, botanicalName, expected] of keywordCases) {
      expect(
        getArtworkKeyForPlant({ id: 'p-test', name, botanicalName }),
      ).toBe(expected)
    }
  })

  it('getArtworkKeyForPlant enforces collision-safe precedence and generic fallback', () => {
    expect(
      getArtworkKeyForPlant({
        id: 'p1',
        name: 'Monstera (faux philodendron)',
        botanicalName: '',
      }),
    ).toBe('monstera')

    expect(
      getArtworkKeyForPlant({
        id: 'p2',
        name: 'Pothos philodendron',
        botanicalName: '',
      }),
    ).toBe('pothos')

    expect(
      getArtworkKeyForPlant({
        id: 'p3',
        name: 'Calathea plante à prière',
        botanicalName: '',
      }),
    ).toBe('calathea')

    expect(
      getArtworkKeyForPlant({
        id: 'p4',
        name: 'Spathiphyllum',
        botanicalName: '',
      }),
    ).toBe('spathiphyllum')

    expect(
      getArtworkKeyForPlant({
        id: 'p5',
        name: 'Alocasia zebrina',
        botanicalName: 'Alocasia',
      }),
    ).toBe('alocasia')

    expect(
      getArtworkKeyForPlant({
        id: 'p5b',
        name: 'Sansevière',
        botanicalName: 'Dracaena trifasciata',
      }),
    ).toBe('sansevieria')

    expect(
      getArtworkKeyForPlant({
        id: 'p6',
        name: 'Aloès',
        botanicalName: '',
      }),
    ).toBe('aloe')

    expect(
      getArtworkKeyForPlant({
        id: 'p7',
        name: 'Plante verte inconnue',
        botanicalName: 'Specie incognito',
      }),
    ).toBe('generic')
  })

  it('getArtworkKeyForPlant handles French common names, spelling variants, and avoids cultivar false positives', () => {
    expect(
      getArtworkKeyForPlant({
        id: 'reg-1',
        name: 'Plante qui prie',
        botanicalName: '',
      }),
    ).toBe('maranta')

    expect(
      getArtworkKeyForPlant({
        id: 'reg-2',
        name: 'Calathéa (plante qui prie)',
        botanicalName: '',
      }),
    ).toBe('calathea')

    expect(
      getArtworkKeyForPlant({
        id: 'reg-3',
        name: 'Spathyphyllum',
        botanicalName: '',
      }),
    ).toBe('spathiphyllum')

    expect(
      getArtworkKeyForPlant({
        id: 'reg-4',
        name: 'Lierre du diable',
        botanicalName: '',
      }),
    ).toBe('pothos')

    expect(
      getArtworkKeyForPlant({
        id: 'reg-5',
        name: 'Figuier lyre',
        botanicalName: '',
      }),
    ).toBe('ficus')

    expect(
      getArtworkKeyForPlant({
        id: 'reg-6',
        name: 'Figuier pleureur',
        botanicalName: '',
      }),
    ).toBe('ficus')

    expect(
      getArtworkKeyForPlant({
        id: 'reg-7',
        name: 'Hoya compacta',
        botanicalName: '',
      }),
    ).toBe('generic')

    expect(
      getArtworkKeyForPlant({
        id: 'reg-8',
        name: 'Sansevieria compacta',
        botanicalName: '',
      }),
    ).toBe('sansevieria')

    expect(
      getArtworkKeyForPlant({
        id: 'reg-9',
        name: 'Dracaena compacta',
        botanicalName: '',
      }),
    ).toBe('dracaena')
  })

  it('getCareGuideForPlant resolves matching guides for explicit illustrationKey, detected species, and generic', () => {
    const explicitGuide = getCareGuideForPlant({
      id: 'p1',
      name: 'Ma plante',
      botanicalName: '',
      illustrationKey: 'pilea',
    })
    expect(explicitGuide.artwork).toBe('pilea')
    expect(explicitGuide.petFriendly).toBe(true)

    const detectedGuide = getCareGuideForPlant({
      id: 'p2',
      name: 'Ficus elastica',
      botanicalName: '',
    })
    expect(detectedGuide.artwork).toBe('ficus')
    expect(detectedGuide.family).toBe('Moracées')

    const genericGuide = getCareGuideForPlant({
      id: 'p3',
      name: 'Plante mystère',
      botanicalName: '',
    })
    expect(genericGuide.artwork).toBe('generic')
    expect(genericGuide.family).toBe('Plante d’intérieur')
  })

  it('provides structured gauges, safety badges, soilDryCue and quickRhythm (<= 55 chars) for all 30 species', () => {
    for (const key of ARTWORK_KEYS) {
      const guide = getCareGuideForPlant({
        id: `species-${key}`,
        name: key,
        botanicalName: '',
        illustrationKey: key,
      })

      expect([1, 2, 3]).toContain(guide.waterLevel)
      expect([1, 2, 3]).toContain(guide.lightLevel)
      expect([1, 2, 3]).toContain(guide.humidityLevel)
      expect(['safe', 'toxic', 'spines']).toContain(guide.safetyBadge)
      expect(guide.soilDryCue.trim().length).toBeGreaterThan(0)
      expect(guide.soilDryCue.length).toBeLessThanOrEqual(30)

      expect(guide.quickRhythm.daily.trim().length).toBeGreaterThan(0)
      expect(guide.quickRhythm.daily.length).toBeLessThanOrEqual(55)
      expect(guide.quickRhythm.weekly.trim().length).toBeGreaterThan(0)
      expect(guide.quickRhythm.weekly.length).toBeLessThanOrEqual(55)
      expect(guide.quickRhythm.seasonal.trim().length).toBeGreaterThan(0)
      expect(guide.quickRhythm.seasonal.length).toBeLessThanOrEqual(55)

      if (guide.safetyBadge === 'safe') {
        expect(guide.petFriendly).toBe(true)
      }
      if (key === 'cactus') {
        expect(guide.safetyBadge).toBe('spines')
      }
    }
  })

  it('keeps the pets-safety accordion accurate regardless of collection size', async () => {
    const { DAILY_CARE_ACCORDIONS } = await import('../../src/data/careGuides')
    const petsItem = DAILY_CARE_ACCORDIONS.find((item) => item.id === 'pets-safety')
    expect(petsItem).toBeDefined()
    expect(petsItem?.summary).not.toMatch(/Parmi vos 5 fiches de départ/i)
  })
})
