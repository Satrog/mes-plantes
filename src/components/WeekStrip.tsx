import { ChevronRight, MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getArtworkKeyForPlant } from '../data/careGuides'
import type { Plant } from '../types/models'
import { addDays, formatShortDate, formatShortWeekday } from '../utils/dates'
import { PlantAvatar } from './PlantAvatar'

interface WeekStripProps {
  activePlants: Plant[]
  today: string
  photoUrls: Record<string, string>
  onSelectPlant: (plant: Plant) => void
}

interface DayBucket {
  isoDate: string
  offset: number
  isToday: boolean
  weekdayLabel: string
  dayNumber: number
  longLabel: string
  plants: Plant[]
}

export function WeekStrip({
  activePlants,
  today,
  photoUrls,
  onSelectPlant,
}: WeekStripProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const days = useMemo<DayBucket[]>(() => {
    const dueForToday = activePlants
      .filter((p) => !p.nextCheckDate || p.nextCheckDate <= today)
      .sort((a, b) => {
        if (!a.nextCheckDate && b.nextCheckDate) return -1
        if (a.nextCheckDate && !b.nextCheckDate) return 1
        if (a.nextCheckDate && b.nextCheckDate) {
          const cmp = a.nextCheckDate.localeCompare(b.nextCheckDate)
          if (cmp !== 0) return cmp
        }
        return a.name.localeCompare(b.name, 'fr')
      })

    const byDate = new Map<string, Plant[]>()
    for (const plant of activePlants) {
      if (plant.nextCheckDate && plant.nextCheckDate > today) {
        const list = byDate.get(plant.nextCheckDate)
        if (list) {
          list.push(plant)
        } else {
          byDate.set(plant.nextCheckDate, [plant])
        }
      }
    }
    for (const list of byDate.values()) {
      list.sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    }

    return Array.from({ length: 7 }, (_, offset) => {
      const isoDate = addDays(today, offset)
      const isToday = offset === 0
      const weekdayLabel = isToday ? 'Auj.' : formatShortWeekday(isoDate)
      const dayNumber = Number(isoDate.slice(8, 10))
      const longLabel = isToday
        ? `Aujourd’hui · ${formatShortDate(isoDate)}`
        : `${weekdayLabel} ${formatShortDate(isoDate)}`

      return {
        isoDate,
        offset,
        isToday,
        weekdayLabel,
        dayNumber,
        longLabel,
        plants: isToday ? dueForToday : (byDate.get(isoDate) ?? []),
      }
    })
  }, [activePlants, today])

  if (activePlants.length === 0) return null

  const selectedDay = selectedDate
    ? (days.find((d) => d.isoDate === selectedDate) ?? null)
    : null

  return (
    <section
      className="week-strip"
      aria-label="Aperçu des 7 prochains jours"
    >
      <div className="week-strip-grid" role="group" aria-label="Jours de la semaine">
        {days.map((day) => {
          const isSelected = selectedDate === day.isoDate
          const count = day.plants.length
          const countAria =
            count === 0
              ? 'aucune plante prévue'
              : `${count} plante${count > 1 ? 's' : ''} à vérifier`

          return (
            <button
              key={day.isoDate}
              type="button"
              className={`week-day-btn ${day.isToday ? 'is-today' : ''} ${
                count > 0 ? 'has-plants' : 'is-empty'
              } ${isSelected ? 'is-selected' : ''}`}
              aria-pressed={isSelected}
              aria-label={`${day.longLabel} — ${countAria}`}
              onClick={() =>
                setSelectedDate((prev) =>
                  prev === day.isoDate ? null : day.isoDate,
                )
              }
            >
              <span className="week-day-weekday">{day.weekdayLabel}</span>
              <span className="week-day-num">{day.dayNumber}</span>
              <span
                className={`week-day-badge ${
                  count === 0 ? 'empty' : day.isToday ? 'due' : 'scheduled'
                }`}
                aria-hidden="true"
              >
                {count > 0 ? count : '·'}
              </span>
            </button>
          )
        })}
      </div>

      {selectedDay ? (
        <div className="week-drawer" role="region" aria-label={`Détail du ${selectedDay.longLabel}`}>
          <div className="week-drawer-header">
            <span className="week-drawer-title">
              {selectedDay.longLabel}
              <span className="week-drawer-count">
                {selectedDay.plants.length > 0
                  ? `· ${selectedDay.plants.length} plante${selectedDay.plants.length > 1 ? 's' : ''}`
                  : '· Calme'}
              </span>
            </span>
            <button
              type="button"
              className="week-drawer-close"
              onClick={() => setSelectedDate(null)}
            >
              Tout voir
            </button>
          </div>

          {selectedDay.plants.length === 0 ? (
            <p className="week-drawer-empty">
              Aucune vérification prévue ce jour-là.
            </p>
          ) : (
            <div className="week-drawer-list">
              {selectedDay.plants.map((plant) => {
                const photoUrl = plant.photoId
                  ? (photoUrls[plant.photoId] ?? null)
                  : null
                const isOverdue =
                  selectedDay.isToday &&
                  Boolean(plant.nextCheckDate && plant.nextCheckDate < today)

                return (
                  <button
                    key={plant.id}
                    type="button"
                    className="week-drawer-item"
                    onClick={() => onSelectPlant(plant)}
                  >
                    <PlantAvatar
                      photoUrl={photoUrl}
                      name={plant.name}
                      artwork={getArtworkKeyForPlant(plant)}
                      size={32}
                    />
                    <span className="week-drawer-item-main">
                      <span className="week-drawer-item-name">{plant.name}</span>
                      <span className="week-drawer-item-meta">
                        <MapPin size={11} aria-hidden="true" />
                        <span>{plant.location || 'Pièce à définir'}</span>
                        {isOverdue ? (
                          <span className="week-drawer-tag-due">· En retard</span>
                        ) : null}
                        {plant.wateringMode === 'reservoir' ? (
                          <span className="week-drawer-tag-teal">· Réserve</span>
                        ) : null}
                      </span>
                    </span>
                    <ChevronRight
                      size={15}
                      className="week-drawer-chevron"
                      aria-hidden="true"
                    />
                  </button>
                )
              })}
            </div>
          )}
        </div>
      ) : null}
    </section>
  )
}
