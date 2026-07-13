export interface DailyLog {
  record_id: string
  date: string
  start_time: string
  end_time: string
  title: string
  description: string
  category: string[]
  points_delta: number
  points_reason: string
  mood_tags: string[]
  intensity: string
  created_at: string
  updated_at: string
}

export type Category = '工作' | '娱乐' | '睡眠' | '运动' | '日常' | '其它'

export const CATEGORY_COLORS: Record<string, string> = {
  '工作': '#3B82F6',
  '娱乐': '#F97316',
  '睡眠': '#8B5CF6',
  '运动': '#22C55E',
  '日常': '#9CA3AF',
  '其它': '#6B7280',
}

export const CATEGORY_BG_COLORS: Record<string, string> = {
  '工作': 'bg-blue-50 text-blue-700 border-blue-200',
  '娱乐': 'bg-orange-50 text-orange-700 border-orange-200',
  '睡眠': 'bg-purple-50 text-purple-700 border-purple-200',
  '运动': 'bg-green-50 text-green-700 border-green-200',
  '日常': 'bg-gray-50 text-gray-700 border-gray-200',
  '其它': 'bg-slate-50 text-slate-700 border-slate-200',
}

export const MOOD_TAGS = ['开心', '烦躁', '低落', '恢复', '执行', '平静', '兴奋', '疲惫']

export function toLocalDateString(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDuration(start: string, end: string): number {
  const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/
  if (!timePattern.test(start) || !timePattern.test(end)) return 0
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const minutes = (eh * 60 + em) - (sh * 60 + sm)
  return minutes < 0 ? minutes + 24 * 60 : minutes
}

export function formatDurationText(minutes: number): string {
  if (!Number.isFinite(minutes)) return '0分钟'
  if (minutes < 0) minutes += 24 * 60
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}分钟`
  if (m === 0) return `${h}小时`
  return `${h}小时${m}分钟`
}

export function generateRecordId(): string {
  return `rec_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
}
