import type { Component } from 'vue'

export type DashboardView = 'overview' | 'sessions' | 'places' | 'npcs' | 'players'

export interface DashboardNavigationItem {
  label: string
  description: string
  value: DashboardView
  icon: Component
}

export interface InventoryItem {
  id: string
  name: string
  slots: number
  durability: number
}

export type InventoryItemData = Omit<InventoryItem, 'id'>

export interface PlayerCharacter {
  id: string
  name: string
  playerName: string
  people: string
  homeland: string
  age: string
  eyes: string
  hair: string
  familyTrade: string
  belief: string
  notes: string
  heritage: string
  maxHp: number
  experienceTotal: number
  experienceSpent: number
  traits: string[]
  masteredWeapons: string
  inventory: InventoryItem[]
  wearing: string
  armor: number
  health: boolean[]
  weaponProficiencies: { light: boolean; heavy: boolean; ranged: boolean }
  equippedWeapons: Array<{ name: string; category: 'Light' | 'Heavy' | 'Ranged' }>
  imageUrl: string
  initials: string
}

export interface NewCharacterData {
  name: string
  playerName: string
  people: string
  homeland: string
  age: string
  heritage: string
  currentHp: number
  imageUrl: string
}

export interface Npc {
  id: string
  name: string
  role: string
  location: string
  status: 'Ally' | 'Neutral' | 'Threat'
  summary: string
  imageUrl: string
  initials: string
}

// The initials are derived from the name, so they are not part of the data to save.
export type NewNpcData = Omit<Npc, 'id' | 'initials'>

export interface Place {
  id: string
  name: string
  region: string
  description: string
  status: 'Explored' | 'In progress' | 'Unvisited'
  imageUrl: string
}

export type NewPlaceData = Omit<Place, 'id'>

export type PlaceStatus = Place['status']

export interface PartyMember {
  id: string
  name: string
  role: string
  hp: number
  maxHp: number
  imageUrl: string
  initials: string
}

export interface CampaignOverview {
  sessions: { total: number; recent: number; activeTitle?: string }
  places: { total: number; recent: number; explored: number }
  npcs: { total: number; recent: number; allies: number; threats: number }
  // Null when there are no characters to average.
  partyHealthPercent: number | null
  party: PartyMember[]
}
