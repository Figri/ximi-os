'use client'

import { useState, useMemo } from 'react'
import { useLogs } from '@/hooks/use-logs'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDuration, formatDurationText, CATEGORY_BG_COLORS } from '@/lib/types'
import { Search, Calendar, Tag, TrendingUp, MessageSquare, Zap } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'

const CATEGORIES = ['全部', '工作', '娱乐', '睡眠', '运动', '日常', '其它']

export default function TimelinePage() {
  const { logs, loading } = useLogs()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [selectedDate, setSelectedDate] = useState('')

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        !searchQuery ||
        log.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.mood_tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesCategory =
        selectedCategory === '全部' || log.category?.includes(selectedCategory)

      const matchesDate = !selectedDate || log.date === selectedDate

      return matchesSearch && matchesCategory && matchesDate
    })
  }, [logs, searchQuery, selectedCategory, selectedDate])

  // Group by date
  const groupedLogs = useMemo(() => {
    const groups: Record<string, typeof filteredLogs> = {}
    filteredLogs.forEach((log) => {
      if (!groups[log.date]) groups[log.date] = []
      groups[log.date].push(log)
    })
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))
  }, [filteredLogs])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[#a8a29e]">加载中...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1a1a1a]">时间线</h1>
        <p className="text-sm text-[#a8a29e] mt-1">按时间顺序查看所有记录</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a8a29e]" />
          <Input
            placeholder="搜索标题、描述、情绪标签..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white border-[#e8e4df] rounded-xl"
          />
        </div>
        <Select value={selectedCategory} onValueChange={(v) => setSelectedCategory(v || '全部')}>
          <SelectTrigger className="w-[140px] bg-white border-[#e8e4df] rounded-xl">
            <SelectValue placeholder="分类" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a8a29e] pointer-events-none" />
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="pl-9 bg-white border-[#e8e4df] rounded-xl w-[160px]"
          />
        </div>
        {(searchQuery || selectedCategory !== '全部' || selectedDate) && (
          <Button
            variant="ghost"
            onClick={() => {
              setSearchQuery('')
              setSelectedCategory('全部')
              setSelectedDate('')
            }}
            className="text-[#a8a29e]"
          >
            清除筛选
          </Button>
        )}
      </div>

      {/* Timeline */}
      <div className="space-y-6">
        {groupedLogs.length > 0 ? (
          groupedLogs.map(([date, dayLogs]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#1a1a1a] flex items-center justify-center">
                  <Calendar className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1a1a1a]">
                    {format(parseISO(date), 'MM月dd日', { locale: zhCN })}
                  </p>
                  <p className="text-xs text-[#a8a29e]">
                    {format(parseISO(date), 'EEEE', { locale: zhCN })} · {dayLogs.length}条记录
                  </p>
                </div>
              </div>

              <div className="space-y-3 ml-4 pl-8 border-l-2 border-[#e8e4df]">
                {dayLogs.map((log) => (
                  <Card
                    key={log.record_id}
                    className="bg-white border-0 shadow-sm rounded-2xl hover:shadow-md transition-shadow"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-medium text-[#a8a29e] bg-[#f5f2ee] px-2 py-0.5 rounded-md">
                              {log.start_time} - {log.end_time}
                            </span>
                            <span className="text-xs text-[#a8a29e]">
                              {formatDurationText(formatDuration(log.start_time, log.end_time))}
                            </span>
                          </div>

                          <h3 className="text-base font-medium text-[#1a1a1a] mb-1">
                            {log.title}
                          </h3>

                          {log.description && (
                            <p className="text-sm text-[#737373] mb-2 line-clamp-2">
                              {log.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2">
                            {log.category?.map((cat) => (
                              <Badge
                                key={cat}
                                variant="outline"
                                className={`text-xs ${CATEGORY_BG_COLORS[cat] || 'bg-gray-50 text-gray-700'}`}
                              >
                                <Tag className="w-3 h-3 mr-1" />
                                {cat}
                              </Badge>
                            ))}

                            {log.mood_tags?.map((tag) => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="text-xs bg-[#f5f2ee] text-[#737373]"
                              >
                                <MessageSquare className="w-3 h-3 mr-1" />
                                {tag}
                              </Badge>
                            ))}

                            {log.intensity && (
                              <Badge
                                variant="secondary"
                                className="text-xs bg-[#f5f2ee] text-[#737373]"
                              >
                                <Zap className="w-3 h-3 mr-1" />
                                {log.intensity}
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className={`text-lg font-semibold ${
                              (log.points_delta || 0) >= 0 ? 'text-emerald-600' : 'text-red-500'
                            }`}
                          >
                            {(log.points_delta || 0) > 0 ? '+' : ''}
                            {log.points_delta || 0}
                          </span>
                          {log.points_reason && (
                            <span className="text-xs text-[#a8a29e] max-w-[120px] text-right truncate">
                              {log.points_reason}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-[#f5f2ee] flex items-center justify-center mx-auto mb-4">
              <Search className="w-6 h-6 text-[#a8a29e]" />
            </div>
            <p className="text-sm text-[#a8a29e]">没有找到匹配的记录</p>
          </div>
        )}
      </div>
    </div>
  )
}
