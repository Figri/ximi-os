'use client'

import { useLogs } from '@/hooks/use-logs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDuration, formatDurationText, CATEGORY_COLORS, CATEGORY_BG_COLORS } from '@/lib/types'
import { TrendingUp, Clock, ListChecks, Wallet } from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { format, subDays, isSameDay, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export default function DashboardPage() {
  const { logs, loading } = useLogs()

  const today = new Date().toISOString().split('T')[0]
  const todayLogs = logs.filter((l) => l.date === today)

  const totalPoints = logs.reduce((sum, l) => sum + (l.points_delta || 0), 0)
  const todayPoints = todayLogs.reduce((sum, l) => sum + (l.points_delta || 0), 0)
  const todayCount = todayLogs.length
  const todayMinutes = todayLogs.reduce((sum, l) => sum + formatDuration(l.start_time, l.end_time), 0)

  // Points trend (last 14 days)
  const pointsTrend = Array.from({ length: 14 }, (_, i) => {
    const date = format(subDays(new Date(), 13 - i), 'yyyy-MM-dd')
    const dayLogs = logs.filter((l) => l.date === date)
    const points = dayLogs.reduce((sum, l) => sum + (l.points_delta || 0), 0)
    return {
      date: format(subDays(new Date(), 13 - i), 'MM/dd'),
      points,
    }
  })

  // Category distribution for today
  const categoryStats: Record<string, number> = {}
  todayLogs.forEach((log) => {
    log.category?.forEach((cat) => {
      const mins = formatDuration(log.start_time, log.end_time)
      categoryStats[cat] = (categoryStats[cat] || 0) + mins
    })
  })

  const categoryData = Object.entries(categoryStats).map(([name, value]) => ({
    name,
    value: Math.round(value / 60 * 10) / 10,
    color: CATEGORY_COLORS[name] || '#9CA3AF',
  }))

  // Recent logs
  const recentLogs = logs.slice(0, 10)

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
        <h1 className="text-2xl font-semibold text-[#1a1a1a]">今日概览</h1>
        <p className="text-sm text-[#a8a29e] mt-1">{format(new Date(), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-[#a8a29e]">西米币余额</p>
                <p className="text-xl font-semibold text-[#1a1a1a]">{totalPoints}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-[#a8a29e]">今日积分</p>
                <p className={`text-xl font-semibold ${todayPoints >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {todayPoints > 0 ? '+' : ''}{todayPoints}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <ListChecks className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-[#a8a29e]">今日记录</p>
                <p className="text-xl font-semibold text-[#1a1a1a]">{todayCount} 条</p>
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
                <p className="text-xs text-[#a8a29e]">今日时长</p>
                <p className="text-xl font-semibold text-[#1a1a1a]">{formatDurationText(todayMinutes)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Points Trend */}
        <Card className="lg:col-span-2 bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium text-[#1a1a1a]">积分变化曲线</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={pointsTrend}>
                <defs>
                  <linearGradient id="pointsGradient" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#pointsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Pie */}
        <Card className="bg-white border-0 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium text-[#1a1a1a]">今日分类占比</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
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
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 mt-2 justify-center">
                  {categoryData.map((cat) => (
                    <div key={cat.name} className="flex items-center gap-1.5 text-xs">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: cat.color }} />
                      <span className="text-[#737373]">{cat.name}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-[180px] text-sm text-[#a8a29e]">
                今日暂无分类数据
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Logs */}
      <Card className="bg-white border-0 shadow-sm rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium text-[#1a1a1a]">最近记录</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentLogs.length > 0 ? (
              recentLogs.map((log) => (
                <div
                  key={log.record_id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F5] hover:bg-[#f5f2ee] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-xs text-[#a8a29e] w-14">{log.start_time}</div>
                    <div>
                      <p className="text-sm font-medium text-[#1a1a1a]">{log.title}</p>
                      <div className="flex gap-1 mt-1">
                        {log.category?.map((cat) => (
                          <Badge key={cat} variant="outline" className={`text-xs ${CATEGORY_BG_COLORS[cat] || 'bg-gray-50 text-gray-700'}`}>
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-medium ${(log.points_delta || 0) >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {(log.points_delta || 0) > 0 ? '+' : ''}{log.points_delta || 0}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-sm text-[#a8a29e]">暂无记录</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
