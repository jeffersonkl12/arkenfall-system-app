import {
  createSession as createSessionRecord,
  deleteSession as deleteSessionRecord,
  fetchSessions,
  updateSession as updateSessionRecord,
} from '@services/session.service'
import { useSessionStore } from '@stores/session.store'
import type { NewSessionData } from '@typings/session.types'
import { storeToRefs } from 'pinia'
import { computed, onMounted } from 'vue'

export function useSessions() {
  const sessionStore = useSessionStore()
  const { activeSession, loadStatus, sessions } = storeToRefs(sessionStore)

  const isLoading = computed(() => loadStatus.value === 'idle' || loadStatus.value === 'loading')
  const hasLoadError = computed(() => loadStatus.value === 'error')

  // The database applies the session rules (a new session completes the active one),
  // so every change reloads the list instead of repeating those rules here.
  async function refreshSessions(): Promise<void> {
    sessions.value = await fetchSessions()
  }

  async function loadSessions(): Promise<void> {
    loadStatus.value = 'loading'
    try {
      await refreshSessions()
      loadStatus.value = 'loaded'
    } catch {
      loadStatus.value = 'error'
    }
  }

  async function createSession(data: NewSessionData): Promise<void> {
    await createSessionRecord(data)
    await refreshSessions()
  }

  async function updateSession(id: string, data: NewSessionData): Promise<void> {
    await updateSessionRecord(id, data)
    await refreshSessions()
  }

  async function deleteSession(id: string): Promise<void> {
    await deleteSessionRecord(id)
    await refreshSessions()
  }

  // Several components call useSessions(): only the first one to mount loads the list.
  onMounted(() => {
    if (loadStatus.value === 'idle') loadSessions()
  })

  return {
    activeSession,
    createSession,
    deleteSession,
    hasLoadError,
    isLoading,
    loadSessions,
    sessions,
    updateSession,
  }
}
