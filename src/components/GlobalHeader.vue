<template>
  <div class="global-header">
    <el-row :gutter="0" align="middle" class="header-row">
      <!-- Logo Area (Visible in Top/Mix mode) -->
      <el-col :span="6" v-if="configStore.navMode !== 'side'">
        <div class="title-bar" @click="router.push('/')">
          <el-image v-if="configStore.logo" :src="configStore.logo" class="logo" />
          <el-text tag="h2" size="large" strong class="m-0 text-gray-800">{{ configStore.siteName }}</el-text>
        </div>
      </el-col>
      <el-col :span="6" v-else>
         <!-- Breadcrumb or trigger can go here -->
         <div class="px-4"></div>
      </el-col>

      <!-- Menu Area (Visible in Top/Mix mode) -->
      <el-col :span="12">
        <el-menu
          v-if="configStore.navMode !== 'side'"
          :default-active="activeMenu"
          mode="horizontal"
          :ellipsis="false"
          class="header-menu"
        >
          <el-menu-item
            v-for="item in menuItems"
            :key="item.index"
            :index="item.index"
            @click="doMenuClick(item.index)"
          >
            {{ item.label }}
          </el-menu-item>
        </el-menu>
      </el-col>

      <!-- User Area -->
      <el-col :span="6">
        <div class="user-area">
          <div v-if="loginUserStore.loginUser.id" class="user-info">
             <el-text class="mr-2">{{ loginUserStore.loginUser.userName }}</el-text>
             <el-button link @click="router.push('/system/config')">设置</el-button>
          </div>
          <div v-else>
            <el-button type="primary" @click="router.push('/user/login')">
              登录
            </el-button>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'

const router = useRouter()
const route = useRoute()
const loginUserStore = useLoginUserStore()
const configStore = useSystemConfigStore()

const activeMenu = computed(() => route.path)

interface MenuItem {
  index: string
  label: string
}

// TODO: Shared menu config
const menuItems: MenuItem[] = [
  { index: '/', label: '主页' },
  { index: '/about', label: '关于' },
   { index: '/system/config', label: '主题设置' },
]

const doMenuClick = (index: string) => {
  router.push({ path: index })
}
</script>

<style scoped>
.global-header {
  height: 60px;
  background: #fff;
}

.header-row {
  height: 100%;
}

.title-bar {
  display: flex;
  align-items: center;
  height: 100%;
  padding-left: 20px;
  cursor: pointer;
}

.logo {
  width: 32px;
  height: 32px;
  margin-right: 10px;
}

.title-bar h2 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.header-menu {
  border-bottom: none;
  background: transparent;
}

.user-area {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  height: 100%;
  padding-right: 20px;
}

.user-info {
  font-size: 14px;
  color: #606266;
  display: flex;
  align-items: center;
}
</style>
