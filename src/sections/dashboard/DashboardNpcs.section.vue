<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@components/ui/avatar'
import { Badge } from '@components/ui/badge'
import { Button } from '@components/ui/button'
import { Card, CardContent } from '@components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@components/ui/empty'
import { Field, FieldGroup, FieldLabel } from '@components/ui/field'
import { Input } from '@components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select'
import { Skeleton } from '@components/ui/skeleton'
import { Textarea } from '@components/ui/textarea'
import { TypographySubtitle, TypographyText, TypographyTitle } from '@components/ui/typography'
import { useNpcs } from '@composables/npcs.composable'
import { ArrowUpRight, Plus, Search } from '@lucide/vue'
import type { Npc } from '@typings/dashboard.types'
import { reactive, ref } from 'vue'
import { toast } from 'vue-sonner'

const { addNpc, hasLoadError, isLoading, loadNpcs, npcs } = useNpcs()
const isAddNpcOpen = ref(false)
const isSaving = ref(false)

interface NpcForm {
  name: string
  role: string
  location: string
  status: Npc['status']
  summary: string
  imageUrl: string
}

const npcForm = reactive<NpcForm>({
  name: '',
  role: '',
  location: '',
  status: 'Neutral',
  summary: '',
  imageUrl: '',
})

function resetNpcForm(): void {
  npcForm.name = ''
  npcForm.role = ''
  npcForm.location = ''
  npcForm.status = 'Neutral'
  npcForm.summary = ''
  npcForm.imageUrl = ''
}

async function submitNpc(): Promise<void> {
  if (
    !npcForm.name.trim() ||
    !npcForm.role.trim() ||
    !npcForm.location.trim() ||
    !npcForm.summary.trim()
  ) {
    toast.error('Preencha os campos obrigatórios antes de salvar o NPC.')
    return
  }

  isSaving.value = true
  try {
    await addNpc({
      name: npcForm.name.trim(),
      role: npcForm.role.trim(),
      location: npcForm.location.trim(),
      status: npcForm.status,
      summary: npcForm.summary.trim(),
      imageUrl: npcForm.imageUrl.trim(),
    })
    isAddNpcOpen.value = false
    resetNpcForm()
    toast.success('NPC adicionado ao diretório.')
  } catch {
    toast.error('Não foi possível salvar o NPC.', {
      description: 'Tente novamente em instantes.',
    })
  } finally {
    isSaving.value = false
  }
}

function formatNpcStatus(status: Npc['status']): string {
  const labels: Record<Npc['status'], string> = {
    Ally: 'Aliado',
    Neutral: 'Neutro',
    Threat: 'Ameaça',
  }

  return labels[status]
}
</script>

<template>
  <section class="mx-auto flex w-full max-w-[120rem] flex-col gap-8">
    <div class="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
      <div class="flex flex-col gap-2">
        <Badge variant="outline" class="w-fit border-primary/30 bg-primary/10 text-primary"
          >Pessoas e facções</Badge
        ><TypographyTitle as="h1" size="xl">Diretório de NPCs</TypographyTitle
        ><TypographySubtitle size="lg"
          >Acompanhe motivações, relações e pontos de pressão que moldam a próxima
          sessão.</TypographySubtitle
        >
      </div>
      <Dialog v-model:open="isAddNpcOpen" @update:open="(open) => !open && resetNpcForm()">
        <DialogTrigger as-child>
          <Button><Plus data-icon="inline-start" />Adicionar NPC</Button>
        </DialogTrigger>
        <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-[38rem]">
          <DialogHeader>
            <DialogTitle>Adicionar NPC</DialogTitle>
            <DialogDescription>
              Registre uma pessoa, criatura ou contato importante para a campanha.
            </DialogDescription>
          </DialogHeader>
          <form class="flex flex-col gap-6" @submit.prevent="submitNpc">
            <FieldGroup class="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel for="npc-name">Nome</FieldLabel>
                <Input id="npc-name" v-model="npcForm.name" required placeholder="Mara Venn" />
              </Field>
              <Field>
                <FieldLabel for="npc-role">Função ou papel</FieldLabel>
                <Input
                  id="npc-role"
                  v-model="npcForm.role"
                  required
                  placeholder="Guardiã da Coroa"
                />
              </Field>
            </FieldGroup>
            <FieldGroup class="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel for="npc-location">Local</FieldLabel>
                <Input
                  id="npc-location"
                  v-model="npcForm.location"
                  required
                  placeholder="A Coroa Oca"
                />
              </Field>
              <Field>
                <FieldLabel for="npc-status">Status</FieldLabel>
                <Select v-model="npcForm.status">
                  <SelectTrigger id="npc-status"
                    ><SelectValue placeholder="Selecione o status" /></SelectTrigger
                  >
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="Ally">Aliado</SelectItem>
                      <SelectItem value="Neutral">Neutro</SelectItem>
                      <SelectItem value="Threat">Ameaça</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
            <Field>
              <FieldLabel for="npc-summary">Resumo</FieldLabel>
              <Textarea
                id="npc-summary"
                v-model="npcForm.summary"
                required
                placeholder="Motivações, segredos e relação com o grupo."
              />
            </Field>
            <Field>
              <FieldLabel for="npc-image"
                >URL do avatar <span class="text-muted-foreground">(opcional)</span></FieldLabel
              >
              <Input
                id="npc-image"
                v-model="npcForm.imageUrl"
                type="url"
                placeholder="https://..."
              />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" @click="isAddNpcOpen = false">
                Cancelar
              </Button>
              <Button type="submit" :disabled="isSaving">Salvar NPC</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
    <div class="flex flex-col gap-4">
      <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <TypographyTitle as="h2" size="md">Todos os contatos da campanha</TypographyTitle
          ><TypographyText size="sm" tone="muted">Busque NPCs, aliados e ameaças.</TypographyText>
        </div>
        <div class="relative w-full sm:w-72">
          <Search class="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" /><Input
            class="h-9 border-border/70 bg-card/70 pl-10"
            placeholder="Buscar NPCs..."
          />
        </div>
      </div>
      <div v-if="isLoading" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Skeleton v-for="placeholder in 3" :key="placeholder" class="h-52" />
      </div>
      <Alert v-else-if="hasLoadError" variant="destructive">
        <AlertTitle>Não foi possível carregar os NPCs.</AlertTitle>
        <AlertDescription>
          <p>Verifique a conexão e tente novamente.</p>
          <Button variant="outline" size="sm" class="mt-3" @click="loadNpcs">
            Tentar novamente
          </Button>
        </AlertDescription>
      </Alert>
      <Empty v-else-if="!npcs.length" class="border border-dashed border-border/70">
        <EmptyHeader>
          <EmptyTitle>Nenhum NPC registrado</EmptyTitle>
          <EmptyDescription>Adicione um NPC para começar o diretório da campanha.</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card v-for="npc in npcs" :key="npc.id" class="border-border/70 bg-card/80"
          ><CardContent class="flex flex-col gap-4 p-4"
            ><div class="flex items-start justify-between">
              <Avatar class="size-12 border border-border/70"
                ><AvatarImage :src="npc.imageUrl" :alt="npc.name" /><AvatarFallback>{{
                  npc.initials
                }}</AvatarFallback></Avatar
              ><Badge variant="outline">{{ formatNpcStatus(npc.status) }}</Badge>
            </div>
            <div>
              <TypographyText size="lg">{{ npc.name }}</TypographyText
              ><TypographyText size="sm" tone="muted">{{ npc.role }}</TypographyText>
            </div>
            <TypographyText size="sm" tone="muted">{{ npc.summary }}</TypographyText>
            <div class="flex items-center justify-between border-t border-border/60 pt-3">
              <TypographyText size="sm" tone="muted">{{ npc.location }}</TypographyText
              ><Button variant="ghost" size="icon-xs"><ArrowUpRight /></Button>
            </div></CardContent
          ></Card
        >
      </div>
    </div>
  </section>
</template>
