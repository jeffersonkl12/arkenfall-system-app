<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@components/ui/avatar'
import { Badge } from '@components/ui/badge'
import { Button } from '@components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@components/ui/empty'
import { Progress } from '@components/ui/progress'
import { Skeleton } from '@components/ui/skeleton'
import { TypographySubtitle, TypographyText, TypographyTitle } from '@components/ui/typography'
import { useOverview } from '@composables/overview.composable'
import { CalendarDays, CheckCircle2, HeartPulse, MapPinned, UsersRound } from '@lucide/vue'
import type { Component } from 'vue'
import { computed } from 'vue'

interface StatCard {
  label: string
  value: string
  detail: string
  icon: Component
  // Not every figure has a history, so the monthly trend is optional.
  recent?: number
}

const { hasLoadError, isLoading, loadOverview, overview } = useOverview()

function formatCount(total: number): string {
  return String(total).padStart(2, '0')
}

const stats = computed<StatCard[]>(() => {
  if (!overview.value) return []

  const { npcs, partyHealthPercent, places, sessions } = overview.value

  return [
    {
      label: 'Sessões registradas',
      value: formatCount(sessions.total),
      detail: sessions.activeTitle
        ? `${sessions.activeTitle} em andamento`
        : 'Nenhuma sessão ativa',
      icon: CalendarDays,
      recent: sessions.recent,
    },
    {
      label: 'Lugares mapeados',
      value: formatCount(places.total),
      detail: `${places.explored} explorados`,
      icon: MapPinned,
      recent: places.recent,
    },
    {
      label: 'NPCs registrados',
      value: formatCount(npcs.total),
      detail: `${npcs.allies} aliados · ${npcs.threats} ameaças`,
      icon: UsersRound,
      recent: npcs.recent,
    },
    {
      label: 'Saúde do grupo',
      value: partyHealthPercent === null ? '—' : `${partyHealthPercent}%`,
      detail: 'PV médio atual',
      icon: HeartPulse,
    },
  ]
})
</script>

<template>
  <section class="mx-auto flex w-full max-w-[120rem] flex-col gap-8">
    <div class="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
      <div class="flex flex-col gap-2">
        <Badge variant="outline" class="w-fit border-primary/30 bg-primary/10 text-primary"
          >Auditoria da campanha</Badge
        >
        <TypographyTitle as="h1" size="xl">Boa noite, Eleanor.</TypographyTitle>
        <TypographySubtitle size="lg"
          >Mantenha a mesa pronta. Veja o estado do seu mundo em um só olhar.</TypographySubtitle
        >
      </div>
    </div>

    <div v-if="isLoading" class="flex flex-col gap-8">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton v-for="placeholder in 4" :key="placeholder" class="h-36" />
      </div>
      <Skeleton class="h-40" />
    </div>

    <Alert v-else-if="hasLoadError" variant="destructive">
      <AlertTitle>Não foi possível carregar a visão geral.</AlertTitle>
      <AlertDescription>
        <p>Verifique a conexão e tente novamente.</p>
        <Button variant="outline" size="sm" class="mt-3" @click="loadOverview">
          Tentar novamente
        </Button>
      </AlertDescription>
    </Alert>

    <template v-else-if="overview">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card v-for="stat in stats" :key="stat.label" class="border-border/70 bg-card/80">
          <CardContent class="flex flex-col gap-5 p-5">
            <div class="flex items-start justify-between">
              <div
                class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
              >
                <component :is="stat.icon" />
              </div>
              <Badge v-if="stat.recent !== undefined" variant="secondary"
                >+{{ stat.recent }} este mês</Badge
              >
            </div>
            <div class="flex items-end justify-between gap-3">
              <div>
                <TypographyText size="sm" tone="muted">{{ stat.label }}</TypographyText
                ><TypographyTitle as="p" size="md">{{ stat.value }}</TypographyTitle>
              </div>
              <TypographyText size="sm" tone="muted">{{ stat.detail }}</TypographyText>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card class="border-border/70 bg-card/80">
        <CardHeader
          ><CardTitle>Status do grupo</CardTitle
          ><CardDescription>Personagens atuais e visão geral da saúde.</CardDescription></CardHeader
        >
        <CardContent>
          <Empty v-if="!overview.party.length" class="border border-dashed border-border/70">
            <EmptyHeader>
              <EmptyTitle>Nenhum personagem no grupo</EmptyTitle>
              <EmptyDescription>Crie uma ficha para acompanhar a saúde do grupo.</EmptyDescription>
            </EmptyHeader>
          </Empty>
          <div v-else class="grid gap-4 md:grid-cols-3">
            <div
              v-for="member in overview.party"
              :key="member.id"
              class="flex items-center gap-3 rounded-xl border border-border/60 bg-background/30 p-3"
            >
              <Avatar class="size-10"
                ><AvatarImage :src="member.imageUrl" :alt="member.name" /><AvatarFallback>{{
                  member.initials
                }}</AvatarFallback></Avatar
              >
              <div class="min-w-0 flex-1">
                <div class="flex justify-between gap-2">
                  <TypographyText size="sm" class="truncate">{{ member.name }}</TypographyText
                  ><TypographyText size="sm" tone="muted" class="shrink-0"
                    >{{ member.hp }}/{{ member.maxHp }} PV</TypographyText
                  >
                </div>
                <Progress
                  :model-value="(member.hp / member.maxHp) * 100"
                  class="mt-2 h-1.5"
                /><TypographyText size="sm" tone="muted">{{ member.role }}</TypographyText>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <div class="flex items-center gap-3 rounded-xl border border-border/70 bg-card/70 p-4">
        <CheckCircle2 class="text-accent-foreground" /><TypographyText size="sm"
          >Os dados desta tela vêm direto do banco da campanha.</TypographyText
        >
      </div>
    </template>
  </section>
</template>
