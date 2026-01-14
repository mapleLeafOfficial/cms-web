<template>
  <!-- 现代玻璃态背景 -->
  <div class="glass-bg min-h-screen p-4 sm:p-6 lg:p-8">

    <!-- 页面标题区 -->
    <div class="mb-8 max-w-7xl mx-auto">
      <h1 class="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight">系统配置</h1>
      <p class="mt-2 text-slate-500 text-sm sm:text-base">配置系统外观、布局与核心参数</p>
    </div>

    <!-- 主内容区 -->
    <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">

      <!-- 左栏 -->
      <div class="space-y-6">

        <!-- 基础设置卡片 -->
        <div class="glass-card group">
          <div class="card-header">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
            </svg>
            <h3 class="card-title">基础设置</h3>
          </div>
          <div class="card-body space-y-4">
            <div class="form-group">
              <label class="form-label">系统名称 <span class="text-xs text-slate-400 ml-1">sys.app.name</span></label>
              <el-input v-model="localConfig.siteName" placeholder="请输入系统名称" class="modern-input" />
            </div>
            <div class="form-group">
              <label class="form-label">Logo 图标 <span class="text-xs text-slate-400 ml-1">sys.app.logo</span></label>
              <ImageUploader v-model="localConfig.logo" action="/api/config/upload/image" />
            </div>
          </div>
        </div>

        <!-- 导航模式卡片 -->
        <div class="glass-card">
          <div class="card-header">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7"/>
            </svg>
            <h3 class="card-title">导航模式 <span class="text-xs text-slate-400 font-normal">sys.layout.navMode</span></h3>
          </div>
          <div class="card-body">
            <div v-show="navModeChanged" class="nav-mode-hint">
              <svg class="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
              <span class="text-xs">切换布局后需要点击下方「保存配置」按钮才会生效</span>
            </div>
            <div class="nav-mode-grid">
              <!-- 侧边栏模式 -->
              <div
                class="nav-mode-card group"
                :class="{ 'nav-mode-active': localConfig.navMode === 'vertical' }"
                @click="changeNavMode('vertical')"
              >
                <div class="layout-preview-mini vertical">
                  <div class="lm-sidebar"></div>
                  <div class="lm-main">
                    <div class="lm-header"></div>
                    <div class="lm-content"></div>
                  </div>
                </div>
                <span class="nav-mode-label">经典侧边栏</span>
                <div class="nav-mode-check" :class="{ 'opacity-100': localConfig.navMode === 'vertical', 'opacity-0': localConfig.navMode !== 'vertical' }">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
              </div>

              <!-- 顶部导航模式 -->
              <div
                class="nav-mode-card group"
                :class="{ 'nav-mode-active': localConfig.navMode === 'horizontal' }"
                @click="changeNavMode('horizontal')"
              >
                <div class="layout-preview-mini horizontal">
                  <div class="lm-header-full"></div>
                  <div class="lm-content-full"></div>
                </div>
                <span class="nav-mode-label">顶部导航</span>
                <div class="nav-mode-check" :class="{ 'opacity-100': localConfig.navMode === 'horizontal', 'opacity-0': localConfig.navMode !== 'horizontal' }">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
              </div>

              <!-- 混合模式 -->
              <div
                class="nav-mode-card group"
                :class="{ 'nav-mode-active': localConfig.navMode === 'mix' }"
                @click="changeNavMode('mix')"
              >
                <div class="layout-preview-mini mix">
                  <div class="lm-header-full"></div>
                  <div class="lm-mix-body">
                    <div class="lm-sidebar-mix"></div>
                    <div class="lm-content-mix"></div>
                  </div>
                </div>
                <span class="nav-mode-label">混合模式</span>
                <div class="nav-mode-check" :class="{ 'opacity-100': localConfig.navMode === 'mix', 'opacity-0': localConfig.navMode !== 'mix' }">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 显示设置卡片 -->
        <div class="glass-card">
          <div class="card-header">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
            </svg>
            <h3 class="card-title">显示设置</h3>
          </div>
          <div class="card-body space-y-4">
            <div class="switch-item">
              <div class="switch-item-info">
                <div class="text-sm font-medium text-slate-700">色弱模式</div>
                <div class="text-xs text-slate-400">sys.display.weakMode</div>
              </div>
              <el-switch v-model="localConfig.weakMode" class="modern-switch" />
            </div>
            <div class="switch-item">
              <div class="switch-item-info">
                <div class="text-sm font-medium text-slate-700">灰色模式</div>
                <div class="text-xs text-slate-400">sys.display.grayMode</div>
              </div>
              <el-switch v-model="localConfig.grayMode" class="modern-switch" />
            </div>
          </div>
        </div>

      </div>

      <!-- 右栏 -->
      <div class="space-y-6">

        <!-- 色彩方案卡片 -->
        <div class="glass-card">
          <div class="card-header">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/>
            </svg>
            <h3 class="card-title">色彩方案</h3>
          </div>
          <div class="card-body color-section">
            <!-- 主题模式 -->
            <div class="color-group">
              <div class="form-label mb-3">主题模式 <span class="text-xs text-slate-400 ml-1">sys.theme.darkMode</span></div>
              <div class="theme-mode-toggle">
                <div
                  class="mode-card"
                  :class="{ 'mode-card-active': !localConfig.darkMode }"
                  @click="localConfig.darkMode = false"
                >
                  <div class="mode-icon">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
                    </svg>
                  </div>
                  <span class="mode-label">亮色模式</span>
                  <div class="mode-check" :class="{ 'opacity-100': !localConfig.darkMode, 'opacity-0': localConfig.darkMode }">
                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                </div>
                <div
                  class="mode-card"
                  :class="{ 'mode-card-active': localConfig.darkMode }"
                  @click="localConfig.darkMode = true"
                >
                  <div class="mode-icon">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
                    </svg>
                  </div>
                  <span class="mode-label">暗色模式</span>
                  <div class="mode-check" :class="{ 'opacity-100': localConfig.darkMode, 'opacity-0': !localConfig.darkMode }">
                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div class="divider" v-show="localConfig.navMode !== 'horizontal'"></div>

            <!-- 侧边栏颜色 (仅非 horizontal 模式显示) -->
            <div class="color-group" v-show="localConfig.navMode !== 'horizontal'">
              <div class="form-label mb-3">侧边栏颜色 <span class="text-xs text-slate-400 ml-1">sys.theme.sidebarColor</span></div>
              <div class="sidebar-color-section">
                <div class="sidebar-color-preview">
                  <div class="w-10 h-10 rounded-lg border-2 border-slate-200 shadow-sm" :style="{ backgroundColor: localConfig.sidebarColor }"></div>
                  <el-color-picker v-model="localConfig.sidebarColor" class="modern-color-picker" />
                </div>
                <div class="color-value-lg">
                  {{ localConfig.sidebarColor.toUpperCase() }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 登录页配置卡片 -->
        <div class="glass-card">
          <div class="card-header">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/>
            </svg>
            <h3 class="card-title">登录页配置 <span class="text-xs text-slate-400 font-normal">sys.login.*</span></h3>
          </div>
          <div class="card-body space-y-4">
            <div class="form-group">
              <label class="form-label">布局模式 <span class="text-xs text-slate-400 ml-1">layout</span></label>
              <el-radio-group v-model="localConfig.loginLayout" class="modern-radio-group">
                <el-radio value="center" class="modern-radio">居中</el-radio>
                <el-radio value="left" class="modern-radio">左侧</el-radio>
                <el-radio value="right" class="modern-radio">右侧</el-radio>
              </el-radio-group>
            </div>
            <div class="form-group">
              <label class="form-label">背景图 <span class="text-xs text-slate-400 ml-1">wallpaper</span></label>
              <ImageUploader v-model="localConfig.loginWallpaper" action="/api/config/upload/image" />
            </div>
          </div>
        </div>

        <!-- 操作按钮卡片 -->
        <div class="glass-card">
          <div class="card-body">
            <div class="action-buttons">
              <button class="btn-secondary" @click="resetConfig">
                恢复默认
              </button>
              <button
                @click="handleSave"
                :disabled="saving"
                class="btn-primary"
                :class="{ 'opacity-50': saving }"
              >
                {{ saving ? '保存中...' : '保存配置' }}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useSystemConfigStore } from '../../stores/useSystemConfigStore'
import ImageUploader from '../../components/ImageUploader.vue'

// Store
const store = useSystemConfigStore()

// Local State - 本地配置状态，用于预览（不直接绑定到 store）
const localConfig = ref({
  primaryColor: '#409EFF',
  sidebarColor: '#3C4D5B',
  siteName: 'My Admin',
  logo: '/logo.png',
  navMode: 'vertical' as 'vertical' | 'horizontal' | 'mix',
  weakMode: false,
  grayMode: false,
  darkMode: false,
  loginLayout: 'center' as 'center' | 'left' | 'right',
  loginWallpaper: ''
})

const saving = ref(false)
const navModeChanged = ref(false)
const originalNavMode = ref<'vertical' | 'horizontal' | 'mix'>('vertical')

// 同步 store 状态到本地
const syncFromStore = () => {
  localConfig.value = {
    primaryColor: store.primaryColor,
    sidebarColor: store.sidebarColor,
    siteName: store.siteName,
    logo: store.logo,
    navMode: store.navMode as 'vertical' | 'horizontal' | 'mix',
    weakMode: store.weakMode,
    grayMode: store.grayMode,
    darkMode: store.darkMode,
    loginLayout: store.loginLayout as 'center' | 'left' | 'right',
    loginWallpaper: store.loginWallpaper
  }
  // 保存原始布局模式用于比较
  originalNavMode.value = localConfig.value.navMode
  navModeChanged.value = false
}

// 应用预览 - 将本地配置临时应用到 store 并更新样式
const applyPreview = () => {
  // 临时更新 store 状态以应用样式
  store.primaryColor = localConfig.value.primaryColor
  store.sidebarColor = localConfig.value.sidebarColor
  store.siteName = localConfig.value.siteName
  store.logo = localConfig.value.logo
  store.navMode = localConfig.value.navMode
  store.weakMode = localConfig.value.weakMode
  store.grayMode = localConfig.value.grayMode
  store.darkMode = localConfig.value.darkMode
  store.loginLayout = localConfig.value.loginLayout
  store.loginWallpaper = localConfig.value.loginWallpaper

  // 应用样式
  store.applyConfigs()
}

// 监听配置变化自动预览（排除 navMode，navMode 只在保存后生效）
watch(
  () => [
    localConfig.value.primaryColor,
    localConfig.value.sidebarColor,
    localConfig.value.siteName,
    localConfig.value.logo,
    localConfig.value.weakMode,
    localConfig.value.grayMode,
    localConfig.value.darkMode,
    localConfig.value.loginLayout,
    localConfig.value.loginWallpaper
  ],
  () => {
    applyPreview()
  }
)

// 初始化
onMounted(async () => {
  await store.fetchConfigs()
  syncFromStore()
  // 初始化后应用一次配置，确保布局正确显示
  applyPreview()
})

// 切换导航模式 - 仅更新本地状态，点击保存后才会生效
const changeNavMode = (mode: 'vertical' | 'horizontal' | 'mix') => {
  localConfig.value.navMode = mode
  // 检查是否与原始值不同
  navModeChanged.value = mode !== originalNavMode.value
}

// 恢复默认配置
const resetConfig = () => {
  localConfig.value = {
    primaryColor: '#409EFF',
    sidebarColor: '#3C4D5B',
    siteName: 'My Admin',
    logo: '/logo.png',
    navMode: 'vertical',
    weakMode: false,
    grayMode: false,
    darkMode: false,
    loginLayout: 'center',
    loginWallpaper: ''
  }
  // watch 会自动触发 applyPreview()
  ElMessage.info('已恢复默认设置，请点击保存以持久化')
}

// 保存配置到数据库
const handleSave = async () => {
  saving.value = true
  try {
    const results = await Promise.all([
      store.saveConfig('sys.theme.primaryColor', localConfig.value.primaryColor),
      store.saveConfig('sys.theme.sidebarColor', localConfig.value.sidebarColor),
      store.saveConfig('sys.theme.darkMode', String(localConfig.value.darkMode)),
      store.saveConfig('sys.app.name', localConfig.value.siteName),
      store.saveConfig('sys.app.logo', localConfig.value.logo),
      store.saveConfig('sys.layout.navMode', localConfig.value.navMode),
      store.saveConfig('sys.login.layout', localConfig.value.loginLayout),
      store.saveConfig('sys.login.wallpaper', localConfig.value.loginWallpaper),
      store.saveConfig('sys.display.weakMode', String(localConfig.value.weakMode)),
      store.saveConfig('sys.display.grayMode', String(localConfig.value.grayMode)),
    ])

    if (!results.includes(false)) {
      ElMessage.success('配置保存成功，页面将刷新以应用新布局')
      // 重置布局更改状态
      navModeChanged.value = false
      originalNavMode.value = localConfig.value.navMode
      // 延迟刷新，让用户看到成功提示
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    } else {
      ElMessage.warning('部分配置保存失败')
    }
  } catch {
    ElMessage.error('保存出错')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
/* ==================== 页面背景 ==================== */
.glass-bg {
  @apply min-h-screen;
  background: var(--page-bg);
}

/* ==================== 卡片主体 ==================== */
.card-body {
  @apply space-y-4;
}

/* ==================== 表单元素 ==================== */
.form-group {
  @apply space-y-2;
}

.form-label {
  @apply block text-sm font-medium;
  color: var(--text-primary);
}

/* ==================== 开关项 ==================== */
.switch-item {
  @apply flex items-center justify-between p-3 rounded-lg border;
  background: var(--card-bg);
  border-color: var(--border-color);
}

.switch-item-info {
  @apply flex flex-col;
}

/* ==================== 导航模式提示 ==================== */
.nav-mode-hint {
  @apply flex items-center gap-2 p-3 rounded-lg mb-4;
  background: var(--card-bg);
  border: 1px solid rgba(245, 158, 11, 0.3);
  color: var(--text-secondary);
}

/* ==================== 导航模式网格 ==================== */
.nav-mode-grid {
  @apply grid grid-cols-3 gap-4 sm:gap-6;
}

/* ==================== 导航模式卡片 ==================== */
.nav-mode-card {
  @apply relative p-3 rounded-xl border-2 cursor-pointer;
  background: var(--input-bg);
  border-color: var(--border-color);
  transition: all 0.25s ease;
}

.nav-mode-card:hover {
  background: var(--hover-bg);
  border-color: var(--text-muted);
}

.nav-mode-active {
  @apply border-blue-400 bg-blue-50/70;
}

.dark .nav-mode-active {
  @apply border-blue-500;
  background: rgba(59, 130, 246, 0.2);
}

.nav-mode-label {
  @apply block text-xs font-medium text-center mt-3;
  color: var(--text-secondary);
}

.nav-mode-active .nav-mode-label {
  @apply text-blue-700;
}

.dark .nav-mode-active .nav-mode-label {
  @apply text-blue-400;
}

.nav-mode-check {
  @apply absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-white transition-opacity duration-200;
}

.nav-mode-check.opacity-100 {
  opacity: 1;
}

/* ==================== 布局预览 ==================== */
.layout-preview-mini {
  @apply w-full h-16 rounded-lg overflow-hidden shadow-inner;
  transition: all 0.3s ease;
}

.layout-preview-mini.vertical {
  @apply relative;
  background: var(--input-bg);
}

.layout-preview-mini.vertical .lm-sidebar {
  @apply absolute left-0 top-0 bottom-0 w-8 bg-slate-800;
}

.layout-preview-mini.vertical .lm-main {
  @apply ml-8 h-full;
}

.layout-preview-mini.vertical .lm-header {
  @apply h-5 border-b;
  background: var(--card-bg);
  border-color: var(--border-color);
}

.layout-preview-mini.vertical .lm-content {
  @apply h-11;
  background: var(--input-bg);
}

.layout-preview-mini.horizontal .lm-header-full {
  @apply h-5 bg-slate-800;
}

.layout-preview-mini.horizontal .lm-content-full {
  @apply h-11;
  background: var(--input-bg);
}

.layout-preview-mini.mix .lm-header-full {
  @apply h-5 bg-slate-800;
}

.layout-preview-mini.mix .lm-mix-body {
  @apply h-11 flex;
}

.layout-preview-mini.mix .lm-sidebar-mix {
  @apply w-8 border-r;
  background: var(--card-bg);
  border-color: var(--border-color);
}

.layout-preview-mini.mix .lm-content-mix {
  @apply flex-1;
  background: var(--input-bg);
}

/* ==================== 色彩区域 ==================== */
.color-section {
  @apply flex flex-col gap-6;
}

.color-group {
  @apply flex flex-col;
}

/* ==================== 颜色选择器 ==================== */
.color-options {
  @apply flex flex-wrap items-center gap-2;
}

.color-swatch {
  @apply relative w-8 h-8 rounded-lg cursor-pointer shadow-sm;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.color-swatch:hover {
  @apply scale-110 shadow-md;
}

.color-swatch-active {
  @apply ring-2 ring-offset-2 ring-blue-400;
}

.check-icon {
  @apply absolute inset-0 m-auto w-3 h-3 text-white opacity-0 transition-opacity duration-200;
}

.check-icon.opacity-100 {
  opacity: 1;
}

.color-picker-wrapper {
  @apply relative w-8 h-8 rounded-lg overflow-hidden border-2 transition-all duration-200;
  border-color: var(--border-color);
}

.color-picker-wrapper:hover {
  border-color: var(--text-muted);
}

.color-value {
  @apply ml-auto text-xs font-mono px-2 py-1 rounded;
  color: var(--text-muted);
  background: var(--input-bg);
}

/* ==================== 侧边栏颜色区域 ==================== */
.sidebar-color-section {
  @apply flex items-center gap-3;
}

.sidebar-color-preview {
  @apply flex items-center gap-2 flex-1;
}

.color-value-lg {
  @apply text-xs font-mono px-3 py-2 rounded;
  color: var(--text-muted);
  background: var(--input-bg);
}

/* ==================== 分隔线 ==================== */
.divider {
  border-top: 1px solid var(--border-color);
}

/* ==================== 单选框组 ==================== */
.modern-radio-group {
  @apply flex gap-4;
}

/* ==================== 主题模式切换 ==================== */
.theme-mode-toggle {
  @apply grid grid-cols-2 gap-3;
}

.mode-card {
  @apply relative p-4 rounded-xl border-2 cursor-pointer;
  @apply flex flex-col items-center gap-2;
  background: var(--input-bg);
  border-color: var(--border-color);
  transition: all 0.25s ease;
}

.mode-card:hover {
  background: var(--hover-bg);
  border-color: var(--text-muted);
}

.mode-card-active {
  @apply border-blue-400 bg-blue-50/70;
}

.dark .mode-card-active {
  @apply border-blue-500;
  background: rgba(59, 130, 246, 0.2);
}

.mode-icon {
  transition: color 0.2s ease;
  color: var(--text-muted);
}

.mode-card-active .mode-icon {
  @apply text-blue-500;
}

.dark .mode-card-active .mode-icon {
  @apply text-blue-400;
}

.mode-label {
  @apply text-sm font-medium;
  color: var(--text-primary);
}

.mode-card-active .mode-label {
  @apply text-blue-600;
}

.dark .mode-card-active .mode-label {
  @apply text-blue-400;
}

.mode-check {
  @apply absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-white transition-opacity duration-200;
}

.mode-check.opacity-100 {
  opacity: 1;
}

.mode-check.opacity-0 {
  opacity: 0;
}

/* ==================== 操作按钮 ==================== */
.action-buttons {
  @apply flex justify-end gap-3;
}

.btn-secondary {
  @apply px-5 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer;
  background: var(--card-bg);
  color: var(--text-secondary);
  border-color: var(--border-color);
}

.btn-secondary:hover {
  background: var(--hover-bg);
  border-color: var(--text-muted);
}

/* ==================== Element Plus 样式覆盖 ==================== */
:deep(.modern-switch) {
  --el-switch-on-color: #3b82f6;
}

:deep(.modern-color-picker) {
  --el-color-picker-trigger-size: 36px;
}

:deep(.modern-radio) {
  @apply mr-0;
}

:deep(.modern-radio .el-radio__label) {
  @apply text-slate-700;
}

:deep(.modern-radio.is-checked .el-radio__label) {
  @apply text-blue-600 font-medium;
}

:deep(.modern-radio .el-radio__input.is-checked .el-radio__inner) {
  @apply bg-blue-500 border-blue-500;
}
</style>
