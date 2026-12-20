import type { LoadStatus } from '@typings/load.types'
import type { CampaignSession } from '@typings/session.types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useSessionStore = defineStore('session', () => {
  const sessions = ref<CampaignSession[]>([])
  const loadStatus = ref<LoadStatus>('idle')
  const activeSession = computed(() =>
    sessions.value.find((session) => session.status === 'active'),
  )

  return { activeSession, loadStatus, sessions }
})
