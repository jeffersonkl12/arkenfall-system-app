import { supabase } from '@boot/supabase.boot'
import { INVENTORY_MAX_SLOTS } from '@constants/inventory.constants'
import { toInventoryItem } from '@services/character.service'
import type { InventoryItem, InventoryItemData } from '@typings/dashboard.types'

export function countUsedSlots(items: InventoryItem[]): number {
  return items.reduce((total, item) => total + item.slots, 0)
}

export function canFitItem(items: InventoryItem[], slots: number, ignoredItemId?: string): boolean {
  const otherItems = items.filter((item) => item.id !== ignoredItemId)
  return countUsedSlots(otherItems) + slots <= INVENTORY_MAX_SLOTS
}

// Each entry is the id of the item occupying that slot, or null when it is free.
export function buildSlotMap(items: InventoryItem[]): Array<string | null> {
  const occupied = items.flatMap((item) => Array.from({ length: item.slots }, () => item.id))
  const free = Array.from(
    { length: Math.max(0, INVENTORY_MAX_SLOTS - occupied.length) },
    () => null,
  )
  return [...occupied, ...free]
}

export async function fetchInventory(characterId: string): Promise<InventoryItem[]> {
  const { data, error } = await supabase
    .from('inventory_items')
    .select('*')
    .eq('character_id', characterId)
    .order('name')

  if (error) throw error
  return data.map(toInventoryItem)
}

export async function createInventoryItem(
  characterId: string,
  data: InventoryItemData,
): Promise<void> {
  const { error } = await supabase
    .from('inventory_items')
    .insert({ ...data, character_id: characterId })

  if (error) throw error
}

export async function updateInventoryItem(id: string, data: InventoryItemData): Promise<void> {
  const { error } = await supabase.from('inventory_items').update(data).eq('id', id)
  if (error) throw error
}

export async function deleteInventoryItem(id: string): Promise<void> {
  const { error } = await supabase.from('inventory_items').delete().eq('id', id)
  if (error) throw error
}
