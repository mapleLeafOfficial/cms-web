<template>
  <div class="mix-layout" :class="{ 'is-mobile': isMobile }">
    <el-container style="min-height: 100vh">
      <!-- Mobile Drawer Menu -->
      <el-drawer
        v-if="isMobile"
        v-model="drawerVisible"
        :with-header="false"
        direction="ltr"
        size="280px"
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
      <el-header class="header" height="64px">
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
            <el-dropdown trigger="click">
              <div class="avatar-container">
                <el-avatar
                  v-if="loginUserStore.loginUser.userAvatar"
                  :src="avatarUrl"
                  :size="36"
                />
                <el-avatar v-else :size="36">
                  {{ loginUserStore.loginUser.userName?.charAt(0) || 'U' }}
                </el-avatar>
                <span v-if="!isMobile" class="user-name">{{ loginUserStore.loginUser.userName }}</span>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="goToProfile">
                    <el-icon><User /></el-icon>
                    个人中心
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">
                    <el-icon><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { useMenuStore } from '@/stores/useMenuStore'
import { useDynamicMenu, getTopLevelMenuItems, getSubMenuItems, findTopMenuByPath } from '@/components/MenuConfig'
import { Menu, User, SwitchButton } from '@element-plus/icons-vue'
import type { MenuItem } from '@/types/layout'
import { getResourceUrl } from '@/constants'
import { logout as logoutApi } from '@/api/renzhengjiekou'

const router = useRouter()
const route = useRoute()
const configStore = useSystemConfigStore()
const loginUserStore = useLoginUserStore()
const menuStore = useMenuStore()

// 动态菜单
const { menuItems } = useDynamicMenu()

// 计算 logo URL
const logoUrl = computed(() => getResourceUrl(configStore.logo))

// 计算头像 URL
const avatarUrl = computed(() => getResourceUrl(loginUserStore.loginUser.userAvatar || ''))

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
  const menuItem = topLevelMenuItems.value.find(item => item.index === index)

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

const goToProfile = () => {
  router.push('/user/profile')
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await logoutApi()
    localStorage.removeItem('token')
    loginUserStore.clearLoginUser()
    menuStore.resetRoutes()
    ElMessage.success('已退出登录')
    router.push('/user/login')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('退出登录失败:', error)
      localStorage.removeItem('token')
      loginUserStore.clearLoginUser()
      menuStore.resetRoutes()
      ElMessage.success('已退出登录')
      router.push('/user/login')
    }
  }
}
</script>

<style scoped>
.mix-layout {
  @apply bg-slate-50;
  background: var(--page-bg);
}

/* ==================== Header ==================== */
.header {
  @apply flex items-center;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
  padding: 0 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: background-color 0.3s ease;
}

.menu-trigger {
  @apply flex items-center justify-center;
  @apply w-10 h-10 rounded-xl cursor-pointer;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.menu-trigger:hover {
  background: var(--hover-bg);
}

/* ==================== Logo Area ==================== */
.logo-area {
  @apply flex items-center h-full;
  padding-right: 2rem;
  cursor: pointer;
  flex-shrink: 0;
}

.logo {
  @apply w-8 h-8 flex-shrink-0;
}

.site-name {
  @apply ml-3 text-lg font-semibold;
  color: var(--header-text-color, #1e293b);
  white-space: nowrap;
}

/* ==================== Header Menu - Top Level ==================== */
.header-menu {
  flex: 1;
  border-bottom: none;
  background-color: transparent;
  height: 64px;
  line-height: 64px;
}

:deep(.header-menu .el-menu-item) {
  color: var(--header-text-color, #475569);
  opacity: 0.85;
  border-bottom: none;
  height: 64px;
  line-height: 64px;
  transition: all 0.2s ease;
}

:deep(.header-menu .el-menu-item:hover) {
  color: var(--header-text-color-hover, #1e293b);
  opacity: 1;
  background-color: var(--hover-bg);
}

:deep(.header-menu .el-menu-item.is-active) {
  color: #2563eb;
  opacity: 1;
  border-bottom: 2px solid #2563eb;
}

/* ==================== Header Right ==================== */
.header-right {
  @apply flex items-center;
  margin-left: auto;
  flex-shrink: 0;
}

.user-info {
  @apply flex items-center;
}

.avatar-container {
  @apply flex items-center gap-2 cursor-pointer;
  padding: 0.375rem 0.75rem;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.avatar-container:hover {
  background: var(--hover-bg);
}

.user-name {
  @apply text-sm font-medium;
  color: var(--text-primary);
}

/* ==================== Sidebar - Sub Menu ==================== */
.sidebar {
  background-color: var(--sidebar-bg-color);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.3s ease;
  overflow: hidden;
}

.sidebar-menu {
  border-right: none;
  background-color: var(--sidebar-bg-color);
  height: calc(100vh - 64px);
  overflow-y: auto;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 200px;
}

:deep(.sidebar-menu .el-menu-item) {
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.2s ease;
}

:deep(.sidebar-menu .el-menu-item:hover) {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.08);
}

:deep(.sidebar-menu .el-menu-item.is-active) {
  color: #fff;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.9), rgba(37, 99, 235, 0.9));
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

/* ==================== Main Content ==================== */
.main-content {
  @apply p-6 bg-transparent;
  min-height: calc(100vh - 64px);
}

/* ==================== Mobile Drawer ==================== */
.mobile-drawer :deep(.el-drawer__body) {
  padding: 0;
}

.drawer-sider {
  height: 100%;
  background-color: var(--sidebar-bg-color);
}

.drawer-sider .logo-bar {
  @apply flex items-center justify-center;
  height: 64px;
  padding: 0 1.25rem;
  background-color: color-mix(in srgb, var(--sidebar-bg-color), black 10%);
}

.drawer-menu {
  border-right: none;
  background-color: var(--sidebar-bg-color);
}

:deep(.drawer-menu .el-menu-item),
:deep(.drawer-menu .el-sub-menu__title) {
  color: rgba(255, 255, 255, 0.7);
}

:deep(.drawer-menu .el-menu-item:hover),
:deep(.drawer-menu .el-sub-menu__title:hover) {
  color: #fff;
}

:deep(.drawer-menu .el-menu-item.is-active) {
  color: #fff;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.9), rgba(37, 99, 235, 0.9));
}

:deep(.drawer-menu .el-sub-menu .el-menu) {
  background-color: color-mix(in srgb, var(--sidebar-bg-color), black 15%);
}

/* ==================== Mobile Responsive ==================== */
.is-mobile .header {
  padding: 0 1rem;
}

.is-mobile .main-content {
  padding: 1rem;
}

.is-mobile .user-name {
  display: none;
}
</style>
