import {
  createPlace,
  deletePlace as deletePlaceRecord,
  fetchPlaces,
  updatePlace as updatePlaceRecord,
} from '@services/place.service'
import type { NewPlaceData, Place } from '@typings/dashboard.types'
import type { LoadStatus } from '@typings/load.types'
import { computed, onMounted, ref } from 'vue'

export function usePlaces() {
  const places = ref<Place[]>([])
  const loadStatus = ref<LoadStatus>('idle')

  const isLoading = computed(() => loadStatus.value === 'idle' || loadStatus.value === 'loading')
  const hasLoadError = computed(() => loadStatus.value === 'error')

  async function loadPlaces(): Promise<void> {
    loadStatus.value = 'loading'
    try {
      places.value = await fetchPlaces()
      loadStatus.value = 'loaded'
    } catch {
      loadStatus.value = 'error'
    }
  }

  async function refreshPlaces(): Promise<void> {
    places.value = await fetchPlaces()
  }

  async function addPlace(data: NewPlaceData): Promise<void> {
    await createPlace(data)
    await refreshPlaces()
  }

  async function updatePlace(id: string, data: NewPlaceData): Promise<void> {
    await updatePlaceRecord(id, data)
    await refreshPlaces()
  }

  async function deletePlace(id: string): Promise<void> {
    await deletePlaceRecord(id)
    await refreshPlaces()
  }

  onMounted(loadPlaces)

  return { addPlace, deletePlace, hasLoadError, isLoading, loadPlaces, places, updatePlace }
}
