<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { ElResult } from 'element-plus'
import * as L from 'leaflet'

import type { ColoredMarker, MarkerConnection } from '@/entities/marker'
import { MAP_CONFIG } from '@/shared/config'

const props = defineProps<{
  markers: ColoredMarker[]
  connections: MarkerConnection[]
}>()

const emit = defineEmits<{
  'tile-error': []
}>()

const mapContainer = useTemplateRef<HTMLDivElement>('mapContainer')
const mapError = ref<string | null>(null)

let map: L.Map | null = null
let markerLayer: L.LayerGroup | null = null
let connectionLayer: L.LayerGroup | null = null
let didReportTileError = false

const markerLayersById = new Map<number, L.CircleMarker>()

function createPopupContent(marker: ColoredMarker): HTMLElement {
  const container = document.createElement('div')
  container.className = 'marker-popup'

  const title = document.createElement('strong')
  title.textContent = marker.title

  const description = document.createElement('p')
  description.textContent = marker.description

  container.append(title, description)

  return container
}

function reportTileError(): void {
  if (didReportTileError) return

  didReportTileError = true
  emit('tile-error')
}

function renderLayers(): void {
  if (markerLayer === null || connectionLayer === null) return

  markerLayer.clearLayers()
  connectionLayer.clearLayers()
  markerLayersById.clear()

  for (const connection of props.connections) {
    L.polyline(connection.points, {
      color: connection.color,
      weight: 3,
      opacity: 0.78,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(connectionLayer)
  }

  for (const marker of props.markers) {
    const layer = L.circleMarker([marker.latitude, marker.longitude], {
      radius: 8,
      color: '#ffffff',
      weight: 2,
      fillColor: marker.color,
      fillOpacity: 1,
    })
      .bindPopup(createPopupContent(marker), { maxWidth: 280 })
      .addTo(markerLayer)

    markerLayersById.set(marker.id, layer)
  }
}

function fitAll(): void {
  if (map === null || props.markers.length === 0) return

  const bounds = L.latLngBounds(
    props.markers.map((marker) => [marker.latitude, marker.longitude] as [number, number]),
  )

  map.fitBounds(bounds, {
    padding: MAP_CONFIG.fitPadding,
    animate: true,
    duration: 0.75,
  })
}

function focusMarker(id: number): void {
  if (map === null) return

  const layer = markerLayersById.get(id)
  if (layer === undefined) return

  map.flyTo(layer.getLatLng(), Math.max(map.getZoom(), MAP_CONFIG.focusZoom), {
    duration: 0.75,
  })
  layer.openPopup()
}

watch(
  () => [props.markers, props.connections],
  () => renderLayers(),
  { deep: true },
)

onMounted(() => {
  if (mapContainer.value === null) {
    mapError.value = 'Контейнер карты не найден'
    return
  }

  try {
    map = L.map(mapContainer.value, {
      center: MAP_CONFIG.fallbackCenter,
      zoom: MAP_CONFIG.fallbackZoom,
      zoomControl: true,
    })

    L.tileLayer(MAP_CONFIG.tileUrl, {
      attribution: MAP_CONFIG.attribution,
      maxZoom: 19,
    })
      .on('tileerror', reportTileError)
      .addTo(map)

    connectionLayer = L.layerGroup().addTo(map)
    markerLayer = L.layerGroup().addTo(map)

    renderLayers()
    fitAll()
  } catch (error) {
    mapError.value = error instanceof Error ? error.message : 'Не удалось инициализировать карту'
  }
})

onBeforeUnmount(() => {
  map?.remove()
  map = null
  markerLayer = null
  connectionLayer = null
  markerLayersById.clear()
})

defineExpose({ fitAll, focusMarker })
</script>

<template>
  <div class="map-view-shell">
    <div ref="mapContainer" class="map-view" aria-label="Карта объектов" />

    <ElResult
      v-if="mapError"
      class="map-view__error"
      icon="error"
      title="Не удалось инициализировать карту"
      :sub-title="mapError"
    />
  </div>
</template>

<style scoped>
.map-view-shell,
.map-view {
  width: 100%;
  height: 100%;
}

.map-view-shell {
  position: relative;
  overflow: hidden;
  background: var(--el-fill-color-dark);
}

.map-view {
  z-index: 0;
}

.map-view__error {
  position: absolute;
  z-index: 500;
  inset: 0;
  background: var(--el-bg-color);
}

:global(.marker-popup strong) {
  display: block;
  color: var(--el-text-color-primary);
  font-size: 14px;
  line-height: 1.35;
}

:global(.marker-popup p) {
  margin: 6px 0 0;
  color: var(--el-text-color-secondary);
  line-height: 1.45;
}

:global(.leaflet-control-attribution) {
  max-width: calc(100% - 16px);
}
</style>
