import { supabase } from '@boot/supabase.boot'
import type { Tables } from '@typings/database.types'
import type { CampaignSession, NewSessionData } from '@typings/session.types'

function toCampaignSession(row: Tables<'sessions'>): CampaignSession {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
  }
}

export async function fetchSessions(): Promise<CampaignSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data.map(toCampaignSession)
}

// The database completes the previously active session when a new one is created.
export async function createSession(data: NewSessionData): Promise<void> {
  const { error } = await supabase.from('sessions').insert(data)
  if (error) throw error
}

export async function updateSession(id: string, data: NewSessionData): Promise<void> {
  const { error } = await supabase.from('sessions').update(data).eq('id', id)
  if (error) throw error
}

export async function deleteSession(id: string): Promise<void> {
  const { error } = await supabase.from('sessions').delete().eq('id', id)
  if (error) throw error
}
