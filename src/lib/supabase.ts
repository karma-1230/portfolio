import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { DEFAULT_CONTENT, type PortfolioContent } from '../data/portfolio'

type Database = {
  public: {
    Tables: {
      portfolio_content: {
        Row: { id: string; content: PortfolioContent; updated_at: string }
        Insert: { id: string; content: PortfolioContent; updated_at?: string }
        Update: { id?: string; content?: PortfolioContent; updated_at?: string }
        Relationships: []
      }
      portfolio_admins: {
        Row: { user_id: string }
        Insert: { user_id: string }
        Update: { user_id?: string }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

let client: SupabaseClient<Database> | null = null

export function getSupabaseClient(): SupabaseClient<Database> | null {
  const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = import.meta.env
  if (!VITE_SUPABASE_URL || !VITE_SUPABASE_ANON_KEY) return null

  if (!client) {
    client = createClient<Database>(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    })
  }
  return client
}

export async function fetchPublishedContent(): Promise<PortfolioContent> {
  const supabase = getSupabaseClient()
  if (!supabase) return DEFAULT_CONTENT

  const { data, error } = await supabase
    .from('portfolio_content')
    .select('content')
    .eq('id', 'site')
    .maybeSingle()

  if (error) throw new Error(`Could not load portfolio content: ${error.message}`)
  return data?.content ?? DEFAULT_CONTENT
}

export async function loadAdminContent(userId: string): Promise<PortfolioContent> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data: admin, error: adminError } = await supabase
    .from('portfolio_admins')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()

  if (adminError) throw new Error(`Could not verify admin access: ${adminError.message}`)
  if (!admin) throw new Error('This account is not authorized to edit the portfolio.')

  const { data, error } = await supabase
    .from('portfolio_content')
    .select('content')
    .eq('id', 'site')
    .maybeSingle()

  if (error) throw new Error(`Could not load portfolio content: ${error.message}`)
  return data?.content ?? DEFAULT_CONTENT
}

export async function savePortfolioContent(content: PortfolioContent): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error('Supabase is not configured.')

  const { error } = await supabase.from('portfolio_content').upsert({
    id: 'site',
    content,
    updated_at: new Date().toISOString(),
  })

  if (error) throw new Error(`Could not save portfolio content: ${error.message}`)
}
