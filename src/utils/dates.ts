export const PARIS_TIMEZONE = 'Europe/Paris'

const isoDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: PARIS_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const longHeaderFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: PARIS_TIMEZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const shortDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: PARIS_TIMEZONE,
  day: 'numeric',
  month: 'short',
})

const fullDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: PARIS_TIMEZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const shortWeekdayFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: PARIS_TIMEZONE,
  weekday: 'short',
})

/**
 * Returns today's YYYY-MM-DD date in Europe/Paris timezone.
 */
export function getTodayParis(): string {
  return isoDateFormatter.format(new Date())
}

/**
 * Parses a YYYY-MM-DD string into a UTC noon Date object to avoid DST shifts.
 */
function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0))
}

export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  )
}

export function addDays(isoDate: string, days: number): string {
  const dt = parseIsoDate(isoDate)
  dt.setUTCDate(dt.getUTCDate() + days)
  return isoDateFormatter.format(dt)
}

/**
 * Number of calendar days from dateA to dateB (positive if dateB is after dateA).
 */
export function diffDays(dateA: string, dateB: string): number {
  const a = parseIsoDate(dateA).getTime()
  const b = parseIsoDate(dateB).getTime()
  return Math.round((b - a) / 86400000)
}

export function formatHeaderDateParis(): string {
  const raw = longHeaderFormatter.format(new Date())
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

export function formatShortDate(isoDate: string): string {
  return shortDateFormatter.format(parseIsoDate(isoDate))
}

export function formatFullDate(isoDate: string): string {
  return fullDateFormatter.format(parseIsoDate(isoDate))
}

export function formatShortWeekday(isoDate: string): string {
  const raw = shortWeekdayFormatter
    .format(parseIsoDate(isoDate))
    .replace(/\.$/, '')
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

export function formatRelativePast(isoDate: string, today = getTodayParis()): string {
  const daysAgo = diffDays(isoDate, today)
  if (daysAgo === 0) return 'aujourd’hui'
  if (daysAgo === 1) return 'hier'
  if (daysAgo > 1) return `il y a ${daysAgo} j (${formatShortDate(isoDate)})`
  return `le ${formatShortDate(isoDate)}`
}

export function formatNextCheckLabel(
  nextCheckDate: string | null,
  today = getTodayParis(),
): { label: string; isDue: boolean; urgency: 'due' | 'today' | 'soon' | 'later' } {
  if (!nextCheckDate) {
    return { label: 'À vérifier', isDue: true, urgency: 'due' }
  }
  const delta = diffDays(today, nextCheckDate)
  if (delta < 0) {
    return {
      label: `À vérifier (prévu le ${formatShortDate(nextCheckDate)})`,
      isDue: true,
      urgency: 'due',
    }
  }
  if (delta === 0) {
    return { label: 'À vérifier aujourd’hui', isDue: true, urgency: 'today' }
  }
  if (delta === 1) {
    return { label: 'Demain', isDue: false, urgency: 'soon' }
  }
  if (delta <= 3) {
    return {
      label: `Dans ${delta} jours (${formatShortDate(nextCheckDate)})`,
      isDue: false,
      urgency: 'soon',
    }
  }
  return {
    label: `Le ${formatShortDate(nextCheckDate)} (dans ${delta} j)`,
    isDue: false,
    urgency: 'later',
  }
}

export function formatRecapNextCheck(
  nextCheckDate: string | null,
  today = getTodayParis(),
): string {
  if (!nextCheckDate) return 'À vérifier'
  const delta = diffDays(today, nextCheckDate)
  if (delta < 0) return `À vérifier (${formatShortDate(nextCheckDate)})`
  if (delta === 0) return 'Aujourd’hui'
  if (delta === 1) return 'Demain'
  return formatShortDate(nextCheckDate)
}

const commitTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: PARIS_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const commitShortDateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: PARIS_TIMEZONE,
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function formatCommitHourMinute(isoTimestamp: string): string {
  const dt = new Date(isoTimestamp)
  if (Number.isNaN(dt.getTime())) return ''
  return commitTimeFormatter.format(dt).replace(':', 'h')
}

export function formatCommitShortDateTime(isoTimestamp: string): string {
  const dt = new Date(isoTimestamp)
  if (Number.isNaN(dt.getTime())) return ''
  const parts = commitShortDateTimeFormatter.formatToParts(dt)
  const day = parts.find((p) => p.type === 'day')?.value ?? ''
  const month = parts.find((p) => p.type === 'month')?.value ?? ''
  const hour = parts.find((p) => p.type === 'hour')?.value ?? ''
  const minute = parts.find((p) => p.type === 'minute')?.value ?? ''
  return `${day} ${month} à ${hour}h${minute}`
}
