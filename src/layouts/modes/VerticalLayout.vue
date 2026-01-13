<template>
  <div class="vertical-layout" :class="{ 'is-mobile': isMobile }">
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
            @select="onMenuSelect"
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

      <!-- Desktop Sidebar -->
      <el-aside
        v-if="!isMobile"
        :width="collapsed ? '64px' : '220px'"
        class="sidebar"
      >
        <div class="logo-bar" :class="{ collapsed }">
          <el-image v-if="configStore.logo" :src="logoUrl" class="logo" />
          <span v-if="!collapsed" class="site-name">{{ configStore.siteName }}</span>
        </div>
        <el-menu
          :default-active="activeMenu"
          mode="vertical"
          :collapse="collapsed"
          class="sidebar-menu"
          @select="onMenuSelect"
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
      </el-aside>

      <el-container>
        <!-- Header without navigation menu -->
        <el-header class="header" height="60px">
          <!-- Mobile menu trigger -->
          <div v-if="isMobile" class="menu-trigger" @click="drawerVisible = true">
            <el-icon :size="20"><Menu /></el-icon>
          </div>
          <!-- Desktop collapse trigger -->
          <div v-else class="collapse-trigger" @click="toggleCollapse">
            <el-icon :size="20">
              <Expand v-if="collapsed" />
              <Fold v-else />
            </el-icon>
          </div>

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
import { menuItems } from '@/components/MenuConfig'
import { Menu, Fold, Expand } from '@element-plus/icons-vue'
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

const toggleCollapse = () => {
  collapsed.value = !collapsed.value
}

// Mobile drawer state
const drawerVisible = ref(false)

const onDrawerClose = () => {
  drawerVisible.value = false
}

// Active menu tracking
const activeMenu = computed(() => route.path)

// Menu selection handler
const onMenuSelect = (index: string) => {
  router.push(index)
  // Close drawer on mobile after navigation
  if (isMobile.value) {
    drawerVisible.value = false
  }
}

// Watch route changes to close drawer
watch(() => route.path, () => {
  if (isMobile.value && drawerVisible.value) {
    drawerVisible.value = false
  }
})

// Navigation helpers
const goToSettings = () => {
  router.push('/system/config')
}

const goToLogin = () => {
  router.push('/user/login')
}
</script>


<style scoped>
.vertical-layout {
  min-height: 100vh;
  background-color: #f0f2f5;
}

/* Sidebar styles */
.sidebar {
  background-color: var(--sidebar-bg-color);
  transition: width 0.3s ease, background-color 0.3s ease;
  overflow: hidden;
}

.logo-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  padding: 0 16px;
  background-color: color-mix(in srgb, var(--sidebar-bg-color), black 15%);
  overflow: hidden;
  transition: all 0.3s ease;
}

.logo-bar.collapsed {
  padding: 0 8px;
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
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-menu {
  border-right: none;
  background-color: var(--sidebar-bg-color);
  height: calc(100vh - 60px);
  overflow-y: auto;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 220px;
}

:deep(.sidebar-menu .el-menu-item),
:deep(.sidebar-menu .el-sub-menu__title) {
  color: rgba(255, 255, 255, 0.65);
}

:deep(.sidebar-menu .el-menu-item:hover),
:deep(.sidebar-menu .el-sub-menu__title:hover) {
  color: #fff;
  background-color: transparent;
}

:deep(.sidebar-menu .el-menu-item.is-active) {
  color: #fff;
  background-color: var(--el-color-primary);
}

:deep(.sidebar-menu .el-sub-menu .el-menu) {
  background-color: color-mix(in srgb, var(--sidebar-bg-color), black 20%);
}

/* Header styles */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: var(--header-bg-color);
  padding: 0 16px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  transition: background-color 0.3s ease;
}

.menu-trigger,
.collapse-trigger {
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

.menu-trigger:hover,
.collapse-trigger:hover {
  background-color: rgba(0, 0, 0, 0.04);
  color: var(--header-text-color-hover);
}

.header-right {
  display: flex;
  align-items: center;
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
