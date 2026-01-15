<template>
  <div class="vertical-layout" :class="{ 'is-mobile': isMobile }">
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
        :width="collapsed ? '64px' : '240px'"
        class="sidebar"
      >
        <div class="logo-bar" :class="{ collapsed }">
          <el-image v-if="configStore.logo" :src="logoUrl" class="logo" />
          <transition name="fade">
            <span v-if="!collapsed" class="site-name">{{ configStore.siteName }}</span>
          </transition>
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
        <el-header class="header" height="64px">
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
import { useDynamicMenu } from '@/components/MenuConfig'
import { Menu, Fold, Expand, User, SwitchButton } from '@element-plus/icons-vue'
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

    // 调用退出登录 API
    await logoutApi()

    // 清除本地 token 和用户信息
    localStorage.removeItem('token')
    loginUserStore.clearLoginUser()

    // 重置路由和菜单状态
    menuStore.resetRoutes()

    ElMessage.success('已退出登录')

    // 跳转到登录页
    router.push('/user/login')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('退出登录失败:', error)
      // 即使 API 调用失败，也清除本地状态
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
.vertical-layout {
  @apply bg-slate-50;
  background: var(--page-bg);
}

/* ==================== Sidebar ==================== */
.sidebar {
  background-color: var(--sidebar-bg-color);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.3s ease;
  overflow: hidden;
}

.logo-bar {
  @apply flex items-center;
  height: 64px;
  padding: 0 1.25rem;
  background: color-mix(in srgb, var(--sidebar-bg-color), black 10%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.logo-bar.collapsed {
  padding: 0 1rem;
}

.logo {
  @apply w-8 h-8 flex-shrink-0;
}

.site-name {
  @apply ml-3 text-lg font-semibold text-white;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Fade transition for site name */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

.sidebar-menu {
  border-right: none;
  background-color: var(--sidebar-bg-color);
  height: calc(100vh - 64px);
  overflow-y: auto;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 240px;
}

:deep(.sidebar-menu .el-menu-item),
:deep(.sidebar-menu .el-sub-menu__title) {
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.2s ease;
}

:deep(.sidebar-menu .el-menu-item:hover),
:deep(.sidebar-menu .el-sub-menu__title:hover) {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.08);
}

:deep(.sidebar-menu .el-menu-item.is-active) {
  color: #fff;
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.9), rgba(37, 99, 235, 0.9));
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

:deep(.sidebar-menu .el-sub-menu .el-menu) {
  background-color: color-mix(in srgb, var(--sidebar-bg-color), black 15%);
}

/* ==================== Header ==================== */
.header {
  @apply flex items-center justify-between;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
  padding: 0 1.25rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: background-color 0.3s ease;
}

.menu-trigger,
.collapse-trigger {
  @apply flex items-center justify-center;
  @apply w-10 h-10 rounded-xl cursor-pointer;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.menu-trigger:hover,
.collapse-trigger:hover {
  background: var(--hover-bg);
}

.header-right {
  @apply flex items-center;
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
  overflow: hidden;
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
