import { describe, expect, it } from 'vitest'
import { formatDuration, formatDurationText, generateRecordId, toLocalDateString } from '@/lib/types'

describe('duration helpers', () => {
  it('calculates a same-day duration', () => {
    expect(formatDuration('09:15', '10:45')).toBe(90)
  })

  it('normalizes a duration that crosses midnight', () => {
    expect(formatDuration('23:30', '00:30')).toBe(60)
  })

  it('formats hours and minutes', () => {
    expect(formatDurationText(125)).toBe('2小时5分钟')
  })

  it('returns zero for invalid imported times', () => {
    expect(formatDuration('25:00', '10:00')).toBe(0)
    expect(formatDurationText(Number.NaN)).toBe('0分钟')
  })
})

describe('local dates', () => {
  it('formats dates without converting through UTC', () => {
    expect(toLocalDateString(new Date(2026, 6, 13, 0, 30))).toBe('2026-07-13')
  })
})

describe('record IDs', () => {
  it('creates unique-looking IDs with the expected prefix', () => {
    const first = generateRecordId()
    const second = generateRecordId()

    expect(first).toMatch(/^rec_\d+_[a-z0-9]+$/)
    expect(second).not.toBe(first)
  })
})
