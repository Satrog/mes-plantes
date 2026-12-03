import { describe, expect, it } from 'vitest'
import {
  addDays,
  diffDays,
  formatCommitHourMinute,
  formatCommitShortDateTime,
  formatNextCheckLabel,
  formatRecapNextCheck,
  formatRelativePast,
  isValidIsoDate,
} from '../../src/utils/dates'

describe('dates utilities', () => {
  it('validates ISO calendar dates including leap years', () => {
    expect(isValidIsoDate('2024-02-29')).toBe(true)
    expect(isValidIsoDate('2025-02-29')).toBe(false)
    expect(isValidIsoDate('2026-04-31')).toBe(false)
    expect(isValidIsoDate('2026-13-01')).toBe(false)
    expect(isValidIsoDate('2026-4-5')).toBe(false)
    expect(isValidIsoDate(null)).toBe(false)
    expect(isValidIsoDate(12345)).toBe(false)
  })

  it('adds days and computes differences across year and Europe/Paris DST boundaries', () => {
    expect(addDays('2025-12-30', 5)).toBe('2026-01-04')
    expect(addDays('2026-01-04', -5)).toBe('2025-12-30')

    // Spring forward DST in Europe/Paris (2026-03-29)
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30')
    expect(diffDays('2026-03-28', '2026-03-30')).toBe(2)

    // Fall back DST in Europe/Paris (2026-10-25)
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26')
    expect(diffDays('2026-10-24', '2026-10-26')).toBe(2)
  })

  it('formats relative past dates accurately', () => {
    expect(formatRelativePast('2026-05-10', '2026-05-10')).toBe('aujourd’hui')
    expect(formatRelativePast('2026-05-09', '2026-05-10')).toBe('hier')
    expect(formatRelativePast('2026-05-07', '2026-05-10')).toContain('il y a 3 j')
  })

  it('formats next check urgency labels and recaps', () => {
    expect(formatNextCheckLabel(null, '2026-05-10')).toEqual({
      label: 'À vérifier',
      isDue: true,
      urgency: 'due',
    })
    expect(formatNextCheckLabel('2026-05-08', '2026-05-10')).toMatchObject({
      isDue: true,
      urgency: 'due',
    })
    expect(formatNextCheckLabel('2026-05-10', '2026-05-10')).toEqual({
      label: 'À vérifier aujourd’hui',
      isDue: true,
      urgency: 'today',
    })
    expect(formatNextCheckLabel('2026-05-11', '2026-05-10')).toEqual({
      label: 'Demain',
      isDue: false,
      urgency: 'soon',
    })
    expect(formatNextCheckLabel('2026-05-13', '2026-05-10')).toMatchObject({
      isDue: false,
      urgency: 'soon',
    })
    expect(formatNextCheckLabel('2026-05-20', '2026-05-10')).toMatchObject({
      isDue: false,
      urgency: 'later',
    })

    expect(formatRecapNextCheck(null, '2026-05-10')).toBe('À vérifier')
    expect(formatRecapNextCheck('2026-05-10', '2026-05-10')).toBe('Aujourd’hui')
    expect(formatRecapNextCheck('2026-05-11', '2026-05-10')).toBe('Demain')
    expect(formatRecapNextCheck('2026-05-09', '2026-05-10')).toContain(
      'À vérifier',
    )
  })

  it('formats commit timestamps in Europe/Paris and rejects invalid timestamps', () => {
    expect(formatCommitHourMinute('not-a-date')).toBe('')
    expect(formatCommitShortDateTime('not-a-date')).toBe('')
    expect(formatCommitHourMinute('2026-06-15T12:30:00Z')).toBe('14h30')
    expect(formatCommitShortDateTime('2026-06-15T12:30:00Z')).toContain('14h30')
  })
})
