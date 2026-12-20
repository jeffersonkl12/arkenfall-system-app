<script setup lang="ts">
import { Button } from '@components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@components/ui/sidebar'
import { Bell, Plus, Sword } from '@lucide/vue'
import type { DashboardNavigationItem, DashboardView } from '@typings/dashboard.types'

defineProps<{ activeView: DashboardView; navigation: DashboardNavigationItem[] }>()
const emit = defineEmits<{
  navigate: [view: DashboardView]
  createSession: []
  notify: [message: string]
}>()

function notify(message: string): void {
  emit('notify', message)
}
</script>

<template>
  <SidebarProvider class="h-svh min-h-0 overflow-hidden">
    <Sidebar collapsible="icon" class="overflow-hidden">
      <SidebarHeader class="p-4 group-data-[collapsible=icon]:p-2">
        <div class="flex items-center gap-3">
          <div
            class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          >
            <Sword />
          </div>
          <div class="min-w-0 group-data-[collapsible=icon]:hidden">
            <p class="truncate text-sm font-semibold">Tyne Dungeon</p>
            <p class="truncate text-xs text-sidebar-foreground/60">Central de comando</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent class="overflow-hidden px-2">
        <SidebarGroup>
          <SidebarGroupLabel
            class="px-2 text-xs tracking-widest text-sidebar-foreground/40 uppercase"
            >Espaço de trabalho</SidebarGroupLabel
          >
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem v-for="item in navigation" :key="item.value">
                <SidebarMenuButton
                  :is-active="activeView === item.value"
                  :tooltip="item.label"
                  size="lg"
                  @click="emit('navigate', item.value)"
                >
                  <component :is="item.icon" />
                  <span
                    class="flex min-w-0 flex-col items-start gap-0.5 group-data-[collapsible=icon]:hidden"
                  >
                    <span>{{ item.label }}</span>
                    <span
                      class="truncate text-xs font-normal text-sidebar-foreground/45 group-data-[collapsible=icon]:hidden"
                      >{{
                        item.description
                      }}</span
                    >
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
    <SidebarInset class="min-h-0 min-w-0 overflow-y-auto bg-background">
      <header
        class="sticky top-0 z-20 flex min-h-20 items-center justify-between gap-6 border border-border/70 bg-background/90 px-4 py-6 backdrop-blur-xl sm:px-5 lg:px-6"
      >
        <div class="flex min-w-0 items-center gap-3">
          <SidebarTrigger />
        </div>
        <div class="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            class="text-muted-foreground"
            aria-label="Abrir notificações"
            @click="notify('Nenhuma atualização nova.')"
          >
            <Bell />
          </Button>
          <Button size="sm" class="hidden sm:inline-flex" @click="emit('createSession')"
            ><Plus data-icon="inline-start" />Nova sessão</Button
          >
        </div>
      </header>
      <div class="min-w-0 flex-1 p-4 sm:p-5 lg:p-8"><slot /></div>
    </SidebarInset>
  </SidebarProvider>
</template>
