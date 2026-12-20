import {
  BookOpen,
  CalendarDays,
  LayoutDashboard,
  MapPinned,
  NotebookPen,
  ScrollText,
  UsersRound,
} from '@lucide/vue'
import type { DashboardNavigationItem } from '@typings/dashboard.types'

export const dashboardNavigation: DashboardNavigationItem[] = [
  {
    label: 'Visão geral',
    description: 'Auditoria da campanha',
    value: 'overview',
    icon: LayoutDashboard,
  },
  {
    label: 'Sessões',
    description: 'Histórico e preparação',
    value: 'sessions',
    icon: CalendarDays,
  },
  { label: 'Lugares', description: 'Regiões e marcos', value: 'places', icon: MapPinned },
  { label: 'NPCs', description: 'Pessoas e facções', value: 'npcs', icon: UsersRound },
  { label: 'Fichas', description: 'Grupo e personagens', value: 'players', icon: ScrollText },
]

export const campaignMeta = {
  name: 'Cinzas da Lua',
  chapter: 'Capítulo III · A Coroa Oca',
}

export const DEFAULT_CHARACTER_MAX_HP = 14
export const EQUIPPED_WEAPON_SLOTS = 3
export const EMPTY_WEAPON_NAME = 'Espaço vazio'

export const playerSheetTabs = [
  { label: 'Personagem', value: 'character', icon: BookOpen },
  { label: 'Herança', value: 'heritage', icon: ScrollText },
  { label: 'Anotações', value: 'notes', icon: NotebookPen },
] as const

export const DEFAULT_PLACE_IMAGE_URL =
  'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85'

export const RECENT_DAYS = 30
export const MS_PER_DAY = 86_400_000
