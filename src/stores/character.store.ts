import type { PlayerCharacter } from '@typings/dashboard.types'
import type { LoadStatus } from '@typings/load.types'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

// Shared by the sheet screen and the inventory, which edit the selected character.
export const useCharacterStore = defineStore('character', () => {
  const characters = ref<PlayerCharacter[]>([])
  const selectedCharacterId = ref<string>()
  const loadStatus = ref<LoadStatus>('idle')
  const selectedCharacter = computed(() =>
    characters.value.find((character) => character.id === selectedCharacterId.value),
  )

  return { characters, loadStatus, selectedCharacter, selectedCharacterId }
})
