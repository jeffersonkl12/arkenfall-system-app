<script setup lang="ts">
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
import { Card, CardContent } from '@components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu'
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
import { usePlaces } from '@composables/places.composable'
import { DEFAULT_PLACE_IMAGE_URL } from '@constants/dashboard.constants'
import { MoreHorizontal, Plus, Search } from '@lucide/vue'
import type { NewPlaceData, Place } from '@typings/dashboard.types'
import { reactive, ref } from 'vue'
import { toast } from 'vue-sonner'

const { addPlace, deletePlace, hasLoadError, isLoading, loadPlaces, places, updatePlace } =
  usePlaces()
const isSaving = ref(false)
const isPlaceDialogOpen = ref(false)
const isDeleteOpen = ref(false)
const editingPlace = ref<Place>()
const placeToDelete = ref<Place>()

const placeForm = reactive<NewPlaceData>({
  name: '',
  region: '',
  description: '',
  status: 'Unvisited',
  imageUrl: '',
})

function fillPlaceForm(place?: Place): void {
  placeForm.name = place?.name ?? ''
  placeForm.region = place?.region ?? ''
  placeForm.description = place?.description ?? ''
  placeForm.status = place?.status ?? 'Unvisited'
  placeForm.imageUrl = place?.imageUrl ?? ''
}

function openCreate(): void {
  editingPlace.value = undefined
  fillPlaceForm()
  isPlaceDialogOpen.value = true
}

function openEdit(place: Place): void {
  editingPlace.value = place
  fillPlaceForm(place)
  isPlaceDialogOpen.value = true
}

function openDelete(place: Place): void {
  placeToDelete.value = place
  isDeleteOpen.value = true
}

async function submitPlace(): Promise<void> {
  if (!placeForm.name.trim() || !placeForm.region.trim() || !placeForm.description.trim()) {
    toast.error('Preencha os campos obrigatórios antes de salvar o local.')
    return
  }

  const data: NewPlaceData = {
    name: placeForm.name.trim(),
    region: placeForm.region.trim(),
    description: placeForm.description.trim(),
    status: placeForm.status,
    imageUrl: placeForm.imageUrl.trim(),
  }

  isSaving.value = true
  try {
    if (editingPlace.value) {
      await updatePlace(editingPlace.value.id, data)
      toast.success('Local atualizado.')
    } else {
      await addPlace(data)
      toast.success('Local adicionado ao atlas.')
    }
    isPlaceDialogOpen.value = false
  } catch {
    toast.error('Não foi possível salvar o local.', {
      description: 'Tente novamente em instantes.',
    })
  } finally {
    isSaving.value = false
  }
}

async function confirmDelete(): Promise<void> {
  const place = placeToDelete.value
  if (!place) return

  try {
    await deletePlace(place.id)
    isDeleteOpen.value = false
    toast.success('Local excluído', { description: `${place.name} foi removido do atlas.` })
  } catch {
    toast.error('Não foi possível excluir o local.', {
      description: 'Tente novamente em instantes.',
    })
  }
}

function formatPlaceStatus(status: Place['status']): string {
  const labels: Record<Place['status'], string> = {
    Explored: 'Explorado',
    'In progress': 'Em andamento',
    Unvisited: 'Não visitado',
  }

  return labels[status]
}
</script>

<template>
  <section class="mx-auto flex w-full max-w-[120rem] flex-col gap-8">
    <div class="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
      <div class="flex flex-col gap-2">
        <Badge variant="outline" class="w-fit border-accent/30 bg-accent/10 text-accent-foreground"
          >Atlas do mundo</Badge
        ><TypographyTitle as="h1" size="xl">Lugares e pontos de interesse</TypographyTitle
        ><TypographySubtitle size="lg"
          >Mantenha lugares, rotas de viagem e descobertas pendentes conectados à
          campanha.</TypographySubtitle
        >
      </div>
      <Button @click="openCreate"><Plus data-icon="inline-start" />Adicionar lugar</Button>
      <Dialog v-model:open="isPlaceDialogOpen">
        <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-[38rem]">
          <DialogHeader>
            <DialogTitle>{{ editingPlace ? 'Editar lugar' : 'Adicionar lugar' }}</DialogTitle>
            <DialogDescription>
              {{
                editingPlace
                  ? 'Atualize as informações deste lugar.'
                  : 'Crie um lugar, marco ou ponto de interesse para o atlas da campanha.'
              }}
            </DialogDescription>
          </DialogHeader>
          <form class="flex flex-col gap-6" @submit.prevent="submitPlace">
            <FieldGroup class="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel for="place-name">Nome</FieldLabel>
                <Input
                  id="place-name"
                  v-model="placeForm.name"
                  required
                  placeholder="As Abóbadas Lunares"
                />
              </Field>
              <Field>
                <FieldLabel for="place-region">Região</FieldLabel>
                <Input
                  id="place-region"
                  v-model="placeForm.region"
                  required
                  placeholder="Ermos do Norte"
                />
              </Field>
            </FieldGroup>
            <Field>
              <FieldLabel for="place-description">Descrição</FieldLabel>
              <Textarea
                id="place-description"
                v-model="placeForm.description"
                required
                placeholder="O que torna este lugar importante para a campanha?"
              />
            </Field>
            <FieldGroup class="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel for="place-status">Status</FieldLabel>
                <Select v-model="placeForm.status">
                  <SelectTrigger id="place-status"
                    ><SelectValue placeholder="Selecione o status" /></SelectTrigger
                  >
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="Unvisited">Não visitado</SelectItem>
                      <SelectItem value="In progress">Em andamento</SelectItem>
                      <SelectItem value="Explored">Explorado</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel for="place-image"
                  >URL da imagem <span class="text-muted-foreground">(opcional)</span></FieldLabel
                >
                <Input
                  id="place-image"
                  v-model="placeForm.imageUrl"
                  type="url"
                  placeholder="https://..."
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" @click="isPlaceDialogOpen = false">
                Cancelar
              </Button>
              <Button type="submit" :disabled="isSaving">{{
                editingPlace ? 'Salvar alterações' : 'Salvar lugar'
              }}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
    <div class="flex flex-col gap-4">
      <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <TypographyTitle as="h2" size="md">Diretório de lugares</TypographyTitle
          ><TypographyText size="sm" tone="muted"
            >Busque lugares, marcos e refúgios.</TypographyText
          >
        </div>
        <div class="relative w-full sm:w-72">
          <Search class="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" /><Input
            class="h-9 border-border/70 bg-card/70 pl-10"
            placeholder="Buscar lugares..."
          />
        </div>
      </div>
      <div v-if="isLoading" class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Skeleton v-for="placeholder in 4" :key="placeholder" class="h-64" />
      </div>
      <Alert v-else-if="hasLoadError" variant="destructive">
        <AlertTitle>Não foi possível carregar os lugares.</AlertTitle>
        <AlertDescription>
          <p>Verifique a conexão e tente novamente.</p>
          <Button variant="outline" size="sm" class="mt-3" @click="loadPlaces">
            Tentar novamente
          </Button>
        </AlertDescription>
      </Alert>
      <Empty v-else-if="!places.length" class="border border-dashed border-border/70">
        <EmptyHeader>
          <EmptyTitle>Nenhum lugar registrado</EmptyTitle>
          <EmptyDescription>Adicione um lugar para começar o atlas da campanha.</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card
          v-for="place in places"
          :key="place.id"
          class="group overflow-hidden border-border/70 bg-card/80"
          ><div class="relative h-36 overflow-hidden">
            <img
              :src="place.imageUrl || DEFAULT_PLACE_IMAGE_URL"
              :alt="place.name"
              class="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            >
            <div
              class="absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent"
            />
            <Badge
              variant="outline"
              class="absolute top-3 left-3 border-border/70 bg-background/70"
              >{{
                formatPlaceStatus(place.status)
              }}</Badge
            >
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button
                  variant="secondary"
                  size="icon-sm"
                  class="absolute top-3 right-3 bg-background/70 hover:bg-background/90"
                  aria-label="Abrir ações do lugar"
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem @select="openEdit(place)">Editar lugar</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" @select="openDelete(place)">
                  Excluir lugar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <div class="absolute bottom-3 left-4">
              <TypographyText size="sm">{{ place.name }}</TypographyText>
            </div>
          </div>
          <CardContent class="flex flex-col gap-3 p-4"
            ><TypographyText size="sm" tone="muted">{{ place.region }}</TypographyText
            ><TypographyText size="sm" tone="muted">{{
              place.description
            }}</TypographyText></CardContent
          ></Card
        >
      </div>
    </div>

    <AlertDialog v-model:open="isDeleteOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir lugar?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação removerá
            <strong>{{ placeToDelete?.name }}</strong>
            do atlas. Ele não poderá ser recuperado.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            class="text-destructive-foreground bg-destructive hover:bg-destructive/90"
            @click="confirmDelete"
          >
            Excluir lugar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>
</template>
