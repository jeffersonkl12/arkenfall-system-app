import { supabase } from '@boot/supabase.boot'
import { MS_PER_DAY, RECENT_DAYS } from '@constants/dashboard.constants'
import type { CampaignOverview, PartyMember } from '@typings/dashboard.types'
import type { Tables } from '@typings/database.types'
import { createInitials } from '@utils/text.utils'

type PartyRow = Pick<
  Tables<'characters'>,
  'id' | 'name' | 'family_trade' | 'image_url' | 'current_hp' | 'max_hp'
>

function countRecent(rows: Array<{ created_at: string }>): number {
  const since = Date.now() - RECENT_DAYS * MS_PER_DAY
  return rows.filter((row) => new Date(row.created_at).getTime() >= since).length
}

function toPartyMember(row: PartyRow): PartyMember {
  return {
    id: row.id,
    name: row.name,
    role: row.family_trade,
    hp: row.current_hp,
    maxHp: row.max_hp,
    imageUrl: row.image_url ?? '',
    initials: createInitials(row.name),
  }
}

function calculatePartyHealthPercent(party: PartyMember[]): number | null {
  const totalMaxHp = party.reduce((total, member) => total + member.maxHp, 0)
  if (totalMaxHp === 0) return null

  const totalHp = party.reduce((total, member) => total + member.hp, 0)
  return Math.round((totalHp / totalMaxHp) * 100)
}

// The tables are small, so the counts are computed here from a few light queries.
export async function fetchOverview(): Promise<CampaignOverview> {
  const [sessions, places, npcs, characters] = await Promise.all([
    supabase.from('sessions').select('title, status, created_at'),
    supabase.from('places').select('status, created_at'),
    supabase.from('npcs').select('status, created_at'),
    supabase
      .from('characters')
      .select('id, name, family_trade, image_url, current_hp, max_hp')
      .order('name'),
  ])

  if (sessions.error) throw sessions.error
  if (places.error) throw places.error
  if (npcs.error) throw npcs.error
  if (characters.error) throw characters.error

  const party = characters.data.map(toPartyMember)

  return {
    sessions: {
      total: sessions.data.length,
      recent: countRecent(sessions.data),
      activeTitle: sessions.data.find((session) => session.status === 'active')?.title,
    },
    places: {
      total: places.data.length,
      recent: countRecent(places.data),
      explored: places.data.filter((place) => place.status === 'Explored').length,
    },
    npcs: {
      total: npcs.data.length,
      recent: countRecent(npcs.data),
      allies: npcs.data.filter((npc) => npc.status === 'Ally').length,
      threats: npcs.data.filter((npc) => npc.status === 'Threat').length,
    },
    partyHealthPercent: calculatePartyHealthPercent(party),
    party,
  }
}
