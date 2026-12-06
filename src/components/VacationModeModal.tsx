import {
  Check,
  CheckSquare,
  Copy,
  Droplets,
  Luggage,
  Share2,
  ShieldCheck,
  Square,
  Sun,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import type { Plant } from '../types/models'
import { copyToClipboard } from '../utils/clipboard'
import { addDays, formatShortDate, getTodayParis } from '../utils/dates'
import { buildVacationPlan, formatSitterBrief } from '../utils/vacationPlan'
import { BottomSheet } from './BottomSheet'
import { PlantAvatar } from './PlantAvatar'

interface VacationModeModalProps {
  open: boolean
  plants: Plant[]
  photoUrls: Record<string, string>
  today?: string
  onClose: () => void
  onNotify?: (message: string) => void
}

const DURATION_PRESETS = [3, 5, 7, 14] as const

export function VacationModeModal({
  open,
  plants,
  photoUrls,
  today: todayProp,
  onClose,
  onNotify,
}: VacationModeModalProps) {
  const today = todayProp ?? getTodayParis()
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(() => addDays(today, 7))
  const [checkedTips, setCheckedTips] = useState<Record<number, boolean>>({})
  const [copied, setCopied] = useState(false)

  const plan = useMemo(
    () => buildVacationPlan(plants, startDate, endDate, today),
    [plants, startDate, endDate, today],
  )

  const sitterBrief = useMemo(() => formatSitterBrief(plan), [plan])

  if (!open) return null

  const applyDurationPreset = (days: number) => {
    const baseStart = startDate >= today ? startDate : today
    setStartDate(baseStart)
    setEndDate(addDays(baseStart, days))
  }

  const handleCopyBrief = async () => {
    const ok = await copyToClipboard(sitterBrief)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
      onNotify?.('Fiche « Garde de plantes » copiée !')
    } else {
      onNotify?.('Impossible de copier automatiquement.')
    }
  }

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const handleNativeShare = async () => {
    if (!canNativeShare) return
    try {
      await navigator.share({
        title: 'Fiche Garde de plantes',
        text: sitterBrief,
      })
    } catch {
      // User cancelled share sheet
    }
  }

  return (
    <BottomSheet
      open={open}
      title="Mode Vacances & Garde"
      onClose={onClose}
      footer={
        <div className="vacation-footer-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void handleCopyBrief()}
          >
            {copied ? (
              <Check size={16} aria-hidden="true" />
            ) : (
              <Copy size={16} aria-hidden="true" />
            )}
            {copied ? 'Fiche copiée !' : 'Copier la fiche « Garde »'}
          </button>
          {canNativeShare ? (
            <button
              type="button"
              className="btn btn-secondary"
              aria-label="Partager la fiche Garde de plantes"
              onClick={() => void handleNativeShare()}
            >
              <Share2 size={16} aria-hidden="true" />
              Partager
            </button>
          ) : null}
        </div>
      }
    >
      <div className="vacation-shell">
        <div className="vacation-intro">
          <span className="vacation-intro-icon" aria-hidden="true">
            <Luggage size={18} />
          </span>
          <p className="vacation-intro-text">
            Indiquez vos dates d’absence pour préparer vos plantes avant de
            partir et générer une fiche claire pour la personne qui les garde.
          </p>
        </div>

        <div
          className="choice-row"
          role="group"
          aria-label="Durée d’absence rapide"
        >
          {DURATION_PRESETS.map((days) => {
            const active = plan.durationDays === days
            return (
              <button
                key={days}
                type="button"
                className={`choice-chip ${active ? 'active' : ''}`}
                aria-pressed={active}
                onClick={() => applyDurationPreset(days)}
              >
                {days} jours
              </button>
            )
          })}
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label className="label" htmlFor="vacation-start">
              Départ
            </label>
            <input
              id="vacation-start"
              type="date"
              className="input"
              value={startDate}
              min={today}
              onChange={(e) => {
                const next = e.target.value
                setStartDate(next)
                if (next >= endDate) {
                  setEndDate(addDays(next, 3))
                }
              }}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="vacation-end">
              Retour
            </label>
            <input
              id="vacation-end"
              type="date"
              className="input"
              value={endDate}
              min={addDays(startDate, 1)}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div className="vacation-kpi-row">
          <div className="vacation-kpi">
            <strong>{plan.waterBeforeLeaving.length}</strong>
            <span>Avant départ</span>
          </div>
          <div className="vacation-kpi is-warn">
            <strong>{plan.needsSitter.length}</strong>
            <span>À surveiller</span>
          </div>
          <div className="vacation-kpi is-calm">
            <strong>{plan.autonomous.length}</strong>
            <span>Autonomes</span>
          </div>
        </div>

        {plan.needsSitter.length > 0 ? (
          <section className="vacation-group" aria-label="À surveiller pendant l’absence">
            <h3 className="vacation-group-title">
              <Droplets size={15} aria-hidden="true" />
              À surveiller pendant l’absence ({plan.needsSitter.length})
            </h3>
            <div className="vacation-list">
              {plan.needsSitter.map((item) => (
                <div key={item.plant.id} className="vacation-plant-row">
                  <PlantAvatar
                    photoUrl={
                      item.plant.photoId
                        ? (photoUrls[item.plant.photoId] ?? null)
                        : null
                    }
                    name={item.plant.name}
                    artwork={getArtworkKeyForPlant(item.plant)}
                    size={40}
                  />
                  <div className="vacation-plant-body">
                    <div className="vacation-plant-head">
                      <strong>{item.plant.name}</strong>
                      {item.estimatedCheckDates.length > 0 ? (
                        <span className="chip chip-due">
                          {item.estimatedCheckDates
                            .slice(0, 2)
                            .map((d) => formatShortDate(d))
                            .join(' · ')}
                        </span>
                      ) : null}
                    </div>
                    <p className="vacation-plant-tip">{item.tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {plan.waterBeforeLeaving.length > 0 ? (
          <section className="vacation-group" aria-label="À vérifier avant le départ">
            <h3 className="vacation-group-title">
              <Sun size={15} aria-hidden="true" />
              À vérifier avant le départ ({plan.waterBeforeLeaving.length})
            </h3>
            <div className="vacation-list">
              {plan.waterBeforeLeaving.map((item) => (
                <div key={item.plant.id} className="vacation-plant-row">
                  <PlantAvatar
                    photoUrl={
                      item.plant.photoId
                        ? (photoUrls[item.plant.photoId] ?? null)
                        : null
                    }
                    name={item.plant.name}
                    artwork={getArtworkKeyForPlant(item.plant)}
                    size={40}
                  />
                  <div className="vacation-plant-body">
                    <strong>{item.plant.name}</strong>
                    <p className="vacation-plant-tip">{item.tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {plan.autonomous.length > 0 ? (
          <section className="vacation-group" aria-label="Plantes autonomes">
            <h3 className="vacation-group-title">
              <ShieldCheck size={15} aria-hidden="true" />
              Autonomes ({plan.autonomous.length})
            </h3>
            <div className="vacation-autonomous-chips">
              {plan.autonomous.map((item) => (
                <span key={item.plant.id} className="chip chip-green">
                  {item.plant.name}
                </span>
              ))}
            </div>
          </section>
        ) : null}

        <section className="vacation-group" aria-label="Checklist avant de partir">
          <h3 className="vacation-group-title">Checklist de départ</h3>
          <div className="vacation-checklist">
            {plan.checklist.map((tip, idx) => {
              const done = Boolean(checkedTips[idx])
              return (
                <button
                  key={tip}
                  type="button"
                  className={`vacation-check-item ${done ? 'is-done' : ''}`}
                  aria-pressed={done}
                  onClick={() =>
                    setCheckedTips((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                >
                  {done ? (
                    <CheckSquare size={17} aria-hidden="true" />
                  ) : (
                    <Square size={17} aria-hidden="true" />
                  )}
                  <span>{tip}</span>
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </BottomSheet>
  )
}
