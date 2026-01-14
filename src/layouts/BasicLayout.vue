<template>
  <div id="basicLayout" :class="layoutClasses">
    <el-container style="min-height: 100vh">
      <!-- Mobile Drawer Sider -->
      <el-drawer
        v-if="isMobile"
        v-model="mobileSiderOpen"
        :with-header="false"
        direction="ltr"
        size="280px"
        class="mobile-sider-drawer"
      >
        <GlobalSider :show-logo="true" :collapsed="false" />
      </el-drawer>

      <!-- PC Sider: Visible for Side and Mix modes -->
      <el-aside
        v-else-if="['side', 'mix'].includes(configStore.navMode)"
        :width="configStore.sidebarWidth + 'px'"
        class="sider"
      >
        <GlobalSider :show-logo="configStore.navMode === 'side'" :collapsed="false" />
      </el-aside>

      <el-container>
        <!-- Header -->
        <el-header v-if="configStore.headerVisible" class="header" height="64px">
          <!-- Mobile Menu Trigger -->
          <div v-if="isMobile" class="mobile-trigger" @click="mobileSiderOpen = true">
            <el-icon><Menu /></el-icon>
          </div>
          <GlobalHeader />
        </el-header>

        <!-- Main Content -->
        <el-main class="content">
          <div :class="contentWidthClass">
            <router-view />
          </div>
        </el-main>

        <!-- Footer -->
        <el-footer v-if="configStore.footerVisible" class="footer" height="48px">
           <div class="footer-content">
              <span>{{ configStore.siteName }} ©2026</span>
           </div>
        </el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalSider from '@/components/GlobalSider.vue'
import { Menu } from '@element-plus/icons-vue'

const configStore = useSystemConfigStore()
const isMobile = ref(false)
const mobileSiderOpen = ref(false)

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
  if (!isMobile.value) {
    mobileSiderOpen.value = false
  }
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

const layoutClasses = computed(() => {
  return [
    `nav-mode-${configStore.navMode}`,
    { 'weak-mode': configStore.weakMode },
    { 'gray-mode': configStore.grayMode },
    { 'is-mobile': isMobile.value }
  ]
})

const contentWidthClass = computed(() => {
  if (isMobile.value) return 'content-fluid'
  return configStore.layoutMode === 'fixed' ? 'content-fixed' : 'content-fluid'
})
</script>

<style scoped>
#basicLayout {
  @apply bg-slate-50;
  background: var(--page-bg);
}

/* ==================== Sider ==================== */
.sider {
  background: var(--card-bg);
  border-right: 1px solid var(--border-color);
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.04);
  z-index: 10;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* ==================== Header ==================== */
.header {
  background: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
  @apply flex items-center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  z-index: 9;
  transition: all 0.3s ease;
}

.mobile-trigger {
  @apply flex items-center justify-center;
  width: 48px;
  height: 48px;
  cursor: pointer;
  border-radius: 0.75rem;
  transition: all 0.2s ease;
}

.mobile-trigger:hover {
  background: var(--hover-bg);
}

/* ==================== Content ==================== */
.content {
  @apply overflow-y-auto;
  padding: 1.5rem;
}

.content-fluid {
  @apply w-full;
}

.content-fixed {
  @apply w-full mx-auto;
  max-width: 1200px;
}

/* ==================== Footer ==================== */
.footer {
  @apply text-center backdrop-blur-sm border-t;
  background: var(--card-bg);
  border-color: var(--border-color);
  @apply text-sm;
  color: var(--text-muted);
  padding: 1rem 0;
}

/* ==================== Drawer ==================== */
:deep(.mobile-sider-drawer .el-drawer__body) {
  @apply p-0;
}

/* ==================== Modes ==================== */
.weak-mode {
  filter: invert(80%);
}

.gray-mode {
  filter: grayscale(100%);
}
</style>
