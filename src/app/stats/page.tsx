'use client'

import { useState, useMemo } from 'react'
import { useLogs } from '@/hooks/use-logs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { formatDuration, CATEGORY_COLORS } from '@/lib/types'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts'
import { format, subDays, parseISO, startOfDay } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { TrendingUp, Clock, Smile, BarChart3 } from 'lucide-react'

type TimeRange = '7' | '30' | 'all'

export default function StatsPage() {
  const { logs, loading } = useLogs()
  const [timeRange, setTimeRange] = useState<TimeRange>('7')

  const filteredLogs = useMemo(() => {
    if (timeRange === 'all') return logs
    const days = parseInt(timeRange)
    const cutoff = format(subDays(new Date(), days), 'yyyy-MM-dd')
    return logs.filter((l) => l.date >= cutoff)
  }, [logs, timeRange])

  // Points stats
  const totalPoints = filteredLogs.reduce((sum, l) => sum + (l.points_delta || 0), 0)

  // Daily points trend
  const dailyPoints = useMemo(() => {
    const days = timeRange === 'all' ? 30 : parseInt(timeRange)
    return Array.from({ length: days }, (_, i) => {
      const date = format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd')
      const dayLogs = filteredLogs.filter((l) => l.date === date)
      const points = dayLogs.reduce((sum, l) => sum + (l.points_delta || 0), 0)
      return {
        date: format(subDays(new Date(), days - 1 - i), 'MM/dd'),
        points,
        count: dayLogs.length,
      }
    })
  }, [filteredLogs, timeRange])

  // Category duration stats
  const categoryStats = useMemo(() => {
    const stats: Record<string, number> = {}
    filteredLogs.forEach((log) => {
      log.category?.forEach((cat) => {
        const mins = formatDuration(log.start_time, log.end_time)
        stats[cat] = (stats[cat] || 0) + mins
      })
    })
    return Object.entries(stats)
      .map(([name, minutes]) => ({
        name,
        hours: Math.round((minutes / 60) * 10) / 10,
        color: CATEGORY_COLORS[name] || '#9CA3AF',
      }))
      .sort((a, b) => b.hours - a.hours)
  }, [filteredLogs])

  // Mood tags frequency
  const moodStats = useMemo(() => {
    const stats: Record<string, number> = {}
    filteredLogs.forEach((log) => {
      log.mood_tags?.forEach((tag) => {
        stats[tag] = (stats[tag] || 0) + 1
      })
    })
    return Object.entries(stats)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }, [filteredLogs])

  // Daily activity hours
  const dailyHours = useMemo(() => {
    const days = timeRange === 'all' ? 30 : parseInt(timeRange)
    return Array.from({ length: days }, (_, i) => {
      const date = format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd')
      const dayLogs = filteredLogs.filter((l) => l.date === date)
      const minutes = dayLogs.reduce((sum, l) => sum + formatDuration(l.start_time, l.end_time), 0)
      return {
        date: format(subDays(new Date(), days - 1 - i), 'MM/dd'),
        hours: Math.round((minutes / 60) * 10) / 10,
      }
    })
  }, [filteredLogs, timeRange])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[#a8a29e]">加载中...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#1a1a1a]">数据统计</h1>
          <p className="text-sm text-[#a8a29e] mt-1">查看积分、分类和情绪统计</p>
        </div>
        <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
          <TabsList className="bg-white border border-[#e8e4df] rounded-xl">
            <TabsTrigger value="7" className="rounded-lg data-[state=active]:bg-[#1a1a1a] data-[state=active]:text-white">
              最近7天
            </TabsTrigger>
            <TabsTrigger value="30" className="rounded-lg data-[state=active]:bg-[#1a1a1a] data-[state=active]:text-white">
              最近30天
            </TabsTrigger>
            <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-[#1a1a1a] data-[state=active]:text-white">
              全部
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-[#a8a29e]">累计积分</p>
                <p className="text-xl font-semibold text-[#1a1a1a]">{totalPoints}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-[#a8a29e]">记录总数</p>
                <p className="text-xl font-semibold text-[#1a1a1a]">{filteredLogs.length} 条</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-[#a8a29e]">总时长</p>
                <p className="text-xl font-semibold text-[#1a1a1a]">
                  {Math.round(filteredLogs.reduce((sum, l) => sum + formatDuration(l.start_time, l.end_time), 0) / 60 * 10) / 10} 小时
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center">
                <Smile className="w-5 h-5 text-pink-600" />
              </div>
              <div>
                <p className="text-xs text-[#a8a29e]">情绪标签</p>
                <p className="text-xl font-semibold text-[#1a1a1a]">{moodStats.length} 种</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Points Chart */}
      <Card className="bg-white border-0 shadow-sm rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium text-[#1a1a1a]">每日积分变化</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={dailyPoints}>
              <defs>
                <linearGradient id="statsPointsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1a1a1a" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#1a1a1a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0eeeb" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#a8a29e' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#a8a29e' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  fontSize: '13px',
                }}
              />
              <Area
                type="monotone"
                dataKey="points"
                stroke="#1a1a1a"
                strokeWidth={2}
                fill="url(#statsPointsGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Category Stats */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium text-[#1a1a1a]">分类时长统计</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryStats.length > 0 ? (
              <div className="space-y-3">
                {categoryStats.map((cat) => (
                  <div key={cat.name} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ background: cat.color }} />
                    <span className="text-sm text-[#1a1a1a] w-16">{cat.name}</span>
                    <div className="flex-1 h-2 bg-[#f5f2ee] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          background: cat.color,
                          width: `${Math.min((cat.hours / (categoryStats[0]?.hours || 1)) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm text-[#737373] w-16 text-right">{cat.hours}小时</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-[#a8a29e]">暂无分类数据</div>
            )}
          </CardContent>
        </Card>

        {/* Mood Stats */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium text-[#1a1a1a]">情绪标签统计</CardTitle>
          </CardHeader>
          <CardContent>
            {moodStats.length > 0 ? (
              <div className="space-y-3">
                {moodStats.map((mood) => (
                  <div key={mood.name} className="flex items-center gap-3">
                    <Badge variant="secondary" className="bg-[#f5f2ee] text-[#737373] w-16 justify-center">
                      {mood.name}
                    </Badge>
                    <div className="flex-1 h-2 bg-[#f5f2ee] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1a1a1a] transition-all"
                        style={{
                          width: `${Math.min((mood.count / (moodStats[0]?.count || 1)) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm text-[#737373] w-10 text-right">{mood.count}次</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-[#a8a29e]">暂无情绪标签数据</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Daily Hours */}
      <Card className="bg-white border-0 shadow-sm rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-medium text-[#1a1a1a]">每日活动时长</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dailyHours}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0eeeb" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#a8a29e' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#a8a29e' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  fontSize: '13px',
                }}
                formatter={(value) => [`${value}小时`, '时长']}
              />
              <Bar dataKey="hours" fill="#1a1a1a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
