<script setup lang="ts">
import NewSessionDialog from '@components/session/NewSessionDialog.component.vue'
import { useDashboard } from '@composables/dashboard.composable'
import { useSessions } from '@composables/sessions.composable'
import { dashboardNavigation } from '@constants/dashboard.constants'
import AppDashboard from '@layout/AppDashboard.layout.vue'
import DashboardNpcs from '@sections/dashboard/DashboardNpcs.section.vue'
import DashboardOverview from '@sections/dashboard/DashboardOverview.section.vue'
import DashboardPlaces from '@sections/dashboard/DashboardPlaces.section.vue'
import DashboardPlayers from '@sections/dashboard/DashboardPlayers.section.vue'
import DashboardSessions from '@sections/dashboard/DashboardSessions.section.vue'
import type { NewSessionData } from '@typings/session.types'
import { ref } from 'vue'
import { toast } from 'vue-sonner'

const { activeView, navigate } = useDashboard()
const { activeSession, createSession: addSession } = useSessions()
const isNewSessionOpen = ref(false)
const isSaving = ref(false)

function createSession(): void {
  isNewSessionOpen.value = true
}

async function saveSession(session: NewSessionData): Promise<void> {
  const previousSessionTitle = activeSession.value?.title

  isSaving.value = true
  try {
    await addSession(session)
    isNewSessionOpen.value = false
    toast.success('Nova sessão criada', {
      description: previousSessionTitle
        ? `${previousSessionTitle} foi encerrada e ${session.title} está ativa agora.`
        : `${session.title} está ativa agora.`,
    })
  } catch {
    toast.error('Não foi possível criar a sessão.', {
      description: 'Tente novamente em instantes.',
    })
  } finally {
    isSaving.value = false
  }
}

function notify(message: string): void {
  toast(message)
}
</script>

<template>
  <AppDashboard
    :active-view="activeView"
    :navigation="dashboardNavigation"
    @navigate="navigate"
    @create-session="createSession"
    @notify="notify"
  >
    <DashboardOverview v-if="activeView === 'overview'" />
    <DashboardSessions v-else-if="activeView === 'sessions'" />
    <DashboardPlaces v-else-if="activeView === 'places'" />
    <DashboardNpcs v-else-if="activeView === 'npcs'" />
    <DashboardPlayers v-else />
  </AppDashboard>
  <NewSessionDialog
    v-model:open="isNewSessionOpen"
    mode="create"
    :submitting="isSaving"
    @submit="saveSession"
  />
</template>
