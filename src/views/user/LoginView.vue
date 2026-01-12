<template>
  <div class="login-container" :style="containerStyle" :class="layoutClass">
    <el-card class="login-card">
      <template #header>
        <div class="card-header">
          <el-image v-if="configStore.logo" :src="configStore.logo" class="w-8 h-8 mr-2 inline-block align-middle" />
          <el-text class="align-middle" size="large" strong>{{ configStore.siteName }}</el-text>
        </div>
      </template>
      <el-form :model="loginForm" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="用户名" prop="userAccount">
          <el-input v-model="loginForm.userAccount" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="userPassword">
          <el-input
            v-model="loginForm.userPassword"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="w-full" @click="handleLogin" :loading="loading">登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'

// const router = useRouter()
const configStore = useSystemConfigStore()

interface LoginForm {
  userAccount: string
  userPassword: string
}

const loginForm = reactive<LoginForm>({
  userAccount: '',
  userPassword: ''
})

const loading = ref(false)
const formRef = ref()

const rules = {
  userAccount: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  userPassword: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid: boolean) => {
    if (valid) {
      // TODO: 实现登录逻辑
      ElMessage.success('登录功能待实现')
    }
  })
}

const containerStyle = computed(() => {
  const style: Record<string, string> = {}
  if (configStore.loginWallpaper) {
    style.backgroundImage = `url(${configStore.loginWallpaper})`
    style.backgroundSize = 'cover'
    style.backgroundPosition = 'center'
  } else {
    style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  }
  return style
})

const layoutClass = computed(() => {
  switch (configStore.loginLayout) {
    case 'left':
      return 'justify-start pl-20'
    case 'right':
      return 'justify-end pr-20'
    case 'center':
    default:
      return 'justify-center'
  }
})
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  min-height: 100vh;
  transition: all 0.3s ease;
}

.login-card {
  width: 400px;
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
}

.card-header {
  text-align: center;
  font-size: 18px;
  font-weight: bold;
}
</style>
