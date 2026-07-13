import { describe, expect, it } from 'vitest'
import { parseImportedLogs } from '@/lib/import-logs'

describe('parseImportedLogs', () => {
  it('accepts a JSON array', () => {
    const result = parseImportedLogs('[{"date":"2026-07-13","title":"Review"}]')

    expect(result.errors).toEqual([])
    expect(result.logs).toHaveLength(1)
  })

  it('accepts one JSON object per line', () => {
    const result = parseImportedLogs(
      '{"date":"2026-07-13","title":"First"}\n{"date":"2026-07-14","title":"Second"}',
    )

    expect(result.errors).toEqual([])
    expect(result.logs).toHaveLength(2)
  })

  it('rejects missing titles and invalid dates without discarding valid rows', () => {
    const result = parseImportedLogs(JSON.stringify([
      { date: '2026-07-13', title: 'Valid' },
      { date: '2026-07-13' },
      { date: '07/13/2026', title: 'Wrong date' },
    ]))

    expect(result.logs).toHaveLength(1)
    expect(result.errors).toHaveLength(2)
  })
})
