<script setup lang="ts">
import { LocationFilled } from '@element-plus/icons-vue'
import { ElCard, ElCheckbox, ElIcon, ElSpace, ElText, type CheckboxValueType } from 'element-plus'

import type { ColoredMarker } from '../model/types'

const props = defineProps<{
  marker: ColoredMarker
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [visible: boolean]
  focus: []
}>()

const cardBodyStyle = { padding: '16px' }

function requestFocus(): void {
  if (props.visible) emit('focus')
}

function handleCardKeydown(event: KeyboardEvent): void {
  if (event.target !== event.currentTarget) return

  event.preventDefault()
  requestFocus()
}

function handleVisibilityChange(value: CheckboxValueType): void {
  emit('update:visible', value === true)
}
</script>

<template>
  <ElCard
    class="marker-card"
    :class="{ 'marker-card--disabled': !props.visible }"
    :body-style="cardBodyStyle"
    :shadow="props.visible ? 'hover' : 'never'"
    :role="props.visible ? 'button' : undefined"
    :tabindex="props.visible ? 0 : -1"
    @click="requestFocus"
    @keydown.enter="handleCardKeydown"
    @keydown.space="handleCardKeydown"
  >
    <ElSpace class="marker-card__layout" alignment="center" :size="12">
      <ElCheckbox
        :model-value="props.visible"
        :aria-label="`Показать ${props.marker.title}`"
        @click.stop
        @change="handleVisibilityChange"
      />

      <ElIcon :size="18" :color="props.marker.color" aria-hidden="true">
        <LocationFilled />
      </ElIcon>

      <ElSpace class="marker-card__content" :size="4" fill>
        <ElText tag="strong">{{ props.marker.title }}</ElText>
        <ElText class="marker-card__description" tag="p" type="info">
          {{ props.marker.description }}
        </ElText>
      </ElSpace>
    </ElSpace>
  </ElCard>
</template>

<style scoped>
.marker-card {
  cursor: pointer;
}

.marker-card:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.marker-card--disabled {
  cursor: default;
  opacity: 0.55;
}

.marker-card__layout,
.marker-card__content {
  width: 100%;
}
</style>
