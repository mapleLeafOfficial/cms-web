<template>
  <div class="dashboard">
    <!-- 页面标题 -->
    <div class="dashboard-header">
      <h1 class="dashboard-title">仪表盘</h1>
      <p class="dashboard-subtitle">系统运营数据概览</p>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="4" animated />
    </div>

    <!-- 统计卡片 -->
    <div v-else class="stats-grid">
      <!-- 用户总数卡片 -->
      <div class="stat-card stat-card-blue">
        <div class="stat-card-bg">
          <div class="stat-circle stat-circle-1"></div>
          <div class="stat-circle stat-circle-2"></div>
        </div>
        <div class="stat-content">
          <div class="stat-icon-wrapper">
            <svg class="stat-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div class="stat-info">
            <p class="stat-label">用户总数</p>
            <p class="stat-value">{{ stats.userCount || 0 }}</p>
            <p class="stat-desc">系统注册用户</p>
          </div>
        </div>
      </div>

      <!-- 角色数量卡片 -->
      <div class="stat-card stat-card-purple">
        <div class="stat-card-bg">
          <div class="stat-circle stat-circle-1"></div>
          <div class="stat-circle stat-circle-2"></div>
        </div>
        <div class="stat-content">
          <div class="stat-icon-wrapper">
            <svg class="stat-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
            </svg>
          </div>
          <div class="stat-info">
            <p class="stat-label">角色数量</p>
            <p class="stat-value">{{ stats.roleCount || 0 }}</p>
            <p class="stat-desc">系统角色配置</p>
          </div>
        </div>
      </div>

      <!-- 菜单数量卡片 -->
      <div class="stat-card stat-card-green">
        <div class="stat-card-bg">
          <div class="stat-circle stat-circle-1"></div>
          <div class="stat-circle stat-circle-2"></div>
        </div>
        <div class="stat-content">
          <div class="stat-icon-wrapper">
            <svg class="stat-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 12h16M4 18h7" />
            </svg>
          </div>
          <div class="stat-info">
            <p class="stat-label">菜单数量</p>
            <p class="stat-value">{{ stats.menuCount || 0 }}</p>
            <p class="stat-desc">系统菜单项</p>
          </div>
        </div>
      </div>

      <!-- 今日访问卡片 -->
      <div class="stat-card stat-card-orange">
        <div class="stat-card-bg">
          <div class="stat-circle stat-circle-1"></div>
          <div class="stat-circle stat-circle-2"></div>
        </div>
        <div class="stat-content">
          <div class="stat-icon-wrapper">
            <svg class="stat-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <div class="stat-info">
            <p class="stat-label">今日访问</p>
            <p class="stat-value">{{ stats.todayVisits || 0 }}</p>
            <p class="stat-desc">系统访问量</p>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getStats } from '@/api/yibiaopantongji'
import type { API } from '@/api/typings'

// 统计数据
const stats = ref<Record<string, number>>({
  userCount: 0,
  roleCount: 0,
  menuCount: 0,
  todayVisits: 0
})

// 加载状态
const loading = ref(true)

// 获取统计数据
const fetchStats = async () => {
  try {
    const response = await getStats()
    if (response.data?.data) {
      stats.value = response.data.data
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<style scoped>
.dashboard {
  @apply w-full;
}

/* ==================== 页面标题 ==================== */
.dashboard-header {
  @apply mb-8;
}

.dashboard-title {
  @apply text-2xl font-semibold mb-1;
  color: var(--el-text-color-primary);
}

.dashboard-subtitle {
  @apply text-sm;
  color: var(--el-text-color-secondary);
}

/* ==================== 加载状态 ==================== */
.loading-container {
  @apply bg-white rounded-2xl p-6;
  background: var(--card-bg);
}

/* ==================== 统计卡片网格 ==================== */
.stats-grid {
  @apply grid gap-6 mb-8;
  grid-template-columns: repeat(1, 1fr);
}

@media (min-width: 640px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

/* ==================== 统计卡片（玻璃态效果） ==================== */
.stat-card {
  @apply relative overflow-hidden rounded-2xl p-6 transition-all duration-300 cursor-pointer;
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
}

.stat-card:hover {
  @apply scale-[1.02] shadow-lg;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 10px 10px -5px rgba(0, 0, 0, 0.03);
}

/* 卡片背景装饰 */
.stat-card-bg {
  @apply absolute inset-0 overflow-hidden pointer-events-none;
}

.stat-circle {
  @apply absolute rounded-full opacity-10;
}

.stat-circle-1 {
  @apply -right-8 -top-8;
  width: 120px;
  height: 120px;
}

.stat-circle-2 {
  @apply -left-8 -bottom-8;
  width: 80px;
  height: 80px;
}

/* 蓝色卡片 */
.stat-card-blue .stat-circle {
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
}

/* 紫色卡片 */
.stat-card-purple .stat-circle {
  background: linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%);
}

/* 绿色卡片 */
.stat-card-green .stat-circle {
  background: linear-gradient(135deg, #10B981 0%, #34D399 100%);
}

/* 橙色卡片 */
.stat-card-orange .stat-circle {
  background: linear-gradient(135deg, #F97316 0%, #FB923C 100%);
}

/* ==================== 卡片内容 ==================== */
.stat-content {
  @apply relative flex items-start gap-4;
}

.stat-icon-wrapper {
  @apply flex-shrink-0 flex items-center justify-center rounded-xl p-3;
  width: 56px;
  height: 56px;
}

.stat-card-blue .stat-icon-wrapper {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(96, 165, 250, 0.1) 100%);
}

.stat-card-purple .stat-icon-wrapper {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(167, 139, 250, 0.1) 100%);
}

.stat-card-green .stat-icon-wrapper {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(52, 211, 153, 0.1) 100%);
}

.stat-card-orange .stat-icon-wrapper {
  background: linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(251, 146, 60, 0.1) 100%);
}

.stat-icon {
  @apply w-7 h-7;
}

.stat-card-blue .stat-icon {
  color: #3B82F6;
}

.stat-card-purple .stat-icon {
  color: #8B5CF6;
}

.stat-card-green .stat-icon {
  color: #10B981;
}

.stat-card-orange .stat-icon {
  color: #F97316;
}

.stat-info {
  @apply flex-1 min-w-0;
}

.stat-label {
  @apply text-sm font-medium mb-1;
  color: var(--el-text-color-secondary);
}

.stat-value {
  @apply text-3xl font-bold mb-1;
  color: var(--el-text-color-primary);
  font-family: 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif;
}

.stat-desc {
  @apply text-xs;
  color: var(--el-text-color-placeholder);
}


/* ==================== 暗色模式适配 ==================== */
@media (prefers-color-scheme: dark) {
  .stat-card {
    background: rgba(30, 41, 59, 0.8);
    backdrop-filter: blur(12px);
    border-color: rgba(255, 255, 255, 0.1);
  }
}
</style>
