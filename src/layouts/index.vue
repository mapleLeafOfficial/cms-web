<template>
  <Transition name="layout-fade" mode="out-in">
    <component :is="currentLayout" :key="configStore.navMode" />
  </Transition>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, type Component } from 'vue'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'
import type { NavMode } from '@/types/layout'

const configStore = useSystemConfigStore()

// Lazy load layout components for better performance
const VerticalLayout = defineAsyncComponent(() => import('./modes/VerticalLayout.vue'))
const HorizontalLayout = defineAsyncComponent(() => import('./modes/HorizontalLayout.vue'))
const MixLayout = defineAsyncComponent(() => import('./modes/MixLayout.vue'))

// Layout component mapping
const layoutMap: Record<NavMode, Component> = {
  vertical: VerticalLayout,
  horizontal: HorizontalLayout,
  mix: MixLayout
}

/**
 * Compute current layout component based on navMode
 * Falls back to VerticalLayout if navMode is invalid
 */
const currentLayout = computed(() => {
  const mode = configStore.navMode as NavMode
  return layoutMap[mode] || layoutMap['vertical']
})
</script>

<style scoped>
/* Layout transition animations */
.layout-fade-enter-active,
.layout-fade-leave-active {
  transition: opacity 0.3s ease;
}

.layout-fade-enter-from,
.layout-fade-leave-to {
  opacity: 0;
}
</style>
