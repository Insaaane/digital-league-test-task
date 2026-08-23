<script setup lang="ts">
import { Delete, Search } from '@element-plus/icons-vue'
import {
  ElButton,
  ElCol,
  ElContainer,
  ElDivider,
  ElEmpty,
  ElHeader,
  ElRow,
  ElScrollbar,
  ElSpace,
  ElTag,
  ElText,
} from 'element-plus'
import { storeToRefs } from 'pinia'

import { MarkerCard } from '@/entities/marker'
import { useMarkerVisibilityStore } from '@/features/marker-visibility'

const emit = defineEmits<{
  'focus-marker': [markerId: number]
  restore: []
}>()

const store = useMarkerVisibilityStore()
const { isCleared, sidebarMarkers, visibilityById } = storeToRefs(store)

function handleVisibilityChange(id: number, visible: boolean): void {
  store.toggleMarker(id, visible)
}

function handleClear(): void {
  store.clearAll()
}

function handleRestore(): void {
  store.restoreAll()
  emit('restore')
}
</script>

<template>
  <ElContainer class="marker-sidebar" direction="vertical" aria-labelledby="marker-sidebar-title">
    <ElHeader class="marker-sidebar__header" height="auto">
      <ElSpace direction="vertical" alignment="stretch" :size="16" fill>
        <ElSpace direction="vertical" alignment="flex-start" :size="12">
          <ElText type="primary" tag="h1" size="large">Интерактивная карта</ElText>
          <ElText id="marker-sidebar-title" tag="h2" size="large">Объекты на карте</ElText>
        </ElSpace>

        <ElRow :gutter="12">
          <ElCol :span="8">
            <ElButton
              class="marker-sidebar__button"
              type="danger"
              plain
              :icon="Delete"
              @click="handleClear"
            >
              Очистить
            </ElButton>
          </ElCol>

          <ElCol :span="8">
            <ElButton
              class="marker-sidebar__button"
              type="primary"
              :icon="Search"
              @click="handleRestore"
            >
              Поиск
            </ElButton>
          </ElCol>

          <ElCol :span="8">
            <ElTag class="marker-sidebar__button" type="info" effect="plain" size="large">
              Объектов: {{ sidebarMarkers.length }}
            </ElTag>
          </ElCol>
        </ElRow>
      </ElSpace>
    </ElHeader>

    <ElDivider class="marker-sidebar__divider" />

    <ElScrollbar v-if="!isCleared" class="marker-sidebar__content">
      <ElSpace
        class="marker-sidebar__list"
        direction="vertical"
        alignment="stretch"
        :size="12"
        fill
      >
        <MarkerCard
          v-for="marker in sidebarMarkers"
          :key="marker.id"
          :marker="marker"
          :visible="visibilityById[marker.id] === true"
          @update:visible="handleVisibilityChange(marker.id, $event)"
          @focus="emit('focus-marker', marker.id)"
        />
      </ElSpace>
    </ElScrollbar>

    <ElEmpty
      v-else
      class="marker-sidebar__empty"
      :image-size="96"
      description="Список очищен. Нажмите «Поиск», чтобы восстановить объекты."
    />
  </ElContainer>
</template>

<style scoped>
.marker-sidebar {
  width: 100%;
  height: 100%;
  min-height: 0;
  background: var(--el-bg-color);
}

.marker-sidebar__header {
  padding-top: 20px;
  padding-bottom: 20px;
}

.marker-sidebar__count {
  text-align: right;
}

.marker-sidebar__button {
  width: 100%;
}

.marker-sidebar__list {
  width: 100%;
}

.marker-sidebar__divider {
  margin: 0;
}

.marker-sidebar__content,
.marker-sidebar__empty {
  flex: 1;
  min-height: 0;
  padding: 20px;
}
</style>
