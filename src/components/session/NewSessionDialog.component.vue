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
import { Field, FieldGroup, FieldLabel } from '@components/ui/field'
import { Input } from '@components/ui/input'
import { Textarea } from '@components/ui/textarea'
import type { CampaignSession, NewSessionData } from '@typings/session.types'
import { reactive, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    mode?: 'create' | 'edit'
    session?: CampaignSession
    submitting?: boolean
  }>(),
  { mode: 'create', submitting: false },
)
const emit = defineEmits<{
  'update:open': [value: boolean]
  submit: [session: NewSessionData]
}>()

const sessionForm = reactive<NewSessionData>({
  title: '',
  description: '',
})

function resetForm(): void {
  sessionForm.title = ''
  sessionForm.description = ''
}

function populateForm(session: CampaignSession | undefined): void {
  if (!session) {
    resetForm()
    return
  }

  sessionForm.title = session.title
  sessionForm.description = session.description
}

function handleOpenChange(open: boolean): void {
  emit('update:open', open)
}

function submitSession(): void {
  emit('submit', { ...sessionForm })
}

watch(
  () => props.open,
  (open) => {
    if (open) populateForm(props.session)
    else resetForm()
  },
)

watch(
  () => props.session,
  (session) => {
    if (props.open) populateForm(session)
  },
)
</script>

<template>
  <Dialog :open="open" @update:open="handleOpenChange">
    <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-[38rem]">
      <DialogHeader>
        <DialogTitle>{{ mode === 'edit' ? 'Editar sessão' : 'Criar nova sessão' }}</DialogTitle>
        <DialogDescription>
          {{
            mode === 'edit'
              ? 'Atualize o título e a descrição desta sessão.'
              : 'Defina o título e a descrição básica da próxima sessão.'
          }}
        </DialogDescription>
      </DialogHeader>
      <form class="flex flex-col gap-6" @submit.prevent="submitSession">
        <FieldGroup>
          <Field>
            <FieldLabel for="session-title">Título da sessão</FieldLabel>
            <Input
              id="session-title"
              v-model="sessionForm.title"
              required
              placeholder="A coroa sob as cinzas"
            />
          </Field>
          <Field>
            <FieldLabel for="session-description">Descrição básica</FieldLabel>
            <Textarea
              id="session-description"
              v-model="sessionForm.description"
              required
              placeholder="Resumo curto do que esta sessão representa na campanha..."
              rows="5"
            />
          </Field>
        </FieldGroup>
        <DialogFooter>
          <Button type="button" variant="outline" @click="handleOpenChange(false)">
            Cancelar
          </Button>
          <Button type="submit" :disabled="submitting">{{
            mode === 'edit' ? 'Salvar alterações' : 'Criar sessão'
          }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
