import { DEFAULT_CHARACTER_MAX_HP } from '@constants/dashboard.constants'
import {
  createCharacter,
  fetchCharacter,
  fetchCharacters,
  updateCharacter,
} from '@services/character.service'
import { useCharacterStore } from '@stores/character.store'
import type { NewCharacterData } from '@typings/dashboard.types'
import { createInitials } from '@utils/text.utils'
import { storeToRefs } from 'pinia'
import { computed, onMounted } from 'vue'

export function useCharacters() {
  const characterStore = useCharacterStore()
  const { characters, loadStatus, selectedCharacter, selectedCharacterId } =
    storeToRefs(characterStore)

  const isLoading = computed(() => loadStatus.value === 'idle' || loadStatus.value === 'loading')
  const hasLoadError = computed(() => loadStatus.value === 'error')
  const remainingExperience = computed(() =>
    selectedCharacter.value
      ? selectedCharacter.value.experienceTotal - selectedCharacter.value.experienceSpent
      : 0,
  )

  async function loadCharacters(): Promise<void> {
    loadStatus.value = 'loading'
    try {
      characters.value = await fetchCharacters()
      if (!selectedCharacter.value) selectedCharacterId.value = characters.value[0]?.id
      loadStatus.value = 'loaded'
    } catch {
      loadStatus.value = 'error'
    }
  }

  function selectCharacter(id: string): void {
    selectedCharacterId.value = id
  }

  // Only the new sheet is fetched, so edits not saved yet on the other sheets are kept.
  async function addCharacter(data: NewCharacterData): Promise<void> {
    const id = await createCharacter(data)
    characters.value = [...characters.value, await fetchCharacter(id)]
    selectedCharacterId.value = id
  }

  async function saveSelectedCharacter(): Promise<void> {
    const character = selectedCharacter.value
    if (!character) return

    await updateCharacter(character)
    character.initials = createInitials(character.name)
  }

  function addTrait(trait: string): void {
    const character = selectedCharacter.value
    const normalizedTrait = trait.trim()

    if (!character || !normalizedTrait) return

    character.traits = [...character.traits, normalizedTrait]
  }

  function removeTrait(index: number): void {
    const character = selectedCharacter.value
    if (!character) return

    character.traits = character.traits.filter((_, traitIndex) => traitIndex !== index)
  }

  function updateMaxHp(value: string | number): void {
    const character = selectedCharacter.value
    const parsedValue = typeof value === 'number' ? value : Number(value)

    if (!character || !Number.isFinite(parsedValue)) return

    const maxHp = Math.max(1, Math.min(DEFAULT_CHARACTER_MAX_HP, Math.trunc(parsedValue)))
    const currentHp = Math.min(character.health.filter(Boolean).length, maxHp)
    character.maxHp = maxHp
    character.health = Array.from({ length: maxHp }, (_, index) => index < currentHp)
  }

  function updateCurrentHp(value: string | number): void {
    const character = selectedCharacter.value
    const parsedValue = typeof value === 'number' ? value : Number(value)

    if (!character || !Number.isFinite(parsedValue)) return

    const currentHp = Math.max(0, Math.min(character.maxHp, Math.trunc(parsedValue)))
    character.health = character.health.map((_, index) => index < currentHp)
  }

  function toggleHealth(index: number): void {
    const character = selectedCharacter.value
    if (!character) return
    character.health[index] = !character.health[index]
  }

  // Several components call useCharacters(): only the first one to mount loads the sheets.
  onMounted(() => {
    if (loadStatus.value === 'idle') loadCharacters()
  })

  return {
    addCharacter,
    addTrait,
    characters,
    hasLoadError,
    isLoading,
    loadCharacters,
    remainingExperience,
    removeTrait,
    saveSelectedCharacter,
    selectCharacter,
    selectedCharacter,
    toggleHealth,
    updateCurrentHp,
    updateMaxHp,
  }
}
