<template>
  <div class="mix-layout" :class="{ 'is-mobile': isMobile }">
    <el-container style="min-height: 100vh">
      <!-- Mobile Drawer Menu -->
      <el-drawer
        v-if="isMobile"
        v-model="drawerVisible"
        :with-header="false"
        direction="ltr"
        size="256px"
        class="mobile-drawer"
        @close="onDrawerClose"
      >
        <div class="drawer-sider">
          <div class="logo-bar">
            <el-image v-if="configStore.logo" :src="logoUrl" class="logo" />
            <span class="site-name">{{ configStore.siteName }}</span>
          </div>
          <el-menu
            :default-active="activeMenu"
            mode="vertical"
            class="drawer-menu"
            @select="onMobileMenuSelect"
          >
            <template v-for="item in menuItems" :key="item.index">
              <el-sub-menu v-if="item.children?.length" :index="item.index">
                <template #title>
                  <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
                  <span>{{ item.label }}</span>
                </template>
                <el-menu-item
                  v-for="child in item.children"
                  :key="child.index"
                  :index="child.index"
                >
                  {{ child.label }}
                </el-menu-item>
              </el-sub-menu>
              <el-menu-item v-else :index="item.index">
                <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
                <template #title>{{ item.label }}</template>
              </el-menu-item>
            </template>
          </el-menu>
        </div>
      </el-drawer>

      <!-- Header with Logo and Top-Level Menu -->
      <el-header class="header" height="60px">
        <!-- Mobile menu trigger -->
        <div v-if="isMobile" class="menu-trigger" @click="drawerVisible = true">
          <el-icon :size="20"><Menu /></el-icon>
        </div>

        <!-- Logo Area (Desktop) -->
        <div v-if="!isMobile" class="logo-area" @click="router.push('/')">
          <el-image v-if="configStore.logo" :src="logoUrl" class="logo" />
          <span class="site-name">{{ configStore.siteName }}</span>
        </div>

        <!-- Top-Level Navigation Menu (Desktop) -->
        <el-menu
          v-if="!isMobile"
          :default-active="activeTopMenu"
          mode="horizontal"
          :ellipsis="false"
          class="header-menu"
          @select="onTopMenuSelect"
        >
          <el-menu-item
            v-for="item in topLevelMenuItems"
            :key="item.index"
            :index="item.index"
          >
            <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
            <span>{{ item.label }}</span>
          </el-menu-item>
        </el-menu>

        <!-- User Area -->
        <div class="header-right">
          <div v-if="loginUserStore.loginUser.id" class="user-info">
            <el-text class="user-name">{{ loginUserStore.loginUser.userName }}</el-text>
            <el-button link @click="goToSettings">设置</el-button>
          </div>
          <div v-else>
            <el-button type="primary" @click="goToLogin">登录</el-button>
          </div>
        </div>
      </el-header>

      <el-container>
        <!-- Sidebar with Sub-Menu (Desktop, only when has children) -->
        <el-aside
          v-if="!isMobile && showSidebar"
          :width="collapsed ? '64px' : '200px'"
          class="sidebar"
        >
          <el-menu
            :default-active="activeMenu"
            mode="vertical"
            :collapse="collapsed"
            class="sidebar-menu"
            @select="onSubMenuSelect"
          >
            <el-menu-item
              v-for="item in subMenuItems"
              :key="item.index"
              :index="item.index"
            >
              <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
              <template #title>{{ item.label }}</template>
            </el-menu-item>
          </el-menu>
        </el-aside>

        <!-- Main Content -->
        <el-main class="main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { menuItems, getTopLevelMenuItems, getSubMenuItems, findTopMenuByPath } from '@/components/MenuConfig'
import { Menu } from '@element-plus/icons-vue'
import type { MenuItem } from '@/types/layout'
import { getResourceUrl } from '@/constants'

const router = useRouter()
const route = useRoute()
const configStore = useSystemConfigStore()
const loginUserStore = useLoginUserStore()

// 计算 logo URL
const logoUrl = computed(() => getResourceUrl(configStore.logo))

// Mobile detection
const isMobile = ref(false)
const MOBILE_BREAKPOINT = 768

const checkMobile = () => {
  try {
    isMobile.value = window.innerWidth < MOBILE_BREAKPOINT
  } catch (e) {
    console.warn('Failed to detect screen width, defaulting to desktop mode')
    isMobile.value = false
  }
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

// Sidebar collapse state
const collapsed = ref(false)

// Mobile drawer state
const drawerVisible = ref(false)

const onDrawerClose = () => {
  drawerVisible.value = false
}

// Active menu tracking
const activeMenu = computed(() => route.path)

// Top-level menu items (without children details)
const topLevelMenuItems = computed<MenuItem[]>(() => getTopLevelMenuItems())

// Active top-level menu (based on current route)
const activeTopMenu = ref<string>(findTopMenuByPath(route.path))

// Sub-menu items for the currently selected top-level menu
const subMenuItems = computed<MenuItem[]>(() => getSubMenuItems(activeTopMenu.value))

// Whether to show sidebar (only when there are sub-menu items)
const showSidebar = computed(() => subMenuItems.value.length > 0)

// Handle top-level menu selection
const onTopMenuSelect = (index: string) => {
  activeTopMenu.value = index
  
  // Find the menu item
  const menuItem = menuItems.find(item => item.index === index)
  
  if (menuItem?.children?.length) {
    // If has children, navigate to first child
    router.push(menuItem.children[0].index)
  } else {
    // If no children, navigate directly
    router.push(index)
  }
}

// Handle sub-menu selection
const onSubMenuSelect = (index: string) => {
  router.push(index)
}

// Handle mobile menu selection (full menu with children)
const onMobileMenuSelect = (index: string) => {
  router.push(index)
  drawerVisible.value = false
}

// Watch route changes to update active top menu and close drawer
watch(() => route.path, (newPath) => {
  activeTopMenu.value = findTopMenuByPath(newPath)
  
  if (isMobile.value && drawerVisible.value) {
    drawerVisible.value = false
  }
}, { immediate: true })

// Navigation helpers
const goToSettings = () => {
  router.push('/system/config')
}

const goToLogin = () => {
  router.push('/user/login')
}
</script>

<style scoped>
.mix-layout {
  min-height: 100vh;
  background-color: #f0f2f5;
}

/* Header styles */
.header {
  display: flex;
  align-items: center;
  background-color: var(--header-bg-color);
  padding: 0 16px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  transition: background-color 0.3s ease;
}

.menu-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  cursor: pointer;
  border-radius: 4px;
  color: var(--header-text-color);
  transition: background-color 0.3s, color 0.3s;
}

.menu-trigger:hover {
  background-color: rgba(0, 0, 0, 0.04);
  color: var(--header-text-color-hover);
}

/* Logo Area */
.logo-area {
  display: flex;
  align-items: center;
  height: 100%;
  padding-right: 24px;
  cursor: pointer;
  flex-shrink: 0;
}

.logo {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
}

.site-name {
  margin-left: 12px;
  font-size: 18px;
  font-weight: 600;
  color: var(--header-text-color);
  white-space: nowrap;
}

/* Header Menu - Top Level Only */
.header-menu {
  flex: 1;
  border-bottom: none;
  background-color: transparent;
  height: 60px;
  line-height: 60px;
}

:deep(.header-menu .el-menu-item) {
  color: var(--header-text-color);
  opacity: 0.85;
  border-bottom: none;
  height: 60px;
  line-height: 60px;
}

:deep(.header-menu .el-menu-item:hover) {
  color: var(--header-text-color-hover);
  opacity: 1;
  background-color: rgba(0, 0, 0, 0.04);
}

:deep(.header-menu .el-menu-item.is-active) {
  color: var(--header-text-color-hover);
  opacity: 1;
  border-bottom: 2px solid #409EFF;
}

/* Header Right */
.header-right {
  display: flex;
  align-items: center;
  margin-left: auto;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  color: var(--header-text-color);
}

:deep(.header-right .el-button--link) {
  color: var(--header-text-color);
  opacity: 0.85;
}

:deep(.header-right .el-button--link:hover) {
  color: var(--header-text-color-hover);
  opacity: 1;
}

/* Sidebar styles - Sub Menu */
.sidebar {
  background-color: var(--sidebar-bg-color);
  transition: width 0.3s ease, background-color 0.3s ease;
  overflow: hidden;
}

.sidebar-menu {
  border-right: none;
  background-color: var(--sidebar-bg-color);
  height: calc(100vh - 60px);
  overflow-y: auto;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 200px;
}

:deep(.sidebar-menu .el-menu-item) {
  color: rgba(255, 255, 255, 0.65);
}

:deep(.sidebar-menu .el-menu-item:hover) {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.08);
}

:deep(.sidebar-menu .el-menu-item.is-active) {
  color: #fff;
  background-color: var(--el-color-primary);
}

/* Main content */
.main-content {
  padding: 24px;
  background-color: #f0f2f5;
  min-height: calc(100vh - 60px);
}

/* Mobile drawer styles */
.mobile-drawer :deep(.el-drawer__body) {
  padding: 0;
}

.drawer-sider {
  height: 100%;
  background-color: var(--sidebar-bg-color);
}

.drawer-sider .logo-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  padding: 0 16px;
  background-color: color-mix(in srgb, var(--sidebar-bg-color), black 15%);
  overflow: hidden;
}

.drawer-menu {
  border-right: none;
  background-color: var(--sidebar-bg-color);
}

:deep(.drawer-menu .el-menu-item),
:deep(.drawer-menu .el-sub-menu__title) {
  color: rgba(255, 255, 255, 0.65);
}

:deep(.drawer-menu .el-menu-item:hover),
:deep(.drawer-menu .el-sub-menu__title:hover) {
  color: #fff;
}

:deep(.drawer-menu .el-menu-item.is-active) {
  color: #fff;
  background-color: var(--el-color-primary);
}

:deep(.drawer-menu .el-sub-menu .el-menu) {
  background-color: color-mix(in srgb, var(--sidebar-bg-color), black 20%);
}

/* Mobile specific */
.is-mobile .header {
  padding: 0 12px;
}

.is-mobile .main-content {
  padding: 16px;
}
</style>
