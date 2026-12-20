<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@components/ui/alert'
import { Avatar, AvatarFallback, AvatarImage } from '@components/ui/avatar'
import { Badge } from '@components/ui/badge'
import { Button } from '@components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card'
import { Checkbox } from '@components/ui/checkbox'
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
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@components/ui/field'
import { Input } from '@components/ui/input'
import { Progress } from '@components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select'
import { Skeleton } from '@components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@components/ui/tabs'
import { Textarea } from '@components/ui/textarea'
import { TypographySubtitle, TypographyText, TypographyTitle } from '@components/ui/typography'
import { useCharacters } from '@composables/characters.composable'
import { useInventory } from '@composables/inventory.composable'
import { DEFAULT_CHARACTER_MAX_HP, playerSheetTabs } from '@constants/dashboard.constants'
import { INVENTORY_MAX_SLOTS } from '@constants/inventory.constants'
import {
  Backpack,
  ChevronRight,
  CircleDot,
  HeartPulse,
  Plus,
  Shield,
  Sparkles,
  Swords,
  X,
} from '@lucide/vue'
import PlayerInventory from '@sections/dashboard/PlayerInventory.section.vue'
import { computed, reactive, ref } from 'vue'
import { toast } from 'vue-sonner'

const {
  addCharacter,
  addTrait,
  characters,
  hasLoadError,
  isLoading,
  loadCharacters,
  remainingExperience,
  removeTrait,
  saveSelectedCharacter,
  selectedCharacter,
  selectCharacter,
  toggleHealth,
  updateCurrentHp,
  updateMaxHp,
} = useCharacters()
const { usedSlots } = useInventory()
const activeTab = ref('character')
const currentHp = computed(() => selectedCharacter.value?.health.filter(Boolean).length ?? 0)
const isAddCharacterOpen = ref(false)
const isSaving = ref(false)
const newTrait = ref('')

interface CharacterForm {
  name: string
  playerName: string
  people: string
  homeland: string
  age: string
  heritage: string
  baseHp: number
  imageUrl: string
}

function submitTrait(): void {
  const trait = newTrait.value.trim()
  if (!trait) return

  addTrait(trait)
  newTrait.value = ''
}

async function saveCurrentCharacter(): Promise<void> {
  isSaving.value = true
  try {
    await saveSelectedCharacter()
    toast.success('Ficha salva.')
  } catch {
    toast.error('Não foi possível salvar a ficha.', {
      description: 'Tente novamente em instantes.',
    })
  } finally {
    isSaving.value = false
  }
}

const characterForm = reactive<CharacterForm>({
  name: '',
  playerName: '',
  people: '',
  homeland: '',
  age: '',
  heritage: 'Human',
  baseHp: 8,
  imageUrl: '',
})

function resetCharacterForm(): void {
  characterForm.name = ''
  characterForm.playerName = ''
  characterForm.people = ''
  characterForm.homeland = ''
  characterForm.age = ''
  characterForm.heritage = 'Human'
  characterForm.baseHp = 8
  characterForm.imageUrl = ''
}

async function submitCharacter(): Promise<void> {
  if (
    !characterForm.name.trim() ||
    !characterForm.playerName.trim() ||
    !characterForm.people.trim() ||
    !characterForm.homeland.trim() ||
    !characterForm.age.trim()
  ) {
    toast.error('Preencha os campos obrigatórios antes de salvar a ficha.')
    return
  }

  const baseHp = Math.max(0, Math.min(DEFAULT_CHARACTER_MAX_HP, characterForm.baseHp))

  isSaving.value = true
  try {
    await addCharacter({
      name: characterForm.name.trim(),
      playerName: characterForm.playerName.trim(),
      people: characterForm.people.trim(),
      homeland: characterForm.homeland.trim(),
      age: characterForm.age.trim(),
      heritage: characterForm.heritage,
      currentHp: baseHp,
      imageUrl: characterForm.imageUrl.trim(),
    })
    isAddCharacterOpen.value = false
    resetCharacterForm()
    toast.success('Ficha adicionada ao grupo.')
  } catch {
    toast.error('Não foi possível criar a ficha.', {
      description: 'Tente novamente em instantes.',
    })
  } finally {
    isSaving.value = false
  }
}

function formatHeritage(heritage: string): string {
  const labels: Record<string, string> = {
    Human: 'Humano',
    Fey: 'Feérico',
    Dwarf: 'Anão',
    Goblin: 'Goblin',
  }

  return labels[heritage] ?? heritage
}
</script>

<template>
  <section class="mx-auto flex w-full max-w-[120rem] flex-col gap-8">
    <div class="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
      <div class="flex flex-col gap-2">
        <Badge variant="outline" class="w-fit border-primary/30 bg-primary/10 text-primary"
          >Comando do grupo</Badge
        ><TypographyTitle as="h1" size="xl">Fichas de jogadores</TypographyTitle
        ><TypographySubtitle size="lg"
          >Mantenha cada personagem pronto para jogar, com regras, itens e detalhes da história em
          um só lugar.</TypographySubtitle
        >
      </div>
      <Dialog
        v-model:open="isAddCharacterOpen"
        @update:open="(open) => !open && resetCharacterForm()"
      >
        <DialogTrigger as-child>
          <Button class="w-full sm:w-auto"
            ><Plus data-icon="inline-start" />Adicionar personagem</Button
          >
        </DialogTrigger>
        <DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-[42rem]">
          <DialogHeader>
            <DialogTitle>Adicionar ficha de jogador</DialogTitle>
            <DialogDescription>
              Crie a base do personagem. Os demais detalhes poderão ser preenchidos na ficha.
            </DialogDescription>
          </DialogHeader>
          <form class="flex flex-col gap-6" @submit.prevent="submitCharacter">
            <FieldGroup class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel for="character-name">Nome do personagem</FieldLabel>
                <Input
                  id="character-name"
                  v-model="characterForm.name"
                  required
                  placeholder="Lyra Vell"
                />
              </Field>
              <Field>
                <FieldLabel for="character-player">Jogador</FieldLabel>
                <Input
                  id="character-player"
                  v-model="characterForm.playerName"
                  required
                  placeholder="Marina Costa"
                />
              </Field>
            </FieldGroup>
            <FieldGroup class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel for="character-people">Povo</FieldLabel>
                <Input
                  id="character-people"
                  v-model="characterForm.people"
                  required
                  placeholder="Humano tocado pelo povo feérico"
                />
              </Field>
              <Field>
                <FieldLabel for="character-homeland">Pátria</FieldLabel>
                <Input
                  id="character-homeland"
                  v-model="characterForm.homeland"
                  required
                  placeholder="Marchas Prateadas"
                />
              </Field>
            </FieldGroup>
            <FieldGroup class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel for="character-age">Idade</FieldLabel>
                <Input id="character-age" v-model="characterForm.age" required placeholder="28" />
              </Field>
              <Field>
                <FieldLabel for="character-heritage">Herança</FieldLabel>
                <Select v-model="characterForm.heritage">
                  <SelectTrigger id="character-heritage"
                    ><SelectValue placeholder="Selecione a herança" /></SelectTrigger
                  >
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="Human">Humano</SelectItem>
                      <SelectItem value="Fey">Feérico</SelectItem>
                      <SelectItem value="Dwarf">Anão</SelectItem>
                      <SelectItem value="Goblin">Goblin</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel for="character-base-hp">PV base</FieldLabel>
                <Input
                  id="character-base-hp"
                  v-model.number="characterForm.baseHp"
                  type="number"
                  min="0"
                  max="14"
                />
              </Field>
            </FieldGroup>
            <Field>
              <FieldLabel for="character-image"
                >URL do avatar <span class="text-muted-foreground">(opcional)</span></FieldLabel
              >
              <Input
                id="character-image"
                v-model="characterForm.imageUrl"
                type="url"
                placeholder="https://..."
              />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" @click="isAddCharacterOpen = false">
                Cancelar
              </Button>
              <Button type="submit" :disabled="isSaving">Salvar ficha</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
    <div v-if="isLoading" class="grid grid-cols-1 gap-5 xl:grid-cols-[19rem_minmax(0,1fr)]">
      <Skeleton class="h-48" />
      <Skeleton class="h-96" />
    </div>
    <Alert v-else-if="hasLoadError" variant="destructive">
      <AlertTitle>Não foi possível carregar as fichas.</AlertTitle>
      <AlertDescription>
        <p>Verifique a conexão e tente novamente.</p>
        <Button variant="outline" size="sm" class="mt-3" @click="loadCharacters">
          Tentar novamente
        </Button>
      </AlertDescription>
    </Alert>
    <Empty v-else-if="!characters.length" class="border border-dashed border-border/70">
      <EmptyHeader>
        <EmptyTitle>Nenhuma ficha registrada</EmptyTitle>
        <EmptyDescription>Adicione um personagem para montar o grupo.</EmptyDescription>
      </EmptyHeader>
    </Empty>
    <div v-else class="grid grid-cols-1 gap-5 xl:grid-cols-[19rem_minmax(0,1fr)]">
      <Card class="h-fit border-border/70 bg-card/80 xl:sticky xl:top-28"
        ><CardHeader
          ><CardTitle>O grupo</CardTitle
          ><CardDescription>{{ characters.length }} personagens ativos</CardDescription></CardHeader
        ><CardContent
          class="-mb-2 flex gap-2 overflow-x-auto pb-2 xl:mb-0 xl:flex-col xl:overflow-visible xl:pb-0"
          ><button
            v-for="character in characters"
            :key="character.id"
            type="button"
            class="flex min-w-[14rem] shrink-0 cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors xl:min-w-0 xl:shrink"
            :class="
              selectedCharacter?.id === character.id
                ? 'border-primary/40 bg-primary/10'
                : 'border-transparent hover:border-border/70 hover:bg-secondary/50'
            "
            @click="selectCharacter(character.id)"
          >
            <Avatar class="size-10 border border-border/70"
              ><AvatarImage :src="character.imageUrl" :alt="character.name" /><AvatarFallback>{{
                character.initials
              }}</AvatarFallback></Avatar
            ><span class="flex min-w-0 flex-1 flex-col"
              ><span class="truncate text-sm font-medium">{{ character.name }}</span
              ><span class="truncate text-xs text-muted-foreground">{{
                character.playerName
              }}</span></span
            ><ChevronRight class="text-muted-foreground" />
          </button></CardContent
        ></Card
      >
      <Card v-if="selectedCharacter" class="overflow-hidden border-border/70 bg-card/80">
        <CardHeader
          class="border-b border-border/60 bg-gradient-to-r from-primary/10 via-card to-accent/5 p-4 sm:p-6"
          ><div class="flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div class="flex min-w-0 items-center gap-3 sm:gap-4">
              <Avatar class="size-16 shrink-0 border-2 border-primary/40 sm:size-20"
                ><AvatarImage
                  :src="selectedCharacter.imageUrl"
                  :alt="selectedCharacter.name"
                /><AvatarFallback>{{ selectedCharacter.initials }}</AvatarFallback></Avatar
              >
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <TypographyTitle as="h2" size="lg" class="break-words">{{
                    selectedCharacter.name
                  }}</TypographyTitle><Badge variant="secondary">{{
                    formatHeritage(selectedCharacter.heritage)
                  }}</Badge>
                </div>
                <TypographyText size="sm" tone="muted"
                  >Interpretado por {{ selectedCharacter.playerName }} ·
                  {{ selectedCharacter.people }}</TypographyText
                >
              </div>
            </div>
            <Button
              size="sm"
              class="w-full lg:w-auto"
              :disabled="isSaving"
              @click="saveCurrentCharacter"
              ><Sparkles data-icon="inline-start" />Salvar</Button
            >
          </div></CardHeader
        >
        <CardContent class="flex flex-col gap-5 p-4 sm:gap-6 sm:p-6">
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            <div class="rounded-xl border border-border/70 bg-background/35 p-4">
              <div class="flex justify-between">
                <TypographyText size="sm" tone="muted">PV atual</TypographyText><HeartPulse
                  class="text-primary"
                />
              </div>
              <TypographyTitle as="p" size="md"
                >{{ currentHp }}
                <TypographyText as="span" size="sm" tone="muted"
                  >/ {{ selectedCharacter.health.length }} PV</TypographyText
                ></TypographyTitle
              ><Progress
                :model-value="(currentHp / selectedCharacter.health.length) * 100"
                class="mt-3"
              />
            </div>
            <div class="rounded-xl border border-border/70 bg-background/35 p-4">
              <div class="flex justify-between">
                <TypographyText size="sm" tone="muted">Experiência</TypographyText><Sparkles
                  class="text-primary"
                />
              </div>
              <TypographyTitle as="p" size="md">{{
                selectedCharacter.experienceTotal
              }}</TypographyTitle><TypographyText size="sm" tone="muted"
                >{{ remainingExperience }} XP restantes</TypographyText
              >
            </div>
            <div class="rounded-xl border border-border/70 bg-background/35 p-4">
              <div class="flex justify-between">
                <TypographyText size="sm" tone="muted">Armadura</TypographyText><Shield
                  class="text-accent-foreground"
                />
              </div>
              <TypographyTitle as="p" size="md">{{ selectedCharacter.armor }}</TypographyTitle
              ><TypographyText size="sm" tone="muted">Regras opcionais ativadas</TypographyText>
            </div>
          </div>
          <Tabs v-model="activeTab"
            ><TabsList class="w-full sm:w-fit"
              ><TabsTrigger v-for="tab in playerSheetTabs" :key="tab.value" :value="tab.value"
                ><component :is="tab.icon" />{{ tab.label }}</TabsTrigger
              ></TabsList
            >
            <TabsContent value="character" class="flex flex-col gap-5">
              <div class="grid grid-cols-1 gap-5 2xl:grid-cols-2">
                <Card class="border-border/70 bg-background/30"
                  ><CardHeader
                    ><CardTitle>1. Personagem</CardTitle
                    ><CardDescription
                      >Identidade e elementos da história.</CardDescription
                    ></CardHeader
                  ><CardContent
                    ><FieldGroup class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
                      ><Field
                        ><FieldLabel for="name">Nome</FieldLabel><Input
                          id="name"
                          v-model="selectedCharacter.name"
                        /></Field
                      ><Field
                        ><FieldLabel for="player">Jogador</FieldLabel><Input
                          id="player"
                          v-model="selectedCharacter.playerName"
                        /></Field
                      ><Field
                        ><FieldLabel for="people">Povo</FieldLabel><Input
                          id="people"
                          v-model="selectedCharacter.people"
                        /></Field
                      ><Field
                        ><FieldLabel for="homeland">Pátria</FieldLabel><Input
                          id="homeland"
                          v-model="selectedCharacter.homeland"
                        /></Field
                      ><Field
                        ><FieldLabel for="age">Idade</FieldLabel><Input
                          id="age"
                          v-model="selectedCharacter.age"
                        /></Field
                      ><Field
                        ><FieldLabel for="eyes">Olhos</FieldLabel><Input
                          id="eyes"
                          v-model="selectedCharacter.eyes"
                        /></Field
                      ><Field
                        ><FieldLabel for="hair">Cabelo</FieldLabel><Input
                          id="hair"
                          v-model="selectedCharacter.hair"
                        /></Field
                      ><Field
                        ><FieldLabel for="trade">Ofício familiar</FieldLabel><Input
                          id="trade"
                          v-model="selectedCharacter.familyTrade"
                        /></Field
                      ><Field class="sm:col-span-2"
                        ><FieldLabel for="belief">Crença</FieldLabel><Textarea
                          id="belief"
                          v-model="selectedCharacter.belief"
                          :rows="2"
                        /></Field
                      ></FieldGroup
                    ></CardContent
                  ></Card
                >
                <div class="flex flex-col gap-5">
                  <Card class="border-border/70 bg-background/30"
                    ><CardHeader
                      ><CardTitle>2. Pontos de vida</CardTitle
                      ><CardDescription
                        >Clique em uma caixa para marcar dano ou recuperar PV.</CardDescription
                      ></CardHeader
                    ><CardContent class="flex flex-col gap-4"
                      ><div class="grid grid-cols-7 gap-2">
                        <button
                          v-for="(healthy, index) in selectedCharacter.health"
                          :key="index"
                          type="button"
                          class="flex aspect-square cursor-pointer items-center justify-center rounded-lg border text-xs transition-colors hover:brightness-110"
                          :class="
                            healthy
                              ? 'border-accent/30 bg-accent/10 text-accent-foreground'
                              : 'border-destructive/30 bg-destructive/10 text-destructive'
                          "
                          @click="toggleHealth(index)"
                        >
                          {{ index + 1 }}
                        </button>
                      </div>
                      <Field
                        ><FieldLabel for="current-hp">PV atual</FieldLabel><Input
                          id="current-hp"
                          :model-value="currentHp"
                          type="number"
                          min="0"
                          :max="selectedCharacter.maxHp"
                          @update:model-value="updateCurrentHp"
                        /></Field
                      ></CardContent
                    ></Card
                  ><Card class="border-border/70 bg-background/30"
                    ><CardHeader
                      ><CardTitle>3. Experiência</CardTitle
                      ><CardDescription>Progressão opcional por XP.</CardDescription></CardHeader
                    ><CardContent
                      ><FieldGroup class="grid grid-cols-1 gap-3 sm:grid-cols-3"
                        ><Field
                          ><FieldLabel for="total">Total</FieldLabel><Input
                            id="total"
                            v-model.number="selectedCharacter.experienceTotal"
                            type="number"
                            min="0"
                          /></Field
                        ><Field
                          ><FieldLabel for="spent">Gasto</FieldLabel><Input
                            id="spent"
                            v-model.number="selectedCharacter.experienceSpent"
                            type="number"
                            min="0"
                          /></Field
                        ><Field
                          ><FieldLabel for="remaining">Restante</FieldLabel><Input
                            id="remaining"
                            :model-value="remainingExperience"
                            readonly
                          /></Field
                        ></FieldGroup
                      ></CardContent
                    ></Card
                  >
                </div>
              </div>
              <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <Card class="border-border/70 bg-background/30"
                  ><CardHeader
                    ><CardTitle>4. Traços</CardTitle
                    ><CardDescription
                      >Adicione ou remova traços escolhidos ou adquiridos na
                      campanha.</CardDescription
                    ></CardHeader
                  ><CardContent class="flex flex-col gap-5"
                    ><form
                      class="flex flex-col gap-3 sm:flex-row sm:items-end"
                      @submit.prevent="submitTrait"
                    >
                      <Field class="min-w-0 flex-1"
                        ><FieldLabel for="new-trait">Novo traço</FieldLabel><Input
                          id="new-trait"
                          v-model="newTrait"
                          placeholder="Ex.: Visão noturna"
                        /></Field
                      ><Button type="submit" class="w-full sm:w-auto" :disabled="!newTrait.trim()"
                        ><Plus data-icon="inline-start" />Adicionar</Button
                      >
                    </form>
                    <Empty
                      v-if="selectedCharacter.traits.length === 0"
                      class="border border-dashed border-border/70"
                      ><EmptyHeader
                        ><EmptyTitle>Nenhum traço cadastrado</EmptyTitle
                        ><EmptyDescription
                          >Adicione o primeiro traço do personagem.</EmptyDescription
                        ></EmptyHeader
                      ></Empty
                    >
                    <ul v-else class="flex flex-col gap-2">
                      <li
                        v-for="(trait, index) in selectedCharacter.traits"
                        :key="`${trait}-${index}`"
                        class="flex items-center justify-between gap-3 rounded-lg border border-border/70 p-3"
                      >
                        <TypographyText size="sm">{{ trait }}</TypographyText
                        ><Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Remover traço"
                          @click="removeTrait(index)"
                          ><X /></Button
                        >
                      </li>
                    </ul></CardContent
                  ></Card
                ><Card class="border-border/70 bg-background/30"
                  ><CardHeader
                    ><CardTitle>5. Proficiências com armas</CardTitle
                    ><CardDescription>Grupos e armas dominadas.</CardDescription></CardHeader
                  ><CardContent class="flex flex-col gap-5"
                    ><FieldSet
                      ><FieldLegend>Grupos de armas</FieldLegend
                      ><FieldGroup class="grid grid-cols-1 gap-3 sm:grid-cols-3"
                        ><Field
                          orientation="horizontal"
                          class="items-center rounded-lg border border-border/70 p-3"
                          ><Checkbox
                            id="light"
                            v-model="selectedCharacter.weaponProficiencies.light"
                          /><FieldLabel for="light">Leve</FieldLabel></Field
                        ><Field
                          orientation="horizontal"
                          class="items-center rounded-lg border border-border/70 p-3"
                          ><Checkbox
                            id="heavy"
                            v-model="selectedCharacter.weaponProficiencies.heavy"
                          /><FieldLabel for="heavy">Pesada</FieldLabel></Field
                        ><Field
                          orientation="horizontal"
                          class="items-center rounded-lg border border-border/70 p-3"
                          ><Checkbox
                            id="ranged"
                            v-model="selectedCharacter.weaponProficiencies.ranged"
                          /><FieldLabel for="ranged">À distância</FieldLabel></Field
                        ></FieldGroup
                      ></FieldSet
                    ><Field
                      ><FieldLabel for="mastered">Armas dominadas</FieldLabel><Input
                        id="mastered"
                        v-model="selectedCharacter.masteredWeapons"
                      /></Field
                    ></CardContent
                  ></Card
                >
              </div>
              <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <PlayerInventory /><Card class="border-border/70 bg-background/30"
                  ><CardHeader
                    ><CardTitle>7. Equipado</CardTitle
                    ><CardDescription>Armas, vestimenta e armadura.</CardDescription></CardHeader
                  ><CardContent class="flex flex-col gap-4"
                    ><Field
                      v-for="(weapon, index) in selectedCharacter.equippedWeapons"
                      :key="index"
                      ><FieldLabel :for="`weapon-${index}`"
                        >Espaço de arma {{ index + 1 }}</FieldLabel
                      >
                      <div class="flex flex-col gap-2 sm:flex-row">
                        <Input :id="`weapon-${index}`" v-model="weapon.name" /><Select
                          v-model="weapon.category"
                          ><SelectTrigger class="w-full sm:w-32"><SelectValue /></SelectTrigger
                          ><SelectContent
                            ><SelectItem value="Light">L · Leve</SelectItem
                            ><SelectItem value="Heavy">P · Pesada</SelectItem
                            ><SelectItem value="Ranged">D · À distância</SelectItem></SelectContent
                          ></Select
                        >
                      </div></Field
                    ><FieldGroup class="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]"
                      ><Field
                        ><FieldLabel for="wearing">Vestimenta</FieldLabel><Input
                          id="wearing"
                          v-model="selectedCharacter.wearing"
                        /></Field
                      ><Field
                        ><FieldLabel for="armor">Armadura</FieldLabel><Input
                          id="armor"
                          v-model.number="selectedCharacter.armor"
                          type="number"
                          min="0"
                        /></Field
                      ></FieldGroup
                    ></CardContent
                  ></Card
                >
              </div>
            </TabsContent>
            <TabsContent value="heritage"
              ><Card class="border-border/70 bg-background/30"
                ><CardHeader
                  ><CardTitle>8. Herança</CardTitle
                  ><CardDescription>Ancestralidade e PV máximo.</CardDescription></CardHeader
                ><CardContent
                  ><FieldGroup class="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    ><Field
                      ><FieldLabel for="heritage">Herança</FieldLabel
                      ><Select v-model="selectedCharacter.heritage"
                        ><SelectTrigger id="heritage"><SelectValue /></SelectTrigger
                        ><SelectContent
                          ><SelectItem value="Human">Humano</SelectItem
                          ><SelectItem value="Fey">Feérico</SelectItem
                          ><SelectItem value="Dwarf">Anão</SelectItem
                          ><SelectItem value="Goblin">Goblin</SelectItem></SelectContent
                        ></Select
                      ></Field
                    ><Field
                      ><FieldLabel for="max-hp">PV máximo</FieldLabel><Input
                        id="max-hp"
                        :model-value="selectedCharacter.maxHp"
                        type="number"
                        min="1"
                        :max="DEFAULT_CHARACTER_MAX_HP"
                        @update:model-value="updateMaxHp"
                      /></Field
                    ></FieldGroup
                  ></CardContent
                ></Card
              >
              <div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                <div class="flex items-center gap-3 rounded-xl border border-border/70 p-4">
                  <CircleDot class="text-primary" /><TypographyText size="sm"
                    >PV atual: {{ currentHp }} /
                    {{ selectedCharacter.health.length }}</TypographyText
                  >
                </div>
                <div class="flex items-center gap-3 rounded-xl border border-border/70 p-4">
                  <Swords class="text-accent-foreground" /><TypographyText size="sm"
                    >Armas: {{ selectedCharacter.masteredWeapons || 'Nenhuma' }}</TypographyText
                  >
                </div>
                <div class="flex items-center gap-3 rounded-xl border border-border/70 p-4">
                  <Backpack class="text-muted-foreground" /><TypographyText size="sm"
                    >Inventário: {{ usedSlots }} / {{ INVENTORY_MAX_SLOTS }} espaços</TypographyText
                  >
                </div>
              </div></TabsContent
            >
            <TabsContent value="notes">
              <Card class="border-border/70 bg-background/30">
                <CardHeader>
                  <CardTitle>9. Anotações</CardTitle>
                  <CardDescription>Espaço livre para anotar o que quiser.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Field>
                    <FieldLabel for="notes" class="sr-only">Anotações</FieldLabel>
                    <Textarea
                      id="notes"
                      v-model="selectedCharacter.notes"
                      :rows="12"
                      placeholder="Escreva suas anotações aqui..."
                    />
                  </Field>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
