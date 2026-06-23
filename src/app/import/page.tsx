'use client'

import { useState } from 'react'
import { useLogs } from '@/hooks/use-logs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { FileJson, Upload, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'

interface ImportResult {
  success: number
  failed: number
  errors: string[]
}

export default function ImportPage() {
  const { importLogs } = useLogs()
  const [jsonText, setJsonText] = useState('')
  const [result, setResult] = useState<ImportResult | null>(null)
  const [importing, setImporting] = useState(false)

  const handleImport = async () => {
    if (!jsonText.trim()) return

    setImporting(true)
    setResult(null)

    try {
      let data: any[]
      try {
        const parsed = JSON.parse(jsonText)
        data = Array.isArray(parsed) ? parsed : [parsed]
      } catch {
        // Try parsing line by line
        const lines = jsonText.split('\n').filter((l) => l.trim())
        data = lines.map((line) => JSON.parse(line))
      }

      const errors: string[] = []
      const validLogs: any[] = []

      data.forEach((item, index) => {
        if (!item.title) {
          errors.push(`第 ${index + 1} 条: 缺少标题`)
          return
        }
        if (!item.date) {
          errors.push(`第 ${index + 1} 条: 缺少日期`)
          return
        }
        validLogs.push(item)
      })

      if (validLogs.length > 0) {
        await importLogs(validLogs)
      }

      setResult({
        success: validLogs.length,
        failed: errors.length,
        errors,
      })
    } catch (err) {
      setResult({
        success: 0,
        failed: 1,
        errors: [err instanceof Error ? err.message : 'JSON解析失败，请检查格式'],
      })
    } finally {
      setImporting(false)
    }
  }

  const sampleJson = `[
  {
    "record_id": "rec_001",
    "date": "2024-01-15",
    "start_time": "09:00",
    "end_time": "12:00",
    "title": "完成项目文档",
    "description": "整理了API文档",
    "category": ["工作"],
    "points_delta": 10,
    "points_reason": "完成任务",
    "mood_tags": ["执行", "开心"],
    "intensity": "高"
  },
  {
    "record_id": "rec_002",
    "date": "2024-01-15",
    "start_time": "14:00",
    "end_time": "16:00",
    "title": "午休阅读",
    "description": "读了一章小说",
    "category": ["娱乐"],
    "points_delta": 5,
    "points_reason": "自我提升",
    "mood_tags": ["平静"],
    "intensity": "低"
  }
]`

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1a1a1a]">JSON导入</h1>
        <p className="text-sm text-[#a8a29e] mt-1">粘贴JSON数据，一键导入到数据库</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Import Area */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium text-[#1a1a1a] flex items-center gap-2">
                <FileJson className="w-4 h-4" />
                粘贴JSON数据
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder={`[\n  {\n    "date": "2024-01-15",\n    "start_time": "09:00",\n    "end_time": "12:00",\n    "title": "记录标题",\n    "category": ["工作"],\n    "points_delta": 10,\n    "mood_tags": ["开心"]\n  }\n]`}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                className="min-h-[320px] font-mono text-sm bg-[#FAF8F5] border-[#e8e4df] rounded-xl resize-none"
              />
              <Button
                onClick={handleImport}
                disabled={importing || !jsonText.trim()}
                className="w-full bg-[#1a1a1a] hover:bg-[#333] rounded-xl h-11"
              >
                <Upload className="w-4 h-4 mr-2" />
                {importing ? '导入中...' : '开始导入'}
              </Button>
            </CardContent>
          </Card>

          {/* Result */}
          {result && (
            <Card className="bg-white border-0 shadow-sm rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium text-[#1a1a1a]">导入结果</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm text-emerald-700">成功 {result.success} 条</span>
                  </div>
                  {result.failed > 0 && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-red-50 rounded-xl">
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-sm text-red-700">失败 {result.failed} 条</span>
                    </div>
                  )}
                </div>

                {result.errors.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-[#1a1a1a]">错误信息：</p>
                    {result.errors.map((err, i) => (
                      <Alert key={i} variant="destructive" className="bg-red-50 border-red-200 rounded-xl">
                        <AlertTriangle className="w-4 h-4" />
                        <AlertDescription className="text-sm">{err}</AlertDescription>
                      </Alert>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sample */}
        <div className="space-y-4">
          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium text-[#1a1a1a]">格式示例</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs font-mono bg-[#FAF8F5] p-4 rounded-xl overflow-auto text-[#737373]">
                {sampleJson}
              </pre>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium text-[#1a1a1a]">字段说明</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">date</span>
                  <span className="text-[#1a1a1a]">日期 (必填)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">title</span>
                  <span className="text-[#1a1a1a]">标题 (必填)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">start_time</span>
                  <span className="text-[#1a1a1a]">开始时间</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">end_time</span>
                  <span className="text-[#1a1a1a]">结束时间</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">category</span>
                  <span className="text-[#1a1a1a]">分类数组</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">points_delta</span>
                  <span className="text-[#1a1a1a]">积分变化</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">mood_tags</span>
                  <span className="text-[#1a1a1a]">情绪标签</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">intensity</span>
                  <span className="text-[#1a1a1a]">强度</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a8a29e]">description</span>
                  <span className="text-[#1a1a1a]">描述</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-[#e8e4df]">
                <p className="text-xs text-[#a8a29e] mb-2">支持的分类：</p>
                <div className="flex flex-wrap gap-1.5">
                  {['工作', '娱乐', '睡眠', '运动', '日常', '其它'].map((cat) => (
                    <Badge key={cat} variant="outline" className="text-xs">
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
