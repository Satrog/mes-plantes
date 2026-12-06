import { BookOpen, ChevronDown, HelpCircle } from 'lucide-react'
import { useState } from 'react'
import {
  DAILY_CARE_ACCORDIONS,
  SOS_ACCORDIONS,
  type GuideAccordionItem,
} from '../data/careGuides'
import type { Plant } from '../types/models'
import { CareRhythmChecklist } from './CareRhythmChecklist'
import { InteractiveSosDiagnostic } from './InteractiveSosDiagnostic'
import { LightPlacementAssistant } from './LightPlacementAssistant'

interface AccordionSectionProps {
  title: string
  subtitle: string
  icon: 'daily' | 'sos'
  items: GuideAccordionItem[]
  variant?: 'green' | 'terracotta'
}

function AccordionGroup({
  title,
  subtitle,
  icon,
  items,
  variant = 'green',
}: AccordionSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <section className="section-block">
      <div className="guide-group-head">
        <span className={`guide-group-icon ${variant}`} aria-hidden="true">
          {icon === 'daily' ? <BookOpen size={17} /> : <HelpCircle size={17} />}
        </span>
        <div>
          <h3 className="guide-group-title">{title}</h3>
          <p className="guide-group-sub">{subtitle}</p>
        </div>
      </div>

      <div className="accordion-stack">
        {items.map((item) => {
          const isOpen = openId === item.id
          return (
            <div
              key={item.id}
              className={`accordion-card ${variant} ${isOpen ? 'open' : ''}`}
            >
              <button
                type="button"
                className="accordion-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
              >
                <span className="accordion-title">{item.title}</span>
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={`accordion-chevron ${isOpen ? 'rotated' : ''}`}
                />
              </button>
              {isOpen ? (
                <div className="accordion-content">
                  <p className="accordion-summary">{item.summary}</p>
                  <ul className="accordion-tips">
                    {item.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}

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
  const [showMoreGuides, setShowMoreGuides] = useState(false)

  return (
    <div className="guide-interactive-stack">
      <div className="guide-interactive-grid">
        <InteractiveSosDiagnostic plants={plants} onSoilHumid={onSoilHumid} />
        <CareRhythmChecklist plants={plants} variant="full" />
      </div>

      <LightPlacementAssistant
        plants={plants}
        photoUrls={photoUrls}
        onSelectPlant={onSelectPlant}
      />

      <section className="guide-more-shell" aria-label="Fiches détaillées">
        <button
          type="button"
          className="guide-more-toggle"
          aria-expanded={showMoreGuides}
          onClick={() => setShowMoreGuides((prev) => !prev)}
        >
          <span className="guide-more-toggle-main">
            <BookOpen size={16} aria-hidden="true" />
            <span>Pour aller plus loin · Fiches détaillées</span>
          </span>
          <ChevronDown
            size={17}
            aria-hidden="true"
            className={`accordion-chevron ${showMoreGuides ? 'rotated' : ''}`}
          />
        </button>

        {showMoreGuides ? (
          <div className="guide-more-panel">
            <div className="guide-columns">
              <AccordionGroup
                title="Ta plante au quotidien"
                subtitle="Les bons réflexes simples pour garder un terreau sain"
                icon="daily"
                items={DAILY_CARE_ACCORDIONS}
                variant="green"
              />
              <AccordionGroup
                title="Que se passe-t-il ? (SOS)"
                subtitle="Identifier vite un symptôme et réagir sans stress"
                icon="sos"
                items={SOS_ACCORDIONS}
                variant="terracotta"
              />
            </div>
          </div>
        ) : null}
      </section>
    </div>
  )
}
