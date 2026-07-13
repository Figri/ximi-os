import { describe, expect, it } from 'vitest'
import { formatDuration, formatDurationText, generateRecordId } from '@/lib/types'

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
})

describe('record IDs', () => {
  it('creates unique-looking IDs with the expected prefix', () => {
    const first = generateRecordId()
    const second = generateRecordId()

    expect(first).toMatch(/^rec_\d+_[a-z0-9]+$/)
    expect(second).not.toBe(first)
  })
})
