<script setup lang="ts">
import { ElConfigProvider } from 'element-plus'
import ru from 'element-plus/es/locale/lang/ru'

import { MapPage } from '@/pages/map'
</script>

<template>
  <ElConfigProvider :locale="ru">
    <MapPage />
  </ElConfigProvider>
</template>
