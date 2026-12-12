import {
  CalendarDays,
  ChevronDown,
  Leaf,
  Snowflake,
  Sun,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  getDailyRoutineItems,
  getIsoWeekKey,
  getSeasonalRoutineItems,
  getSeasonMode,
  getWeeklyRoutineItems,
  loadWeeklyCompletedIds,
  subscribeWeeklyChecklist,
  toggleWeeklyTaskId,
} from '../data/careRoutines'
import type { Plant } from '../types/models'
import { getTodayParis } from '../utils/dates'

interface CareRhythmChecklistProps {
  plants: Plant[]
  variant?: 'full' | 'compact'
  today?: string
}

type RhythmTab = 'daily' | 'weekly' | 'seasonal'

export function CareRhythmChecklist({
  plants,
  variant = 'full',
  today,
}: CareRhythmChecklistProps) {
  const effectiveToday = today ?? getTodayParis()
  const currentWeekKey = getIsoWeekKey(effectiveToday)
  const [activeTab, setActiveTab] = useState<RhythmTab>('weekly')
  const [expanded, setExpanded] = useState(false)
  const [weeklyState, setWeeklyState] = useState<{
    weekKey: string
    ids: string[]
  }>(() => ({
    weekKey: currentWeekKey,
    ids: loadWeeklyCompletedIds(effectiveToday),
  }))

  useEffect(() => {
    return subscribeWeeklyChecklist(() => {
      setWeeklyState({
        weekKey: getIsoWeekKey(effectiveToday),
        ids: loadWeeklyCompletedIds(effectiveToday),
      })
    })
  }, [effectiveToday])

  const completedIds =
    weeklyState.weekKey === currentWeekKey
      ? weeklyState.ids
      : loadWeeklyCompletedIds(effectiveToday)

  const season = useMemo(() => getSeasonMode(effectiveToday), [effectiveToday])
  const dailyItems = useMemo(() => getDailyRoutineItems(plants), [plants])
  const weeklyItems = useMemo(() => getWeeklyRoutineItems(plants), [plants])
  const seasonalItems = useMemo(
    () => getSeasonalRoutineItems(plants, effectiveToday),
    [plants, effectiveToday],
  )

  const completedCount = useMemo(
    () => weeklyItems.filter((item) => completedIds.includes(item.id)).length,
    [weeklyItems, completedIds],
  )
  const weeklyAllDone =
    weeklyItems.length > 0 && completedCount === weeklyItems.length

  const handleToggleWeekly = (taskId: string) => {
    const nextIds = toggleWeeklyTaskId(taskId, completedIds, effectiveToday)
    setWeeklyState({ weekKey: currentWeekKey, ids: nextIds })
  }

  const renderTabsAndBody = () => (
    <div className="rhythm-panel-body">
      <div
        className="segmented rhythm-segmented"
        role="tablist"
        aria-label="Rythmes d’entretien"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'daily'}
          className={`segmented-btn ${activeTab === 'daily' ? 'active' : ''}`}
          onClick={() => setActiveTab('daily')}
        >
          Quotidien
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'weekly'}
          className={`segmented-btn ${activeTab === 'weekly' ? 'active' : ''}`}
          onClick={() => setActiveTab('weekly')}
        >
          Hebdo ({completedCount}/{weeklyItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'seasonal'}
          className={`segmented-btn ${activeTab === 'seasonal' ? 'active' : ''}`}
          onClick={() => setActiveTab('seasonal')}
        >
          Saisonnier
        </button>
      </div>

      {activeTab === 'daily' ? (
        <ul className="rhythm-task-list">
          {dailyItems.map((item) => (
            <li key={item.id} className="rhythm-static-item">
              <span className="rhythm-static-dot" aria-hidden="true" />
              <div className="rhythm-item-text">
                <strong>{item.title}</strong>
                <span>{item.hint}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : activeTab === 'weekly' ? (
        <div className="rhythm-check-list">
          {weeklyItems.map((item) => {
            const checked = completedIds.includes(item.id)
            return (
              <label
                key={item.id}
                className={`rhythm-check-item ${checked ? 'done' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleToggleWeekly(item.id)}
                />
                <span className="rhythm-item-text">
                  <strong>{item.title}</strong>
                  <span>{item.hint}</span>
                </span>
              </label>
            )
          })}
        </div>
      ) : (
        <div className="rhythm-seasonal-wrap">
          <div className={`rhythm-season-banner ${season.mode}`}>
            {season.mode === 'growth' ? (
              <Sun size={15} aria-hidden="true" />
            ) : (
              <Snowflake size={15} aria-hidden="true" />
            )}
            <div>
              <strong>{season.label}</strong>
              <p>{season.summary}</p>
            </div>
          </div>
          <ul className="rhythm-task-list">
            {seasonalItems.map((item) => (
              <li key={item.id} className="rhythm-static-item">
                <span className="rhythm-static-dot" aria-hidden="true" />
                <div className="rhythm-item-text">
                  <strong>{item.title}</strong>
                  <span>{item.hint}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )

  if (variant === 'compact') {
    return (
      <section
        className="rhythm-compact-shell"
        aria-label="Tour hebdomadaire et saison"
      >
        <button
          type="button"
          className="rhythm-compact-trigger"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <span className="rhythm-compact-main">
            <CalendarDays size={16} aria-hidden="true" />
            <span>
              Tour hebdo · {completedCount}/{weeklyItems.length} ·{' '}
              {season.shortLabel}
            </span>
            {weeklyAllDone ? (
              <span className="chip chip-green" style={{ marginLeft: 4 }}>
                <span className="btn-emoji" aria-hidden="true">
                  🎉
                </span>
                Complet
              </span>
            ) : null}
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={`rhythm-compact-chevron ${expanded ? 'rotated' : ''}`}
          />
        </button>

        {expanded ? (
          <div className="rhythm-compact-content">{renderTabsAndBody()}</div>
        ) : null}
      </section>
    )
  }

  return (
    <section
      className="rhythm-checklist-card"
      aria-label="Checklist des rythmes d’entretien"
    >
      <div className="rhythm-checklist-head">
        <div className="rhythm-checklist-title-wrap">
          <span className="guide-group-icon green" aria-hidden="true">
            <Leaf size={16} />
          </span>
          <div>
            <h3 className="guide-group-title">Rythmes d’entretien</h3>
            <p className="guide-group-sub">
              Tour hebdo mémorisé cette semaine · adapté à vos plantes
            </p>
          </div>
        </div>
        <span className={`rhythm-season-pill ${season.mode}`}>
          {season.mode === 'growth' ? (
            <Sun size={12} aria-hidden="true" />
          ) : (
            <Snowflake size={12} aria-hidden="true" />
          )}
          {season.shortLabel}
        </span>
      </div>

      {renderTabsAndBody()}
    </section>
  )
}
