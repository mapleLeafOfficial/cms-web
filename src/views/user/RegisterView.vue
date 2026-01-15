<template>
  <component :is="currentRegisterComponent" mode="register" />
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'
import DefaultLoginStyle from '@/components/login-styles/DefaultLoginStyle.vue'
import ModernLoginStyle from '@/components/login-styles/ModernLoginStyle.vue'
import GlassmorphismLoginStyle from '@/components/login-styles/GlassmorphismLoginStyle.vue'
import GradientLoginStyle from '@/components/login-styles/GradientLoginStyle.vue'
import SplitScreenLoginStyle from '@/components/login-styles/SplitScreenLoginStyle.vue'
import BentoLoginStyle from '@/components/login-styles/BentoLoginStyle.vue'

const configStore = useSystemConfigStore()

// 根据配置动态选择注册组件
const currentRegisterComponent = computed(() => {
  switch (configStore.loginStyle) {
    case 'modern':
      return ModernLoginStyle
    case 'glassmorphism':
      return GlassmorphismLoginStyle
    case 'gradient':
      return GradientLoginStyle
    case 'split-screen':
      return SplitScreenLoginStyle
    case 'bento':
      return BentoLoginStyle
    case 'default':
    default:
      // 默认样式使用原始的玻璃态设计，支持布局和背景图配置
      return DefaultLoginStyle
  }
})

onMounted(async () => {
  await configStore.fetchConfigs()
})
</script>
