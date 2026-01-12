<template>
  <div id="basicLayout" :class="layoutClasses">
    <el-container style="min-height: 100vh">
      <!-- Mobile Drawer Sider -->
      <el-drawer
        v-if="isMobile"
        v-model="mobileSiderOpen"
        :with-header="false"
        direction="ltr"
        size="256px"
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
  height: 100%;
  background-color: #f0f2f5;
}

.sider {
  background-color: #fff;
  box-shadow: 2px 0 8px 0 rgba(29, 35, 41, 0.05);
  z-index: 10;
  transition: all 0.2s;
}

/* Mobile Sider Drawer Styles */
:deep(.mobile-sider-drawer .el-drawer__body) {
  padding: 0;
}

.header {
  background-color: #fff;
  padding: 0;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  z-index: 9;
  display: flex;
  align-items: center;
}

.mobile-trigger {
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s;
}

.mobile-trigger:hover {
  background: rgba(0, 0, 0, 0.025);
}

.content {
  padding: 24px;
  overflow-y: auto;
}

.content-fluid {
  width: 100%;
}

.content-fixed {
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.footer {
  text-align: center;
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
  padding: 16px 0;
}

/* Weak Mode */
.weak-mode {
  filter: invert(80%);
}

/* Gray Mode */
.gray-mode {
  filter: grayscale(100%);
}
</style>
