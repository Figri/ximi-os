'use client'

import { useState } from 'react'
import { useLogs } from '@/hooks/use-logs'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatDuration, formatDurationText, toLocalDateString, CATEGORY_BG_COLORS } from '@/lib/types'
import { Plus, Trash2, Save, Search, X, CheckSquare, Square, Trash, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function TablePage() {
  const { logs, loading, createLog, updateLog, deleteLog, deleteLogs, deleteAllLogs } = useLogs()
  const [searchQuery, setSearchQuery] = useState('')
  const [editingCell, setEditingCell] = useState<{ id: string; field: string } | null>(null)
  const [editValue, setEditValue] = useState('')
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<'single' | 'batch' | 'all' | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [newLog, setNewLog] = useState<Partial<typeof logs[0]>>({
    date: toLocalDateString(),
    start_time: '09:00',
    end_time: '10:00',
    title: '',
    description: '',
    category: ['其它'],
    points_delta: 0,
    points_reason: '',
    mood_tags: [],
    intensity: '',
  })

  const filteredLogs = logs.filter(
    (log) =>
      !searchQuery ||
      log.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const isAllSelected = filteredLogs.length > 0 && filteredLogs.every((l) => selectedIds.has(l.record_id))

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredLogs.map((l) => l.record_id)))
    }
  }

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds)
    if (next.has(id)) {
      next.delete(id)
    } else {
      next.add(id)
    }
    setSelectedIds(next)
  }

  const handleBatchDelete = async () => {
    await deleteLogs(Array.from(selectedIds))
    setSelectedIds(new Set())
    setShowDeleteConfirm(null)
  }

  const handleDeleteAll = async () => {
    await deleteAllLogs()
    setSelectedIds(new Set())
    setShowDeleteConfirm(null)
  }

  const handleSingleDelete = async () => {
    if (!pendingDeleteId) return
    await deleteLog(pendingDeleteId)
    setPendingDeleteId(null)
    setShowDeleteConfirm(null)
  }

  const handleCellClick = (log: typeof logs[0], field: string, value: string) => {
    setEditingCell({ id: log.record_id, field })
    setEditValue(value)
  }

  const handleCellSave = async () => {
    if (!editingCell) return
    const { id, field } = editingCell

    let updateData: Partial<typeof logs[0]> = {}

    if (field === 'category') {
      updateData = { category: editValue.split(',').map((s) => s.trim()).filter(Boolean) }
    } else if (field === 'mood_tags') {
      updateData = { mood_tags: editValue.split(',').map((s) => s.trim()).filter(Boolean) }
    } else if (field === 'points_delta') {
      updateData = { points_delta: parseInt(editValue) || 0 }
    } else {
      updateData = { [field]: editValue }
    }

    await updateLog(id, updateData)
    setEditingCell(null)
  }

  const handleAddLog = async () => {
    await createLog(newLog)
    setShowAddDialog(false)
    setNewLog({
      date: toLocalDateString(),
      start_time: '09:00',
      end_time: '10:00',
      title: '',
      description: '',
      category: ['其它'],
      points_delta: 0,
      points_reason: '',
      mood_tags: [],
      intensity: '',
    })
  }

  const renderCell = (log: typeof logs[0], field: string, value: string) => {
    const isEditing = editingCell?.id === log.record_id && editingCell?.field === field

    if (isEditing) {
      return (
        <div className="flex items-center gap-1">
          <Input
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="h-7 text-xs py-0"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCellSave()
              if (e.key === 'Escape') setEditingCell(null)
            }}
          />
          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={handleCellSave}>
            <Save className="w-3 h-3" />
          </Button>
          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setEditingCell(null)}>
            <X className="w-3 h-3" />
          </Button>
        </div>
      )
    }

    if (field === 'category') {
      return (
        <div className="flex flex-wrap gap-1">
          {log.category?.map((cat) => (
            <Badge key={cat} variant="outline" className={`text-xs ${CATEGORY_BG_COLORS[cat] || ''}`}>
              {cat}
            </Badge>
          ))}
        </div>
      )
    }

    if (field === 'mood_tags') {
      return (
        <div className="flex flex-wrap gap-1">
          {log.mood_tags?.map((tag) => (
            <span key={tag} className="text-xs text-[#737373] bg-[#f5f2ee] px-1.5 py-0.5 rounded">
              {tag}
            </span>
          ))}
        </div>
      )
    }

    if (field === 'points_delta') {
      return (
        <span className={cn('font-medium', (log.points_delta || 0) >= 0 ? 'text-emerald-600' : 'text-red-500')}>
          {(log.points_delta || 0) > 0 ? '+' : ''}{log.points_delta || 0}
        </span>
      )
    }

    if (field === 'duration') {
      return <span className="text-xs text-[#737373]">{formatDurationText(formatDuration(log.start_time, log.end_time))}</span>
    }

    return <span className="text-sm text-[#1a1a1a]">{value}</span>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[#a8a29e]">加载中...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1a1a1a]">数据表格</h1>
          <p className="text-sm text-[#a8a29e] mt-1">直接编辑单元格，快速管理数据</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger>
              <Button className="bg-[#1a1a1a] hover:bg-[#333] rounded-xl">
                <Plus className="w-4 h-4 mr-1" />
                新增记录
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg rounded-2xl">
              <DialogHeader>
                <DialogTitle>新增记录</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">日期</Label>
                    <Input
                      type="date"
                      value={newLog.date}
                      onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                      className="rounded-xl"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">积分</Label>
                    <Input
                      type="number"
                      value={newLog.points_delta}
                      onChange={(e) => setNewLog({ ...newLog, points_delta: parseInt(e.target.value) || 0 })}
                      className="rounded-xl"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">开始时间</Label>
                    <Input
                      type="time"
                      value={newLog.start_time}
                      onChange={(e) => setNewLog({ ...newLog, start_time: e.target.value })}
                      className="rounded-xl"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">结束时间</Label>
                    <Input
                      type="time"
                      value={newLog.end_time}
                      onChange={(e) => setNewLog({ ...newLog, end_time: e.target.value })}
                      className="rounded-xl"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">标题</Label>
                  <Input
                    value={newLog.title}
                    onChange={(e) => setNewLog({ ...newLog, title: e.target.value })}
                    placeholder="记录标题"
                    className="rounded-xl"
                  />
                </div>
                <div>
                  <Label className="text-xs">分类（逗号分隔）</Label>
                  <Input
                    value={newLog.category?.join(', ')}
                    onChange={(e) => setNewLog({ ...newLog, category: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                    placeholder="工作, 日常"
                    className="rounded-xl"
                  />
                </div>
                <div>
                  <Label className="text-xs">描述</Label>
                  <Input
                    value={newLog.description}
                    onChange={(e) => setNewLog({ ...newLog, description: e.target.value })}
                    placeholder="记录描述"
                    className="rounded-xl"
                  />
                </div>
                <div>
                  <Label className="text-xs">情绪标签（逗号分隔）</Label>
                  <Input
                    value={newLog.mood_tags?.join(', ')}
                    onChange={(e) => setNewLog({ ...newLog, mood_tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                    placeholder="开心, 执行"
                    className="rounded-xl"
                  />
                </div>
                <Button onClick={handleAddLog} className="w-full bg-[#1a1a1a] hover:bg-[#333] rounded-xl">
                  保存记录
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search + Batch Actions Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a8a29e]" />
          <Input
            placeholder="搜索记录..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white border-[#e8e4df] rounded-xl"
          />
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 rounded-xl">
              <span className="text-sm text-red-600 font-medium">已选 {selectedIds.size} 条</span>
              <Button
                size="sm"
                variant="destructive"
                className="h-7 text-xs rounded-lg"
                onClick={() => setShowDeleteConfirm('batch')}
              >
                <Trash2 className="w-3 h-3 mr-1" />
                删除选中
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs text-[#a8a29e]"
                onClick={() => setSelectedIds(new Set())}
              >
                取消选择
              </Button>
            </div>
          )}

          <Button
            size="sm"
            variant="outline"
            className="text-xs rounded-xl border-[#e8e4df] text-red-500 hover:bg-red-50 hover:text-red-600"
            onClick={() => setShowDeleteConfirm('all')}
          >
            <Trash className="w-3.5 h-3.5 mr-1" />
            全部删除
          </Button>
        </div>
      </div>

      {/* Delete Confirm Dialog */}
      <Dialog open={!!showDeleteConfirm} onOpenChange={() => setShowDeleteConfirm(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              确认删除
            </DialogTitle>
          </DialogHeader>
          <div className="pt-2">
            {showDeleteConfirm === 'batch' && (
              <p className="text-sm text-[#737373]">
                确定要删除选中的 <span className="font-semibold text-red-500">{selectedIds.size}</span> 条记录吗？此操作不可撤销。
              </p>
            )}
            {showDeleteConfirm === 'all' && (
              <p className="text-sm text-[#737373]">
                确定要删除全部 <span className="font-semibold text-red-500">{logs.length}</span> 条记录吗？此操作不可撤销。
              </p>
            )}
            {showDeleteConfirm === 'single' && (
              <p className="text-sm text-[#737373]">
                确定要删除这条记录吗？此操作不可撤销。
              </p>
            )}
            <div className="flex gap-3 mt-4">
              <Button
                variant="outline"
                className="flex-1 rounded-xl"
                onClick={() => setShowDeleteConfirm(null)}
              >
                取消
              </Button>
              <Button
                variant="destructive"
                className="flex-1 rounded-xl"
                onClick={
                  showDeleteConfirm === 'single'
                    ? handleSingleDelete
                    : showDeleteConfirm === 'batch'
                      ? handleBatchDelete
                      : handleDeleteAll
                }
              >
                确认删除
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Table */}
      <Card className="w-full max-w-full bg-white border-0 shadow-sm rounded-2xl overflow-hidden">
        <ScrollArea className="w-full max-w-full">
          <div className="min-w-[950px]">
            <Table>
              <TableHeader>
                <TableRow className="border-[#e8e4df] hover:bg-transparent">
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[40px]">
                    <button onClick={toggleSelectAll} className="flex items-center justify-center">
                      {isAllSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#1a1a1a]" />
                      ) : (
                        <Square className="w-4 h-4 text-[#d6d3ce]" />
                      )}
                    </button>
                  </TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[100px]">日期</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[80px]">开始</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[80px]">结束</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[80px]">时长</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[180px]">标题</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[120px]">分类</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[70px]">积分</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[200px]">描述</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[120px]">情绪</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[60px]">强度</TableHead>
                  <TableHead className="text-xs text-[#a8a29e] font-medium w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow
                    key={log.record_id}
                    className={cn(
                      'border-[#e8e4df] hover:bg-[#FAF8F5]',
                      selectedIds.has(log.record_id) && 'bg-amber-50/60 hover:bg-amber-50'
                    )}
                  >
                    <TableCell className="w-[40px]">
                      <button onClick={() => toggleSelect(log.record_id)} className="flex items-center justify-center">
                        {selectedIds.has(log.record_id) ? (
                          <CheckSquare className="w-4 h-4 text-[#1a1a1a]" />
                        ) : (
                          <Square className="w-4 h-4 text-[#d6d3ce] hover:text-[#a8a29e]" />
                        )}
                      </button>
                    </TableCell>
                    <TableCell
                      className="cursor-pointer"
                      onClick={() => handleCellClick(log, 'date', log.date)}
                    >
                      {renderCell(log, 'date', log.date)}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer"
                      onClick={() => handleCellClick(log, 'start_time', log.start_time)}
                    >
                      {renderCell(log, 'start_time', log.start_time)}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer"
                      onClick={() => handleCellClick(log, 'end_time', log.end_time)}
                    >
                      {renderCell(log, 'end_time', log.end_time)}
                    </TableCell>
                    <TableCell>{renderCell(log, 'duration', '')}</TableCell>
                    <TableCell
                      className="cursor-pointer max-w-[180px] truncate"
                      onClick={() => handleCellClick(log, 'title', log.title)}
                    >
                      {renderCell(log, 'title', log.title)}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer"
                      onClick={() => handleCellClick(log, 'category', log.category?.join(', ') || '')}
                    >
                      {renderCell(log, 'category', '')}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer"
                      onClick={() => handleCellClick(log, 'points_delta', String(log.points_delta || 0))}
                    >
                      {renderCell(log, 'points_delta', '')}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer max-w-[200px] truncate"
                      onClick={() => handleCellClick(log, 'description', log.description || '')}
                    >
                      {renderCell(log, 'description', log.description || '')}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer"
                      onClick={() => handleCellClick(log, 'mood_tags', log.mood_tags?.join(', ') || '')}
                    >
                      {renderCell(log, 'mood_tags', '')}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer"
                      onClick={() => handleCellClick(log, 'intensity', log.intensity || '')}
                    >
                      {renderCell(log, 'intensity', log.intensity || '')}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`删除记录：${log.title}`}
                        className="h-7 w-7 text-red-400 hover:text-red-600 hover:bg-red-50"
                        onClick={() => {
                          setPendingDeleteId(log.record_id)
                          setShowDeleteConfirm('single')
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </ScrollArea>
      </Card>

      <p className="text-xs text-[#a8a29e]">
        提示：点击单元格可直接编辑，按 Enter 保存，按 Esc 取消。勾选左侧复选框可批量操作。
      </p>
    </div>
  )
}
