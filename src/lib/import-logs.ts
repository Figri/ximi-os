import type { DailyLog } from '@/lib/types'

export type ImportedLog = Partial<DailyLog> & Pick<DailyLog, 'date' | 'title'>

export interface ParsedImport {
  logs: ImportedLog[]
  errors: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseInput(input: string): unknown[] {
  try {
    const parsed: unknown = JSON.parse(input)
    return Array.isArray(parsed) ? parsed : [parsed]
  } catch {
    return input
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => JSON.parse(line) as unknown)
  }
}

export function parseImportedLogs(input: string): ParsedImport {
  const items = parseInput(input)
  const logs: ImportedLog[] = []
  const errors: string[] = []

  items.forEach((item, index) => {
    if (!isRecord(item)) {
      errors.push(`Item ${index + 1}: expected an object`)
      return
    }

    if (typeof item.title !== 'string' || !item.title.trim()) {
      errors.push(`Item ${index + 1}: missing title`)
      return
    }

    if (typeof item.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
      errors.push(`Item ${index + 1}: date must use YYYY-MM-DD`)
      return
    }

    logs.push(item as ImportedLog)
  })

  return { logs, errors }
}
