'use client'

import { useState, useEffect, useCallback } from 'react'
import { getSupabase } from '@/lib/supabase'
import { DailyLog, generateRecordId, toLocalDateString } from '@/lib/types'
import type { Database } from '@/lib/database.types'

type LogInsert = Database['public']['Tables']['daily_logs']['Insert']
type LogUpdate = Database['public']['Tables']['daily_logs']['Update']

export function useLogs() {
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const { data, error } = await getSupabase()
        .from('daily_logs')
        .select('*')
        .order('date', { ascending: false })
        .order('start_time', { ascending: false })

      if (error) throw error
      setLogs((data as DailyLog[]) || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => void fetchLogs(), 0)
    return () => window.clearTimeout(timeoutId)
  }, [fetchLogs])

  const createLog = async (log: Partial<DailyLog>) => {
    const newLog = {
      record_id: generateRecordId(),
      date: log.date || toLocalDateString(),
      start_time: log.start_time || '09:00',
      end_time: log.end_time || '10:00',
      title: log.title || '未命名记录',
      description: log.description || '',
      category: log.category || ['其它'],
      points_delta: log.points_delta || 0,
      points_reason: log.points_reason || '',
      mood_tags: log.mood_tags || [],
      intensity: log.intensity || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await getSupabase().from('daily_logs').insert(newLog as LogInsert).select()
    if (error) throw error
    await fetchLogs()
    return data?.[0]
  }

  const updateLog = async (recordId: string, updates: Partial<DailyLog>) => {
    const { error } = await getSupabase()
      .from('daily_logs')
      .update({ ...updates, updated_at: new Date().toISOString() } as LogUpdate)
      .eq('record_id', recordId)

    if (error) throw error
    await fetchLogs()
  }

  const deleteLog = async (recordId: string) => {
    const { error } = await getSupabase().from('daily_logs').delete().eq('record_id', recordId)
    if (error) throw error
    await fetchLogs()
  }

  const deleteLogs = async (recordIds: string[]) => {
    if (recordIds.length === 0) return
    const { error } = await getSupabase().from('daily_logs').delete().in('record_id', recordIds)
    if (error) throw error
    await fetchLogs()
  }

  const deleteAllLogs = async () => {
    const { error } = await getSupabase().from('daily_logs').delete().neq('record_id', '___never___')
    if (error) throw error
    await fetchLogs()
  }

  const importLogs = async (logsToImport: Partial<DailyLog>[]) => {
    const newLogs = logsToImport.map((log) => ({
      record_id: log.record_id || generateRecordId(),
      date: log.date || toLocalDateString(),
      start_time: log.start_time || '09:00',
      end_time: log.end_time || '10:00',
      title: log.title || '未命名记录',
      description: log.description || '',
      category: Array.isArray(log.category) ? log.category : log.category ? [log.category] : ['其它'],
      points_delta: log.points_delta || 0,
      points_reason: log.points_reason || '',
      mood_tags: Array.isArray(log.mood_tags) ? log.mood_tags : log.mood_tags ? [log.mood_tags] : [],
      intensity: log.intensity || '',
      created_at: log.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }))

    const { data, error } = await getSupabase().from('daily_logs').insert(newLogs as LogInsert[]).select()
    if (error) throw error
    await fetchLogs()
    return data?.length || 0
  }

  return {
    logs,
    loading,
    error,
    fetchLogs,
    createLog,
    updateLog,
    deleteLog,
    deleteLogs,
    deleteAllLogs,
    importLogs,
  }
}
