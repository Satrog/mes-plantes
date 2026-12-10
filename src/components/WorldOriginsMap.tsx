import { memo } from 'react'
import type { AtlasRegionKey } from '../data/plantOrigins'

interface WorldOriginsMapProps {
  regionCounts: Map<AtlasRegionKey, number>
  selectedRegion: AtlasRegionKey
  onSelectRegion: (region: AtlasRegionKey) => void
}

interface RegionHotspot {
  key: AtlasRegionKey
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
    key: 'Bassin méditerranéen',
    shortLabel: 'Méditerranée',
    cx: 312,
    cy: 84,
    path: 'M 262 68 Q 312 56 364 72 L 358 96 Q 310 100 264 94 Z',
  },
  {
    key: 'Zones arides',
    shortLabel: 'Zones arides',
    cx: 296,
    cy: 122,
    path: 'M 250 102 Q 296 96 344 106 L 354 134 Q 308 144 264 138 Z',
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
    cx: 472,
    cy: 142,
    path: 'M 382 96 Q 456 76 534 102 L 552 146 Q 518 176 472 174 L 424 166 L 392 140 Z M 486 198 Q 524 192 548 214 L 538 246 Q 508 252 484 232 Z',
  },
  {
    key: 'Montagnes humides',
    shortLabel: 'Montagnes humides',
    cx: 576,
    cy: 236,
    path: 'M 556 216 Q 584 210 598 228 L 590 256 Q 566 260 554 242 Z',
  },
]

export const WorldOriginsMap = memo(function WorldOriginsMap({
  regionCounts,
  selectedRegion,
  onSelectRegion,
}: WorldOriginsMapProps) {
  return (
    <div className="origins-map-card">
      <div className="origins-map-head">
        <span className="origins-map-title">Atlas botanique du monde</span>
        <span className="origins-map-hint">
          Cliquez sur une région pour explorer son climat et son histoire
        </span>
      </div>

      <div className="origins-map-stage">
        <svg
          viewBox="0 0 640 290"
          className="origins-map-svg"
          role="img"
          aria-label="Atlas botanique interactif des 6 grandes régions du monde"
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
            d="M 64 56 Q 124 38 188 58 L 176 94 Q 122 96 76 86 Z"
            aria-hidden="true"
          />

          {REGION_HOTSPOTS.map((region) => {
            const count = regionCounts.get(region.key) ?? 0
            const hasPlants = count > 0
            const isSelected = selectedRegion === region.key
            return (
              <g
                key={region.key}
                className={`origins-map-region has-plants ${hasPlants ? 'has-user-plants' : 'is-explorable'} ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelectRegion(region.key)}
              >
                <title>
                  {region.key}
                  {hasPlants
                    ? ` (${count} plante${count > 1 ? 's' : ''} dans votre herbier)`
                    : ' — Explorer cette région'}
                </title>
                <path d={region.path} className="origins-map-land" />
                <circle
                  cx={region.cx}
                  cy={region.cy}
                  r={isSelected ? 18 : 13}
                  className="origins-map-halo"
                />
                <circle
                  cx={region.cx}
                  cy={region.cy}
                  r={hasPlants ? 11 : 8}
                  className="origins-map-pin"
                />
                {hasPlants ? (
                  <text
                    x={region.cx}
                    y={region.cy + 4}
                    textAnchor="middle"
                    className="origins-map-count"
                  >
                    {count}
                  </text>
                ) : null}
              </g>
            )
          })}
        </svg>
      </div>

      <div
        className="origins-map-legend"
        role="group"
        aria-label="Choisir une région sur l’atlas"
      >
        {REGION_HOTSPOTS.map((region) => {
          const count = regionCounts.get(region.key) ?? 0
          const isSelected = selectedRegion === region.key
          return (
            <button
              key={region.key}
              type="button"
              className={`origins-map-chip ${isSelected ? 'active' : ''}`}
              aria-pressed={isSelected}
              title={`Explorer la région ${region.key}`}
              aria-label={`Explorer ${region.key}${count > 0 ? ` (${count} plante${count > 1 ? 's' : ''})` : ''}`}
              onClick={() => onSelectRegion(region.key)}
            >
              <span className="origins-map-dot" aria-hidden="true" />
              <span>{region.shortLabel}</span>
              {count > 0 ? <strong>{count}</strong> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
})
