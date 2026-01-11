<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useLoginUserStore } from '@/stores/useLoginUserStore'

const loginUserStore = useLoginUserStore()

onMounted(() => {
  loginUserStore.fetchLoginUser()
})
</script>

<style scoped>
</style>
