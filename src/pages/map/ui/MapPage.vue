<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'
import { ElAlert, ElCol, ElResult, ElRow } from 'element-plus'
import { storeToRefs } from 'pinia'

import { useMarkerVisibilityStore } from '@/features/marker-visibility'
import { MapView } from '@/widgets/map-view'
import { MarkerSidebar } from '@/widgets/marker-sidebar'

const store = useMarkerVisibilityStore()
const { connections, dataError, visibleMarkers } = storeToRefs(store)

const mapView = useTemplateRef<InstanceType<typeof MapView>>('mapView')
const tileWarningVisible = ref(false)

function handleFocusMarker(markerId: number): void {
  mapView.value?.focusMarker(markerId)
}

async function handleRestore(): Promise<void> {
  await nextTick()
  mapView.value?.fitAll()
}

function handleTileError(): void {
  tileWarningVisible.value = true
}
</script>

<template>
  <ElRow class="map-page" tag="main">
    <ElCol
      class="map-page__map"
      tag="section"
      :xs="24"
      :sm="16"
      :md="17"
      aria-label="Область карты"
    >
      <MapView
        v-if="dataError === null"
        ref="mapView"
        :markers="visibleMarkers"
        :connections="connections"
        @tile-error="handleTileError"
      />

      <ElResult
        v-else
        class="map-page__result"
        icon="error"
        title="Не удалось загрузить объекты"
        :sub-title="dataError ?? ''"
      />

      <ElAlert
        v-if="tileWarningVisible"
        class="map-page__tile-warning"
        type="warning"
        title="Не удалось загрузить часть карты"
        description="Проверьте подключение к сети. Маркеры и панель управления продолжают работать."
        show-icon
        @close="tileWarningVisible = false"
      />
    </ElCol>

    <ElCol class="map-page__sidebar" tag="aside" :xs="24" :sm="8" :md="7">
      <MarkerSidebar @focus-marker="handleFocusMarker" @restore="handleRestore" />
    </ElCol>
  </ElRow>
</template>

<style scoped>
.map-page {
  height: 100dvh;
  overflow: hidden;
  background: var(--el-bg-color-page);
}

.map-page__map,
.map-page__sidebar {
  min-width: 0;
  min-height: 0;
  height: 100%;
}

.map-page__map {
  position: relative;
  background: var(--el-fill-color-dark);
}

.map-page__sidebar {
  background: var(--el-bg-color);
}

.map-page__result {
  height: 100%;
}

.map-page__tile-warning {
  position: absolute;
  z-index: 500;
  top: 16px;
  left: 50%;
  width: min(520px, calc(100% - 32px));
  transform: translateX(-50%);
}

@media (max-width: 767px) {
  .map-page__map {
    height: 55dvh;
  }

  .map-page__sidebar {
    height: 45dvh;
  }
}
</style>
