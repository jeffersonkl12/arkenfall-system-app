import { supabase } from '@boot/supabase.boot'
import type { NewNpcData, Npc } from '@typings/dashboard.types'
import type { Tables, TablesInsert } from '@typings/database.types'
import { createInitials } from '@utils/text.utils'

function toNpc(row: Tables<'npcs'>): Npc {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    location: row.location,
    status: row.status,
    summary: row.summary,
    imageUrl: row.image_url ?? '',
    initials: createInitials(row.name),
  }
}

function toNpcRow(data: NewNpcData): TablesInsert<'npcs'> {
  return {
    name: data.name,
    role: data.role,
    location: data.location,
    status: data.status,
    summary: data.summary,
    image_url: data.imageUrl || null,
  }
}

export async function fetchNpcs(): Promise<Npc[]> {
  const { data, error } = await supabase
    .from('npcs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data.map(toNpc)
}

export async function createNpc(data: NewNpcData): Promise<void> {
  const { error } = await supabase.from('npcs').insert(toNpcRow(data))
  if (error) throw error
}
