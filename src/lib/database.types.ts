export interface Database {
  public: {
    Tables: {
      daily_logs: {
        Row: {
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
          user_id: string
        }
        Insert: {
          record_id?: string
          date: string
          start_time: string
          end_time: string
          title: string
          description?: string
          category?: string[]
          points_delta?: number
          points_reason?: string
          mood_tags?: string[]
          intensity?: string
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          record_id?: string
          date?: string
          start_time?: string
          end_time?: string
          title?: string
          description?: string
          category?: string[]
          points_delta?: number
          points_reason?: string
          mood_tags?: string[]
          intensity?: string
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
