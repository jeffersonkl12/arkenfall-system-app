import type { DashboardView } from '@typings/dashboard.types'
import { ref } from 'vue'

const activeView = ref<DashboardView>('overview')

export function useDashboard() {
  function navigate(view: DashboardView): void {
    activeView.value = view
  }

  return { activeView, navigate }
}
