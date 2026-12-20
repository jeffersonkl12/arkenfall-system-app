<script setup lang="ts">
import { Button } from '@components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@components/ui/field'
import { Input } from '@components/ui/input'
import { ITEM_MAX_DURABILITY, ITEM_MIN_DURABILITY } from '@constants/inventory.constants'
import type { InventoryItem, InventoryItemData } from '@typings/dashboard.types'
import { reactive, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    mode?: 'create' | 'edit'
    item?: InventoryItem
    maxSlots: number
  }>(),
  { mode: 'create' },
)
const emit = defineEmits<{
  'update:open': [value: boolean]
  submit: [item: InventoryItemData]
}>()

const itemForm = reactive<InventoryItemData>({
  name: '',
  slots: 1,
  durability: ITEM_MAX_DURABILITY,
})

function populateForm(item: InventoryItem | undefined): void {
  itemForm.name = item?.name ?? ''
  itemForm.slots = item?.slots ?? 1
  itemForm.durability = item?.durability ?? ITEM_MAX_DURABILITY
}

function submitItem(): void {
  emit('submit', {
    name: itemForm.name.trim(),
    slots: Math.max(1, Math.min(props.maxSlots, itemForm.slots)),
    durability: Math.max(ITEM_MIN_DURABILITY, Math.min(ITEM_MAX_DURABILITY, itemForm.durability)),
  })
}

watch(
  () => props.open,
  (open) => {
    if (open) populateForm(props.item)
  },
)
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-[28rem]">
      <DialogHeader>
        <DialogTitle>{{ mode === 'edit' ? 'Editar item' : 'Adicionar item' }}</DialogTitle>
        <DialogDescription>
          {{
            mode === 'edit'
              ? 'Atualize o nome, os espaços ocupados e a durabilidade do item.'
              : 'Todo item começa com durabilidade máxima e perde pontos com o uso.'
          }}
        </DialogDescription>
      </DialogHeader>
      <form class="flex flex-col gap-6" @submit.prevent="submitItem">
        <FieldGroup>
          <Field>
            <FieldLabel for="item-name">Nome do item</FieldLabel>
            <Input id="item-name" v-model="itemForm.name" required placeholder="Corda de seda" />
          </Field>
          <FieldGroup class="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel for="item-slots">Espaços ocupados</FieldLabel>
              <Input
                id="item-slots"
                v-model.number="itemForm.slots"
                type="number"
                min="1"
                :max="maxSlots"
                required
              />
              <FieldDescription>{{ maxSlots }} disponíveis.</FieldDescription>
            </Field>
            <Field v-if="mode === 'edit'">
              <FieldLabel for="item-durability">Durabilidade</FieldLabel>
              <Input
                id="item-durability"
                v-model.number="itemForm.durability"
                type="number"
                :min="ITEM_MIN_DURABILITY"
                :max="ITEM_MAX_DURABILITY"
                required
              />
              <FieldDescription
                >De {{ ITEM_MIN_DURABILITY }} a {{ ITEM_MAX_DURABILITY }}.</FieldDescription
              >
            </Field>
          </FieldGroup>
        </FieldGroup>
        <DialogFooter>
          <Button type="button" variant="outline" @click="emit('update:open', false)">
            Cancelar
          </Button>
          <Button type="submit">{{
            mode === 'edit' ? 'Salvar alterações' : 'Adicionar item'
          }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
