<template>
  <div class="global-sider">
    <div class="logo-bar" v-if="showLogo">
      <el-image v-if="configStore.logo" :src="configStore.logo" class="logo" />
      <el-text v-if="!collapsed" tag="h1" size="large" strong class="text-white">{{ configStore.siteName }}</el-text>
    </div>
    <el-menu
      :default-active="activeMenu"
      mode="vertical"
      class="sider-menu"
      :collapse="collapsed"
    >
      <el-menu-item
        v-for="item in menuItems"
        :key="item.index"
        :index="item.index"
        @click="doMenuClick(item.index)"
      >
        <el-icon><component :is="item.icon" /></el-icon>
        <template #title>{{ item.label }}</template>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'
import { HomeFilled, InfoFilled, Setting } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const configStore = useSystemConfigStore()

const props = defineProps<{
  collapsed?: boolean
  showLogo?: boolean
}>()

const activeMenu = computed(() => route.path)

// TODO: Move menu items to a shared config or fetch from backend
const menuItems = [
  { index: '/', label: '主页', icon: HomeFilled },
  { index: '/about', label: '关于', icon: InfoFilled },
  { index: '/system/config', label: '主题设置', icon: Setting },
]

const doMenuClick = (index: string) => {
  router.push({ path: index })
}
</script>

<style scoped>
.global-sider {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-right: 1px solid #e8e8e8;
}

.logo-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64px;
  background-color: #002140; /* Dark theme default or use primary */
  color: #fff;
  overflow: hidden;
  transition: all 0.3s;
}

.logo {
  width: 32px;
  height: 32px;
  margin-right: 8px;
}

.logo-bar h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
}

.sider-menu {
  border-right: none;
  flex: 1;
}
</style>
