<script setup lang="ts">
import SessionDialog from '@components/session/NewSessionDialog.component.vue'
import { Alert, AlertDescription, AlertTitle } from '@components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@components/ui/alert-dialog'
import { Badge } from '@components/ui/badge'
import { Button } from '@components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@components/ui/empty'
import { Skeleton } from '@components/ui/skeleton'
import { TypographySubtitle, TypographyText, TypographyTitle } from '@components/ui/typography'
import { useSessions } from '@composables/sessions.composable'
import { MoreHorizontal } from '@lucide/vue'
import type { CampaignSession, NewSessionData } from '@typings/session.types'
import { ref } from 'vue'
import { toast } from 'vue-sonner'

const { deleteSession, hasLoadError, isLoading, loadSessions, sessions, updateSession } =
  useSessions()
const selectedSession = ref<CampaignSession>()
const isEditOpen = ref(false)
const isDeleteOpen = ref(false)
const isSaving = ref(false)

function openEdit(session: CampaignSession): void {
  selectedSession.value = session
  isEditOpen.value = true
}

function openDelete(session: CampaignSession): void {
  selectedSession.value = session
  isDeleteOpen.value = true
}

async function saveEdit(data: NewSessionData): Promise<void> {
  const session = selectedSession.value
  if (!session) {
    toast.error('Não foi possível identificar a sessão para edição.')
    return
  }

  isSaving.value = true
  try {
    await updateSession(session.id, data)
    isEditOpen.value = false
    toast.success('Sessão atualizada', {
      description: `${data.title} foi atualizada com sucesso.`,
    })
  } catch {
    toast.error('Não foi possível atualizar a sessão.', {
      description: 'Tente novamente em instantes.',
    })
  } finally {
    isSaving.value = false
  }
}

async function confirmDelete(): Promise<void> {
  const session = selectedSession.value
  if (!session) {
    toast.error('Não foi possível identificar a sessão para exclusão.')
    return
  }

  try {
    await deleteSession(session.id)
    isDeleteOpen.value = false
    toast.success('Sessão excluída', {
      description: `${session.title} foi removida da campanha.`,
    })
  } catch {
    toast.error('Não foi possível excluir a sessão.', {
      description: 'Tente novamente em instantes.',
    })
  }
}
</script>

<template>
  <section class="mx-auto flex w-full max-w-[120rem] flex-col gap-8">
    <div class="flex flex-col gap-2">
      <Badge variant="outline" class="w-fit border-accent/30 bg-accent/10 text-accent-foreground">
        Linha do tempo
      </Badge>
      <TypographyTitle as="h1" size="xl">Sessões da campanha</TypographyTitle>
      <TypographySubtitle size="lg">
        Consulte a sessão atual e o histórico de tudo o que já aconteceu na mesa.
      </TypographySubtitle>
    </div>

    <div v-if="isLoading" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Skeleton v-for="placeholder in 3" :key="placeholder" class="h-40" />
    </div>

    <Alert v-else-if="hasLoadError" variant="destructive">
      <AlertTitle>Não foi possível carregar as sessões.</AlertTitle>
      <AlertDescription>
        <p>Verifique a conexão e tente novamente.</p>
        <Button variant="outline" size="sm" class="mt-3" @click="loadSessions">
          Tentar novamente
        </Button>
      </AlertDescription>
    </Alert>

    <div v-else-if="sessions.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card
        v-for="session in sessions"
        :key="session.id"
        class="gap-3 border-border/70 bg-card/80 py-4"
        :class="session.status === 'active' ? 'border-primary/40' : ''"
      >
        <CardHeader class="gap-2 px-4">
          <div class="flex min-w-0 flex-col gap-2">
            <Badge v-if="session.status === 'active'" class="w-fit">Em andamento</Badge>
            <Badge v-else variant="secondary" class="w-fit">Encerrada</Badge>
            <CardTitle class="truncate">{{ session.title }}</CardTitle>
          </div>
          <CardAction>
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button variant="ghost" size="icon" aria-label="Abrir ações da sessão">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem @select="openEdit(session)">Editar sessão</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" @select="openDelete(session)">
                  Excluir sessão
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardAction>
        </CardHeader>
        <CardContent class="px-4">
          <TypographyText size="sm" tone="muted" class="line-clamp-3">{{
            session.description
          }}</TypographyText>
        </CardContent>
      </Card>
    </div>

    <Empty v-else class="border border-dashed border-border/70">
      <EmptyHeader>
        <EmptyTitle>Nenhuma sessão registrada</EmptyTitle>
        <EmptyDescription>
          Crie uma nova sessão para começar a organizar a campanha.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>

    <SessionDialog
      v-model:open="isEditOpen"
      mode="edit"
      :session="selectedSession"
      :submitting="isSaving"
      @submit="saveEdit"
    />

    <AlertDialog v-model:open="isDeleteOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir sessão?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação removerá a sessão
            <strong>{{ selectedSession?.title }}</strong>
            da campanha. Ela não poderá ser recuperada.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            class="text-destructive-foreground bg-destructive hover:bg-destructive/90"
            @click="confirmDelete"
          >
            Excluir sessão
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>
</template>
