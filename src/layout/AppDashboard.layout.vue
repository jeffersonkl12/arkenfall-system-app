<script setup lang="ts">
import { Button } from '@components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu'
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
  SidebarSeparator,
  SidebarTrigger,
} from '@components/ui/sidebar'
import { campaignMeta } from '@constants/dashboard.constants'
import { Bell, ChevronDown, Plus, Settings2, Sparkles, Sword } from '@lucide/vue'
import type { DashboardNavigationItem, DashboardView } from '@typings/dashboard.types'
import { ref } from 'vue'

defineProps<{ activeView: DashboardView; navigation: DashboardNavigationItem[] }>()
const emit = defineEmits<{
  navigate: [view: DashboardView]
  createSession: []
  notify: [message: string]
}>()

const selectedCampaign = ref(campaignMeta.name)

function chooseCampaign(name: string): void {
  selectedCampaign.value = name
  emit('notify', `Campanha alterada para ${name}.`)
}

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
            <p class="truncate text-xs text-sidebar-foreground/60">
              Central de comando da campanha
            </p>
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
        <SidebarSeparator class="mx-2 w-auto bg-sidebar-border/70" />
        <SidebarGroup>
          <SidebarGroupLabel
            class="px-2 text-xs tracking-widest text-sidebar-foreground/40 uppercase"
            >Campanha</SidebarGroupLabel
          >
          <SidebarGroupContent>
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <button
                  type="button"
                  class="w-full cursor-pointer rounded-xl border border-sidebar-border/70 bg-sidebar-accent/40 p-3 text-left transition-colors group-data-[collapsible=icon]:hidden hover:bg-sidebar-accent"
                >
                  <div class="flex items-center gap-2">
                    <div
                      class="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground"
                    >
                      <Sparkles />
                    </div>
                    <div class="min-w-0">
                      <p class="truncate text-xs font-semibold">{{ selectedCampaign }}</p>
                      <p class="truncate text-xs text-sidebar-foreground/55">
                        {{ campaignMeta.chapter }}
                      </p>
                    </div>
                    <ChevronDown class="ml-auto text-sidebar-foreground/50" />
                  </div>
                  <div
                    class="mt-3 flex items-center justify-between text-xs text-sidebar-foreground/55"
                  >
                    <span>Progresso</span><span class="font-medium">62%</span>
                  </div>
                  <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sidebar-border">
                    <div class="h-full w-3/5 rounded-full bg-primary" />
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" class="w-56">
                <DropdownMenuLabel>Campanhas</DropdownMenuLabel>
                <DropdownMenuItem @select="chooseCampaign('Cinzas da Lua')">
                  Cinzas da Lua
                </DropdownMenuItem>
                <DropdownMenuItem @select="chooseCampaign('O Velho Mundo')">
                  O Velho Mundo
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem @select="notify('Configurações da campanha abertas.')">
                  <Settings2 data-icon="inline-start" />
                  Configurações da campanha
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
          <div class="hidden min-w-0 sm:block">
            <p class="truncate text-sm font-semibold">{{ campaignMeta.name }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ campaignMeta.chapter }}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            class="text-muted-foreground"
            aria-label="Abrir notificações"
            @click="notify('Você está em dia.')"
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
