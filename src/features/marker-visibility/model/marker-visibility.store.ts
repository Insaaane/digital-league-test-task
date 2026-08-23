import { computed, readonly, ref } from 'vue'
import { defineStore } from 'pinia'

import {
  buildConnections,
  createColoredMarkers,
  rawMarkerData,
  validateMarkers,
  type ColoredMarker,
} from '@/entities/marker'

interface InitialMarkerState {
  markers: ColoredMarker[]
  error: string | null
}

function createInitialMarkerState(): InitialMarkerState {
  try {
    return {
      markers: createColoredMarkers(validateMarkers(rawMarkerData)),
      error: null,
    }
  } catch (error) {
    return {
      markers: [],
      error: error instanceof Error ? error.message : 'Не удалось обработать исходные данные',
    }
  }
}

const initialState = createInitialMarkerState()

function createVisibilityMap(visible: boolean): Record<number, boolean> {
  return Object.fromEntries(initialState.markers.map((marker) => [marker.id, visible]))
}

export const useMarkerVisibilityStore = defineStore('marker-visibility', () => {
  const visibilityById = ref<Record<number, boolean>>(createVisibilityMap(true))
  const isCleared = ref(false)
  const dataError = ref(initialState.error)

  const allMarkers = readonly(initialState.markers)
  const sidebarMarkers = computed(() => (isCleared.value ? [] : initialState.markers))
  const visibleMarkers = computed(() =>
    initialState.markers.filter((marker) => visibilityById.value[marker.id] === true),
  )
  const connections = computed(() => buildConnections(visibleMarkers.value))

  function isMarkerVisible(id: number): boolean {
    return visibilityById.value[id] === true
  }

  function toggleMarker(id: number, visible: boolean): void {
    if (!(id in visibilityById.value) || isCleared.value) return

    visibilityById.value[id] = visible
  }

  function clearAll(): void {
    visibilityById.value = createVisibilityMap(false)
    isCleared.value = true
  }

  function restoreAll(): void {
    visibilityById.value = createVisibilityMap(true)
    isCleared.value = false
  }

  return {
    allMarkers,
    sidebarMarkers,
    visibleMarkers,
    connections,
    visibilityById,
    isCleared,
    dataError,
    isMarkerVisible,
    toggleMarker,
    clearAll,
    restoreAll,
  }
})
