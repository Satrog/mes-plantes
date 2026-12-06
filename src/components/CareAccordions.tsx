import type { Plant } from '../types/models'
import { InteractiveSosDiagnostic } from './InteractiveSosDiagnostic'
import { LightPlacementAssistant } from './LightPlacementAssistant'

interface CareAccordionsProps {
  plants?: Plant[]
  photoUrls?: Record<string, string>
  onSelectPlant?: (plant: Plant) => void
  onSoilHumid?: (plant: Plant) => void
}

export function CareAccordions({
  plants = [],
  photoUrls = {},
  onSelectPlant,
  onSoilHumid,
}: CareAccordionsProps) {
  return (
    <div className="guide-interactive-stack">
      <div className="guide-interactive-grid">
        <InteractiveSosDiagnostic plants={plants} onSoilHumid={onSoilHumid} />
        <LightPlacementAssistant
          plants={plants}
          photoUrls={photoUrls}
          onSelectPlant={onSelectPlant}
        />
      </div>
    </div>
  )
}
