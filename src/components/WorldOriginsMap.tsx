import { memo } from 'react'
import type { ContinentKey } from '../data/plantOrigins'

interface WorldOriginsMapProps {
  continentCounts: Map<ContinentKey, number>
  selectedContinent: ContinentKey | 'all'
  onSelectContinent: (continent: ContinentKey | 'all') => void
}

interface RegionHotspot {
  key: ContinentKey
  shortLabel: string
  cx: number
  cy: number
  path: string
}

const REGION_HOTSPOTS: RegionHotspot[] = [
  {
    key: 'Amérique tropicale',
    shortLabel: 'Amériques',
    cx: 175,
    cy: 178,
    path: 'M 102 104 Q 134 98 158 122 L 178 140 Q 214 152 216 184 L 194 236 Q 178 264 162 246 L 146 196 Q 136 164 114 146 Z',
  },
  {
    key: 'Zones arides',
    shortLabel: 'Zones arides',
    cx: 292,
    cy: 122,
    path: 'M 250 100 Q 292 88 338 106 L 348 134 Q 308 144 264 138 Z',
  },
  {
    key: 'Afrique & Madagascar',
    shortLabel: 'Afrique',
    cx: 325,
    cy: 194,
    path: 'M 268 144 Q 312 138 356 150 L 368 188 L 344 246 Q 320 264 304 238 L 284 192 Z M 374 208 Q 382 206 382 224 Q 374 236 368 222 Z',
  },
  {
    key: 'Asie & Océanie',
    shortLabel: 'Asie & Océanie',
    cx: 486,
    cy: 158,
    path: 'M 382 96 Q 456 76 534 102 L 552 146 Q 518 176 472 174 L 424 166 L 392 140 Z M 486 198 Q 534 190 564 216 L 554 252 Q 514 258 484 236 Z',
  },
]

export const WorldOriginsMap = memo(function WorldOriginsMap({
  continentCounts,
  selectedContinent,
  onSelectContinent,
}: WorldOriginsMapProps) {
  return (
    <div className="origins-map-card">
      <div className="origins-map-head">
        <span className="origins-map-title">Atlas botanique de votre herbier</span>
        {selectedContinent !== 'all' ? (
          <button
            type="button"
            className="origins-map-reset"
            onClick={() => onSelectContinent('all')}
          >
            Voir tout le monde
          </button>
        ) : (
          <span className="origins-map-hint">Touchez une région pour filtrer</span>
        )}
      </div>

      <div className="origins-map-stage">
        <svg
          viewBox="0 0 640 290"
          className="origins-map-svg"
          role="img"
          aria-label="Carte du monde des origines de votre herbier"
        >
          {/* Decorative latitude/longitude grid */}
          <g className="origins-map-grid" aria-hidden="true">
            <line x1="20" y1="74" x2="620" y2="74" />
            <line x1="20" y1="148" x2="620" y2="148" />
            <line x1="20" y1="222" x2="620" y2="222" />
            <line x1="160" y1="20" x2="160" y2="270" />
            <line x1="320" y1="20" x2="320" y2="270" />
            <line x1="480" y1="20" x2="480" y2="270" />
          </g>

          {/* Subtle northern context landmasses (non-interactive backdrop) */}
          <path
            className="origins-map-backdrop-land"
            d="M 64 56 Q 124 38 188 58 L 176 94 Q 122 96 76 86 Z M 262 56 Q 324 44 374 62 L 364 90 Q 308 92 266 84 Z"
            aria-hidden="true"
          />

          {REGION_HOTSPOTS.map((region) => {
            const count = continentCounts.get(region.key) ?? 0
            const hasPlants = count > 0
            const isSelected = selectedContinent === region.key
            return (
              <g
                key={region.key}
                className={`origins-map-region ${hasPlants ? 'has-plants' : 'is-empty'} ${isSelected ? 'is-selected' : ''}`}
                onClick={
                  hasPlants
                    ? () =>
                        onSelectContinent(isSelected ? 'all' : region.key)
                    : undefined
                }
              >
                <path d={region.path} className="origins-map-land" />
                {hasPlants ? (
                  <>
                    <circle
                      cx={region.cx}
                      cy={region.cy}
                      r={isSelected ? 19 : 15}
                      className="origins-map-halo"
                    />
                    <circle
                      cx={region.cx}
                      cy={region.cy}
                      r="11"
                      className="origins-map-pin"
                    />
                    <text
                      x={region.cx}
                      y={region.cy + 4}
                      textAnchor="middle"
                      className="origins-map-count"
                    >
                      {count}
                    </text>
                  </>
                ) : null}
              </g>
            )
          })}
        </svg>
      </div>

      <div
        className="origins-map-legend"
        role="group"
        aria-label="Sélectionner une région sur la carte"
      >
        {REGION_HOTSPOTS.filter(
          (r) => (continentCounts.get(r.key) ?? 0) > 0,
        ).map((region) => {
          const count = continentCounts.get(region.key) ?? 0
          const isSelected = selectedContinent === region.key
          return (
            <button
              key={region.key}
              type="button"
              className={`origins-map-chip ${isSelected ? 'active' : ''}`}
              aria-pressed={isSelected}
              aria-label={`Filtrer par ${region.key} (${count} plante${count > 1 ? 's' : ''})`}
              onClick={() =>
                onSelectContinent(isSelected ? 'all' : region.key)
              }
            >
              <span className="origins-map-dot" aria-hidden="true" />
              <span>{region.shortLabel}</span>
              <strong>{count}</strong>
            </button>
          )
        })}
      </div>
    </div>
  )
})
