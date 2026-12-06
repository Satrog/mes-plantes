import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Droplets,
  GlassWater,
  Sprout,
  Zap,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { BottomSheet } from './BottomSheet'

interface TourStep {
  id: string
  kicker: string
  title: string
  summary: string
  whenToUse: string
  preview: ReactNode
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'tournee',
    kicker: 'Étape 1 · Vue d’ensemble',
    title: 'Météo de la jungle & Tournée express',
    summary:
      'L’anneau en haut indique combien de tes plantes sont tranquilles. Dès que 2 plantes ou plus sont à vérifier, le bouton Tournée express apparaît.',
    whenToUse:
      'Lance-le le matin pour enchaîner tes plantes une par une sans scroller.',
    preview: (
      <div className="tour-preview-row">
        <span className="btn btn-primary tour-preview-chip" aria-hidden="true">
          <Zap size={15} />
          Tournée express
        </span>
      </div>
    ),
  },
  {
    id: 'watered',
    kicker: 'Étape 2 · Action principale',
    title: 'Bouton « Arrosée »',
    summary:
      'Enregistre un arrosage aujourd’hui et programme automatiquement la prochaine date de vérification du terreau.',
    whenToUse:
      'Toujours après avoir touché le terreau : s’il est bien sec selon le critère affiché, arrose puis appuie ici.',
    preview: (
      <div className="tour-preview-row">
        <span className="btn btn-primary tour-preview-chip" aria-hidden="true">
          <Droplets size={15} />
          Arrosée
        </span>
      </div>
    ),
  },
  {
    id: 'humid',
    kicker: 'Étape 3 · Report en 1 tap',
    title: 'Bouton « Humide +2 j »',
    summary:
      'Reporte la vérification de 2 jours d’un seul geste, sans modifier la date du dernier arrosage.',
    whenToUse:
      'Quand tu touches le terreau et qu’il est encore frais : inutile d’arroser, tu repasses dans 2 jours.',
    preview: (
      <div className="tour-preview-row">
        <span className="btn btn-secondary tour-preview-chip" aria-hidden="true">
          <Sprout size={15} />
          Humide +2 j
        </span>
      </div>
    ),
  },
  {
    id: 'other-reservoir',
    kicker: 'Étape 4 · Cas particuliers',
    title: '« Autre délai » & « Réserve remplie »',
    summary:
      'Autre délai ouvre le choix libre (1, 3, 5, 7 j ou date précise). Pour les pots à réserve (ex. Anthurium), Réserve remplie note le niveau d’eau séparément.',
    whenToUse:
      'Pratique en hiver si le terreau sèche lentement, ou pour suivre l’eau de la réserve à part.',
    preview: (
      <div className="tour-preview-row">
        <span className="btn btn-teal tour-preview-chip" aria-hidden="true">
          <GlassWater size={15} />
          Réserve remplie
        </span>
        <span className="tour-preview-subtle" aria-hidden="true">
          <Clock size={14} />
          Autre délai
        </span>
      </div>
    ),
  },
  {
    id: 'week',
    kicker: 'Étape 5 · Anticiper la semaine',
    title: 'Frise 7 jours & Routines',
    summary:
      'Sous tes cartes du jour, la frise 7 jours montre le nombre de vérifications à venir. Clique sur un jour pour voir quelles plantes arrivent.',
    whenToUse:
      'Astuce : chaque action peut être annulée immédiatement via le bouton « Annuler » du bandeau en bas.',
    preview: (
      <div className="tour-preview-row">
        <span className="chip chip-green tour-preview-chip" aria-hidden="true">
          <CalendarDays size={14} />
          Frise 7 jours · tap sur un jour
        </span>
      </div>
    ),
  },
]

interface TodayInteractiveTourProps {
  open: boolean
  onClose: () => void
}

export function TodayInteractiveTour({
  open,
  onClose,
}: TodayInteractiveTourProps) {
  const [stepIndex, setStepIndex] = useState(0)

  if (!open) return null

  const step = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0]
  const isFirst = stepIndex === 0
  const isLast = stepIndex === TOUR_STEPS.length - 1

  return (
    <BottomSheet open={open} title="Guide rapide · Aujourd’hui" onClose={onClose}>
      <div className="tour-guide-shell">
        <div
          className="tour-dots"
          role="tablist"
          aria-label="Étapes du guide rapide"
        >
          {TOUR_STEPS.map((s, idx) => {
            const active = idx === stepIndex
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`tour-dot-btn ${active ? 'active' : ''}`}
                onClick={() => setStepIndex(idx)}
              >
                {idx + 1}
              </button>
            )
          })}
        </div>

        <div className="tour-step-card">
          <span className="tour-step-kicker">{step.kicker}</span>
          <h3 className="tour-step-title">{step.title}</h3>

          <div className="tour-preview-stage">{step.preview}</div>

          <p className="tour-step-summary">{step.summary}</p>
          <p className="tour-step-tip">{step.whenToUse}</p>
        </div>

        <div className="tour-nav-row">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isFirst}
            onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Précédent
          </button>

          {isLast ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onClose}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              C’est compris !
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                setStepIndex((prev) =>
                  Math.min(TOUR_STEPS.length - 1, prev + 1),
                )
              }
            >
              Suivant
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  )
}
