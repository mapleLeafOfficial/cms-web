<template>
  <div class="global-header">
    <el-row :gutter="0" align="middle">
      <el-col :span="4">
        <RouterLink to="/">
          <div class="title-bar">
            <h2>CMS 管理系统</h2>
          </div>
        </RouterLink>
      </el-col>
      <el-col :span="18">
        <el-menu
          :default-active="activeMenu"
          mode="horizontal"
          :ellipsis="false"
          class="menu"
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
      <el-col :span="2">
        <div class="user-area">
          <div v-if="loginUserStore.loginUser.id" class="user-info">
            {{ loginUserStore.loginUser.userName }}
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
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStore'

interface MenuItem {
  index: string
  label: string
}

const router = useRouter()
const loginUserStore = useLoginUserStore()
const activeMenu = ref('/')

// 菜单项配置
const menuItems: MenuItem[] = [
  { index: '/', label: '主页' },
  { index: '/about', label: '关于' }
]

// 路由跳转
const doMenuClick = (index: string) => {
  router.push({ path: index })
}

// 监听路由变化同步高亮
router.afterEach((to) => {
  activeMenu.value = to.path
})
</script>

<style scoped>
.global-header {
  width: 100%;
}

.title-bar {
  display: flex;
  align-items: center;
  height: 60px;
  color: #409eff;
  cursor: pointer;
}

.title-bar h2 {
  margin: 0;
  font-size: 20px;
}

.menu {
  border-bottom: none;
}

.user-area {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  height: 60px;
}

.user-info {
  font-size: 14px;
  color: #333;
}
</style>
