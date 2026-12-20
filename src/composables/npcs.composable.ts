import { createNpc, fetchNpcs } from '@services/npc.service'
import type { NewNpcData, Npc } from '@typings/dashboard.types'
import type { LoadStatus } from '@typings/load.types'
import { computed, onMounted, ref } from 'vue'

export function useNpcs() {
  const npcs = ref<Npc[]>([])
  const loadStatus = ref<LoadStatus>('idle')

  const isLoading = computed(() => loadStatus.value === 'idle' || loadStatus.value === 'loading')
  const hasLoadError = computed(() => loadStatus.value === 'error')

  async function refreshNpcs(): Promise<void> {
    npcs.value = await fetchNpcs()
  }

  async function loadNpcs(): Promise<void> {
    loadStatus.value = 'loading'
    try {
      await refreshNpcs()
      loadStatus.value = 'loaded'
    } catch {
      loadStatus.value = 'error'
    }
  }

  async function addNpc(data: NewNpcData): Promise<void> {
    await createNpc(data)
    await refreshNpcs()
  }

  onMounted(loadNpcs)

  return { addNpc, hasLoadError, isLoading, loadNpcs, npcs }
}
