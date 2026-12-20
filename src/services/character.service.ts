import { supabase } from '@boot/supabase.boot'
import { EMPTY_WEAPON_NAME, EQUIPPED_WEAPON_SLOTS } from '@constants/dashboard.constants'
import type { InventoryItem, NewCharacterData, PlayerCharacter } from '@typings/dashboard.types'
import type { Tables, TablesInsert } from '@typings/database.types'
import { createInitials } from '@utils/text.utils'

type CharacterRow = Tables<'characters'> & { inventory_items: Tables<'inventory_items'>[] }

const CHARACTER_SELECT = '*, inventory_items(*)'

export function toInventoryItem(row: Tables<'inventory_items'>): InventoryItem {
  return { id: row.id, name: row.name, slots: row.slots, durability: row.durability }
}

// The database has no equipped weapons yet, so every sheet starts with empty slots.
function createEmptyWeaponSlots(): PlayerCharacter['equippedWeapons'] {
  return Array.from({ length: EQUIPPED_WEAPON_SLOTS }, () => ({
    name: EMPTY_WEAPON_NAME,
    category: 'Light' as const,
  }))
}

function toCharacter(row: CharacterRow): PlayerCharacter {
  return {
    id: row.id,
    name: row.name,
    playerName: row.player_name,
    people: row.people,
    homeland: row.homeland,
    age: row.age,
    eyes: row.eyes,
    hair: row.hair,
    familyTrade: row.family_trade,
    belief: row.belief,
    notes: row.notes,
    heritage: row.heritage,
    maxHp: row.max_hp,
    experienceTotal: row.experience_total,
    experienceSpent: row.experience_spent,
    traits: row.traits,
    masteredWeapons: row.mastered_weapons,
    inventory: row.inventory_items.map(toInventoryItem).sort(compareByName),
    wearing: row.wearing,
    armor: row.armor,
    health: Array.from({ length: row.max_hp }, (_, index) => index < row.current_hp),
    weaponProficiencies: {
      light: row.proficiency_light,
      heavy: row.proficiency_heavy,
      ranged: row.proficiency_ranged,
    },
    equippedWeapons: createEmptyWeaponSlots(),
    imageUrl: row.image_url ?? '',
    initials: createInitials(row.name),
  }
}

function compareByName(first: InventoryItem, second: InventoryItem): number {
  return first.name.localeCompare(second.name)
}

// Number inputs can hand back an empty string, which the integer columns would reject.
function toNonNegativeInteger(value: number): number {
  return Math.max(0, Math.trunc(Number(value) || 0))
}

function toCharacterRow(character: PlayerCharacter): TablesInsert<'characters'> {
  return {
    name: character.name,
    player_name: character.playerName,
    people: character.people,
    homeland: character.homeland,
    age: character.age,
    eyes: character.eyes,
    hair: character.hair,
    family_trade: character.familyTrade,
    belief: character.belief,
    notes: character.notes,
    heritage: character.heritage,
    max_hp: character.maxHp,
    current_hp: character.health.filter(Boolean).length,
    experience_total: toNonNegativeInteger(character.experienceTotal),
    experience_spent: toNonNegativeInteger(character.experienceSpent),
    traits: character.traits,
    mastered_weapons: character.masteredWeapons,
    wearing: character.wearing,
    armor: toNonNegativeInteger(character.armor),
    proficiency_light: character.weaponProficiencies.light,
    proficiency_heavy: character.weaponProficiencies.heavy,
    proficiency_ranged: character.weaponProficiencies.ranged,
    image_url: character.imageUrl || null,
  }
}

export async function fetchCharacters(): Promise<PlayerCharacter[]> {
  const { data, error } = await supabase.from('characters').select(CHARACTER_SELECT).order('name')

  if (error) throw error
  return data.map(toCharacter)
}

export async function fetchCharacter(id: string): Promise<PlayerCharacter> {
  const { data, error } = await supabase
    .from('characters')
    .select(CHARACTER_SELECT)
    .eq('id', id)
    .single()

  if (error) throw error
  return toCharacter(data)
}

export async function createCharacter(data: NewCharacterData): Promise<string> {
  const { data: created, error } = await supabase
    .from('characters')
    .insert({
      name: data.name,
      player_name: data.playerName,
      people: data.people,
      homeland: data.homeland,
      age: data.age,
      heritage: data.heritage,
      current_hp: data.currentHp,
      image_url: data.imageUrl || null,
    })
    .select('id')
    .single()

  if (error) throw error
  return created.id
}

export async function updateCharacter(character: PlayerCharacter): Promise<void> {
  const { error } = await supabase
    .from('characters')
    .update(toCharacterRow(character))
    .eq('id', character.id)

  if (error) throw error
}
