import type { Plant } from '../types/models'
import { InteractiveSosDiagnostic } from './InteractiveSosDiagnostic'
import { LightPlacementAssistant } from './LightPlacementAssistant'

interface CareAccordionsProps {
  mode?: 'sos' | 'light' | 'both'
  plants?: Plant[]
  photoUrls?: Record<string, string>
  initialDiagnosticPlantId?: string | null
  onSelectPlant?: (plant: Plant) => void
  onSoilHumid?: (plant: Plant) => void
}

export function CareAccordions({
  mode = 'both',
  plants = [],
  photoUrls = {},
  initialDiagnosticPlantId = null,
  onSelectPlant,
  onSoilHumid,
}: CareAccordionsProps) {
  if (mode === 'sos') {
    return (
      <div className="guide-interactive-stack">
        <InteractiveSosDiagnostic
          key={initialDiagnosticPlantId ?? 'sos-default'}
          initialPlantId={initialDiagnosticPlantId}
          plants={plants}
          onSoilHumid={onSoilHumid}
        />
      </div>
    )
  }

  if (mode === 'light') {
    return (
      <div className="guide-interactive-stack">
        <LightPlacementAssistant
          plants={plants}
          photoUrls={photoUrls}
          onSelectPlant={onSelectPlant}
        />
      </div>
    )
  }

  return (
    <div className="guide-interactive-stack">
      <div className="guide-interactive-grid">
        <InteractiveSosDiagnostic
          key={initialDiagnosticPlantId ?? 'sos-default'}
          initialPlantId={initialDiagnosticPlantId}
          plants={plants}
          onSoilHumid={onSoilHumid}
        />
        <LightPlacementAssistant
          plants={plants}
          photoUrls={photoUrls}
          onSelectPlant={onSelectPlant}
        />
      </div>
    </div>
  )
}
