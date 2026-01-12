<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'

const loginUserStore = useLoginUserStore()

onMounted(() => {
  loginUserStore.fetchLoginUser()
  
  const systemConfigStore = useSystemConfigStore()
  systemConfigStore.fetchConfigs()
})
</script>

<style scoped>
</style>
