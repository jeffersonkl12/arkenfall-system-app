import { supabase } from '@boot/supabase.boot'
import type { NewPlaceData, Place } from '@typings/dashboard.types'
import type { Tables, TablesInsert } from '@typings/database.types'

function toPlace(row: Tables<'places'>): Place {
  return {
    id: row.id,
    name: row.name,
    region: row.region,
    description: row.description,
    status: row.status,
    imageUrl: row.image_url ?? '',
  }
}

function toPlaceRow(data: NewPlaceData): TablesInsert<'places'> {
  return {
    name: data.name,
    region: data.region,
    description: data.description,
    status: data.status,
    image_url: data.imageUrl || null,
  }
}

export async function fetchPlaces(): Promise<Place[]> {
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data.map(toPlace)
}

export async function createPlace(data: NewPlaceData): Promise<void> {
  const { error } = await supabase.from('places').insert(toPlaceRow(data))
  if (error) throw error
}

export async function updatePlace(id: string, data: NewPlaceData): Promise<void> {
  const { error } = await supabase.from('places').update(toPlaceRow(data)).eq('id', id)
  if (error) throw error
}

export async function deletePlace(id: string): Promise<void> {
  const { error } = await supabase.from('places').delete().eq('id', id)
  if (error) throw error
}
