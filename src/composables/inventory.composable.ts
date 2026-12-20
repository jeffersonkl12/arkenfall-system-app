import {
  INVENTORY_MAX_SLOTS,
  ITEM_MAX_DURABILITY,
  ITEM_MIN_DURABILITY,
} from '@constants/inventory.constants'
import {
  buildSlotMap,
  canFitItem,
  countUsedSlots,
  createInventoryItem,
  deleteInventoryItem,
  fetchInventory,
  updateInventoryItem,
} from '@services/inventory.service'
import { useCharacterStore } from '@stores/character.store'
import type { InventoryItem, InventoryItemData } from '@typings/dashboard.types'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

export function useInventory() {
  const { selectedCharacter } = storeToRefs(useCharacterStore())

  const items = computed(() => selectedCharacter.value?.inventory ?? [])
  const usedSlots = computed(() => countUsedSlots(items.value))
  const freeSlots = computed(() => INVENTORY_MAX_SLOTS - usedSlots.value)
  const slotMap = computed(() => buildSlotMap(items.value))

  function availableSlotsFor(itemId?: string): number {
    const item = items.value.find((current) => current.id === itemId)
    return freeSlots.value + (item?.slots ?? 0)
  }

  // Reloads only the inventory, so edits not saved yet on the sheet are kept.
  async function refreshInventory(characterId: string): Promise<void> {
    const inventory = await fetchInventory(characterId)
    const character = selectedCharacter.value
    if (character?.id === characterId) character.inventory = inventory
  }

  async function addItem(data: InventoryItemData): Promise<boolean> {
    const character = selectedCharacter.value
    if (!character || !canFitItem(character.inventory, data.slots)) return false

    await createInventoryItem(character.id, data)
    await refreshInventory(character.id)
    return true
  }

  async function updateItem(itemId: string, data: InventoryItemData): Promise<boolean> {
    const character = selectedCharacter.value
    if (!character || !canFitItem(character.inventory, data.slots, itemId)) return false

    await updateInventoryItem(itemId, data)
    await refreshInventory(character.id)
    return true
  }

  async function removeItem(itemId: string): Promise<void> {
    const character = selectedCharacter.value
    if (!character) return

    await deleteInventoryItem(itemId)
    await refreshInventory(character.id)
  }

  async function wearItem(item: InventoryItem): Promise<void> {
    const character = selectedCharacter.value
    if (!character) return

    const durability = Math.max(
      ITEM_MIN_DURABILITY,
      Math.min(ITEM_MAX_DURABILITY, item.durability - 1),
    )
    await updateInventoryItem(item.id, { name: item.name, slots: item.slots, durability })
    await refreshInventory(character.id)
  }

  return {
    addItem,
    availableSlotsFor,
    freeSlots,
    items,
    removeItem,
    selectedCharacter,
    slotMap,
    updateItem,
    usedSlots,
    wearItem,
  }
}
