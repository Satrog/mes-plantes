import {
  AlertTriangle,
  CalendarClock,
  Droplets,
  PawPrint,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react'
import { memo } from 'react'
import {
  getArtworkKeyForPlant,
  getCareGuideForPlant,
  type GaugeLevel,
  type PlantArtworkLookup,
  type SafetyBadge,
} from '../data/careGuides'
import { getSpeciesCareHighlights } from '../data/pestsAndDiseases'

interface PlantQuickGaugesProps {
  plant: PlantArtworkLookup
  variant?: 'full' | 'micro'
}

const WATER_LABELS: Record<GaugeLevel, string> = {
  1: 'Sobriété',
  2: 'Modéré',
  3: 'Régulier',
}

const LIGHT_LABELS: Record<GaugeLevel, string> = {
  1: 'Douce',
  2: 'Vive indirecte',
  3: 'Plein jour',
}

const HUMIDITY_LABELS: Record<GaugeLevel, string> = {
  1: 'Air normal',
  2: 'Moyenne',
  3: 'Humide',
}

function getSafetyMeta(
  safetyBadge: SafetyBadge,
  isGeneric: boolean,
): { label: string; sub: string; tone: 'safe' | 'warn' } {
  if (safetyBadge === 'safe') {
    return {
      label: 'Pet-friendly',
      sub: 'Non toxique animaux',
      tone: 'safe',
    }
  }
  if (safetyBadge === 'spines') {
    return {
      label: 'Épines',
      sub: 'Manipulation prudente',
      tone: 'warn',
    }
  }
  if (isGeneric) {
    return {
      label: 'À vérifier',
      sub: 'Selon l’espèce',
      tone: 'warn',
    }
  }
  return {
    label: 'Toxique',
    sub: 'Hors portée animaux',
    tone: 'warn',
  }
}

function GaugeMeter({
  level,
  tone,
  ariaLabel,
}: {
  level: GaugeLevel
  tone: 'water' | 'light' | 'humidity'
  ariaLabel: string
}) {
  return (
    <span className={`gauge-dots ${tone}`} role="img" aria-label={ariaLabel}>
      {([1, 2, 3] as const).map((step) => (
        <span
          key={step}
          className={`gauge-dot ${step <= level ? 'filled' : ''}`}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

export const PlantQuickGauges = memo(function PlantQuickGauges({
  plant,
  variant = 'full',
}: PlantQuickGaugesProps) {
  const guide = getCareGuideForPlant(plant)
  const artwork = getArtworkKeyForPlant(plant)
  const highlights = getSpeciesCareHighlights(artwork)
  const waterLabel = WATER_LABELS[guide.waterLevel]
  const lightLabel = LIGHT_LABELS[guide.lightLevel]
  const humidityLabel = HUMIDITY_LABELS[guide.humidityLevel]
  const safety = getSafetyMeta(guide.safetyBadge, guide.artwork === 'generic')

  if (variant === 'micro') {
    return (
      <span
        className="micro-gauges"
        aria-label={`Eau : ${waterLabel}, Lumière : ${lightLabel}`}
      >
        <span
          className="micro-gauge-item water"
          title={`Eau : ${waterLabel} (${guide.soilDryCue})`}
        >
          <Droplets size={11} aria-hidden="true" />
          <span className="micro-dots" aria-hidden="true">
            {([1, 2, 3] as const).map((step) => (
              <span
                key={step}
                className={`micro-dot ${step <= guide.waterLevel ? 'filled' : ''}`}
              />
            ))}
          </span>
        </span>
        <span className="micro-gauge-sep" aria-hidden="true">
          ·
        </span>
        <span
          className="micro-gauge-item light"
          title={`Lumière : ${lightLabel}`}
        >
          <Sun size={11} aria-hidden="true" />
          <span className="micro-dots" aria-hidden="true">
            {([1, 2, 3] as const).map((step) => (
              <span
                key={step}
                className={`micro-dot ${step <= guide.lightLevel ? 'filled' : ''}`}
              />
            ))}
          </span>
        </span>
      </span>
    )
  }

  return (
    <section
      className="quick-gauges-card"
      aria-label="Repères essentiels en 10 secondes"
    >
      <div className="quick-gauges-header">
        <span className="quick-gauges-kicker">
          <Sparkles size={13} aria-hidden="true" />
          En 10 secondes
        </span>
      </div>

      <div className="quick-gauges-grid">
        <div className="quick-gauge-tile">
          <div className="quick-gauge-top">
            <span className="quick-gauge-label">
              <Droplets size={14} aria-hidden="true" />
              Eau
            </span>
            <GaugeMeter
              level={guide.waterLevel}
              tone="water"
              ariaLabel={`Eau : ${guide.waterLevel} sur 3 — ${waterLabel}`}
            />
          </div>
          <strong className="quick-gauge-value">{waterLabel}</strong>
          <span className="quick-gauge-sub">{guide.soilDryCue}</span>
        </div>

        <div className="quick-gauge-tile">
          <div className="quick-gauge-top">
            <span className="quick-gauge-label">
              <Sun size={14} aria-hidden="true" />
              Lumière
            </span>
            <GaugeMeter
              level={guide.lightLevel}
              tone="light"
              ariaLabel={`Lumière : ${guide.lightLevel} sur 3 — ${lightLabel}`}
            />
          </div>
          <strong className="quick-gauge-value">{lightLabel}</strong>
          <span className="quick-gauge-sub">{guide.lightBadge}</span>
        </div>

        <div className="quick-gauge-tile">
          <div className="quick-gauge-top">
            <span className="quick-gauge-label">
              <Wind size={14} aria-hidden="true" />
              Humidité
            </span>
            <GaugeMeter
              level={guide.humidityLevel}
              tone="humidity"
              ariaLabel={`Humidité : ${guide.humidityLevel} sur 3 — ${humidityLabel}`}
            />
          </div>
          <strong className="quick-gauge-value">{humidityLabel}</strong>
          <span className="quick-gauge-sub">{guide.temperature}</span>
        </div>

        <div
          className={`quick-gauge-tile ${safety.tone === 'safe' ? 'tone-safe' : 'tone-warn'}`}
        >
          <div className="quick-gauge-top">
            <span className="quick-gauge-label">
              <PawPrint size={14} aria-hidden="true" />
              Animaux
            </span>
          </div>
          <strong className="quick-gauge-value">{safety.label}</strong>
          <span className="quick-gauge-sub">{safety.sub}</span>
        </div>
      </div>

      {highlights.watchOuts.length > 0 ? (
        <div className="quick-watchouts-strip" aria-label="Points de vigilance">
          <div className="quick-rhythm-head">
            <AlertTriangle size={13} aria-hidden="true" />
            <span>Points de vigilance</span>
          </div>
          <div className="care-watchout-pills">
            {highlights.watchOuts.map((item) => (
              <span key={item} className="chip chip-due">
                {item}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="quick-rhythm-strip" aria-label="Rythmes clés">
        <div className="quick-rhythm-head">
          <CalendarClock size={13} aria-hidden="true" />
          <span>Rythme d’entretien</span>
        </div>
        <div className="quick-rhythm-rows">
          <div className="quick-rhythm-row">
            <span className="quick-rhythm-tag">Quotidien</span>
            <span className="quick-rhythm-text">{guide.quickRhythm.daily}</span>
          </div>
          <div className="quick-rhythm-row">
            <span className="quick-rhythm-tag">Hebdo</span>
            <span className="quick-rhythm-text">{guide.quickRhythm.weekly}</span>
          </div>
          <div className="quick-rhythm-row">
            <span className="quick-rhythm-tag">Saisonnier</span>
            <span className="quick-rhythm-text">
              {guide.quickRhythm.seasonal}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
})
