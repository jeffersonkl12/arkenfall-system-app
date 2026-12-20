<script setup lang="ts">
import InventoryItemDialog from '@components/inventory/InventoryItemDialog.component.vue'
import { Badge } from '@components/ui/badge'
import { Button } from '@components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@components/ui/empty'
import { TypographyText } from '@components/ui/typography'
import { useInventory } from '@composables/inventory.composable'
import {
  INVENTORY_MAX_SLOTS,
  ITEM_MAX_DURABILITY,
  ITEM_MIN_DURABILITY,
} from '@constants/inventory.constants'
import { Minus, Pencil, Plus, Trash2 } from '@lucide/vue'
import type { InventoryItem, InventoryItemData } from '@typings/dashboard.types'
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'

const {
  addItem,
  availableSlotsFor,
  freeSlots,
  items,
  removeItem,
  selectedCharacter,
  slotMap,
  updateItem,
  usedSlots,
  wearItem,
} = useInventory()

const isDialogOpen = ref(false)
const editingItem = ref<InventoryItem>()
const dialogMode = computed(() => (editingItem.value ? 'edit' : 'create'))
const dialogMaxSlots = computed(() => availableSlotsFor(editingItem.value?.id))

function openCreateDialog(): void {
  editingItem.value = undefined
  isDialogOpen.value = true
}

function openEditDialog(item: InventoryItem): void {
  editingItem.value = item
  isDialogOpen.value = true
}

async function submitItem(data: InventoryItemData): Promise<void> {
  const itemId = editingItem.value?.id

  try {
    const saved = itemId ? await updateItem(itemId, data) : await addItem(data)

    if (!saved) {
      toast.error('Não há espaço suficiente no inventário.')
      return
    }

    isDialogOpen.value = false
    toast.success(itemId ? 'Item atualizado.' : 'Item adicionado ao inventário.')
  } catch {
    toast.error('Não foi possível salvar o item.', { description: 'Tente novamente em instantes.' })
  }
}

async function deleteItem(item: InventoryItem): Promise<void> {
  try {
    await removeItem(item.id)
    toast.success(`${item.name} removido do inventário.`)
  } catch {
    toast.error('Não foi possível remover o item.', {
      description: 'Tente novamente em instantes.',
    })
  }
}

async function wearDownItem(item: InventoryItem): Promise<void> {
  try {
    await wearItem(item)
  } catch {
    toast.error('Não foi possível desgastar o item.', {
      description: 'Tente novamente em instantes.',
    })
  }
}
</script>

<template>
  <Card v-if="selectedCharacter" class="border-border/70 bg-background/30">
    <CardHeader class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex flex-col gap-1.5">
        <CardTitle>6. Inventário</CardTitle>
        <CardDescription>
          {{ usedSlots }} de {{ INVENTORY_MAX_SLOTS }} espaços ocupados.
        </CardDescription>
      </div>
      <Button
        size="sm"
        class="w-full sm:w-auto"
        :disabled="freeSlots === 0"
        @click="openCreateDialog"
      >
        <Plus data-icon="inline-start" />Adicionar item
      </Button>
    </CardHeader>
    <CardContent class="flex flex-col gap-5">
      <div class="grid grid-cols-6 gap-2">
        <div
          v-for="(itemId, index) in slotMap"
          :key="index"
          class="h-8 rounded-lg border"
          :class="
            itemId
              ? 'border-primary/40 bg-primary/15'
              : 'border-dashed border-border/80 bg-background/20'
          "
        />
      </div>
      <Empty v-if="items.length === 0" class="border border-dashed border-border/70">
        <EmptyHeader>
          <EmptyTitle>Inventário vazio</EmptyTitle>
          <EmptyDescription>Adicione o primeiro item para começar.</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <ul v-else class="flex flex-col gap-2">
        <li
          v-for="item in items"
          :key="item.id"
          class="flex flex-col gap-3 rounded-xl border border-border/70 p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex items-center gap-2">
              <TypographyText size="md" class="truncate">{{ item.name }}</TypographyText>
              <Badge variant="secondary">{{ item.slots }} esp.</Badge>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="flex gap-1"
                role="img"
                :aria-label="`Durabilidade ${item.durability} de ${ITEM_MAX_DURABILITY}`"
              >
                <span
                  v-for="point in ITEM_MAX_DURABILITY"
                  :key="point"
                  class="size-2 rounded-full"
                  :class="point <= item.durability ? 'bg-primary' : 'bg-muted'"
                />
              </span>
              <TypographyText size="caption" tone="muted">
                {{ item.durability }}/{{ ITEM_MAX_DURABILITY }}
              </TypographyText>
            </div>
          </div>
          <div class="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Desgastar item"
              :disabled="item.durability <= ITEM_MIN_DURABILITY"
              @click="wearDownItem(item)"
            >
              <Minus />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Editar item"
              @click="openEditDialog(item)"
            >
              <Pencil />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Remover item" @click="deleteItem(item)">
              <Trash2 />
            </Button>
          </div>
        </li>
      </ul>
    </CardContent>
    <InventoryItemDialog
      v-model:open="isDialogOpen"
      :mode="dialogMode"
      :item="editingItem"
      :max-slots="dialogMaxSlots"
      @submit="submitItem"
    />
  </Card>
</template>
