import { fetchOverview } from '@services/overview.service'
import type { CampaignOverview } from '@typings/dashboard.types'
import type { LoadStatus } from '@typings/load.types'
import { computed, onMounted, ref } from 'vue'

export function useOverview() {
  const overview = ref<CampaignOverview>()
  const loadStatus = ref<LoadStatus>('idle')

  const isLoading = computed(() => loadStatus.value === 'idle' || loadStatus.value === 'loading')
  const hasLoadError = computed(() => loadStatus.value === 'error')

  async function loadOverview(): Promise<void> {
    loadStatus.value = 'loading'
    try {
      overview.value = await fetchOverview()
      loadStatus.value = 'loaded'
    } catch {
      loadStatus.value = 'error'
    }
  }

  onMounted(loadOverview)

  return { hasLoadError, isLoading, loadOverview, overview }
}
