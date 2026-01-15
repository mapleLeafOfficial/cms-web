<template>
  <div class="glassmorphism-login-container">
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
      <div class="blob blob-3"></div>
    </div>

    <!-- 玻璃态卡片 -->
    <div class="glass-card">
      <!-- Logo 区域 -->
      <div class="glass-header">
        <div v-if="configStore.logo" class="logo-wrapper">
          <div class="logo-glass">
            <el-image :src="logoUrl" class="logo-img" />
          </div>
        </div>
        <h1 class="glass-title">{{ configStore.siteName }}</h1>
        <p class="glass-subtitle">{{ isRegister ? '创建您的账户' : '欢迎回来' }}</p>
      </div>

      <!-- 表单区域 -->
      <el-form :model="formData" :rules="rules" ref="formRef" label-position="top" class="glass-form">
        <el-form-item v-if="isRegister" label="昵称" prop="userName">
          <el-input v-model="formData.userName" placeholder="请输入昵称" size="large" class="glass-input">
            <template #prefix>
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="用户名" prop="userAccount">
          <el-input v-model="formData.userAccount" placeholder="请输入用户名" size="large" class="glass-input">
            <template #prefix>
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="密码" prop="userPassword">
          <el-input
            v-model="formData.userPassword"
            type="password"
            placeholder="请输入密码"
            show-password
            size="large"
            class="glass-input"
            @keyup.enter="handleSubmit"
          >
            <template #prefix>
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item v-if="isRegister" label="确认密码" prop="checkPassword">
          <el-input
            v-model="formData.checkPassword"
            type="password"
            placeholder="请再次输入密码"
            show-password
            size="large"
            class="glass-input"
            @keyup.enter="handleSubmit"
          >
            <template #prefix>
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item class="submit-item">
          <button type="button" class="glass-btn" :disabled="loading" @click="handleSubmit">
            <span v-if="!loading">{{ isRegister ? '注册' : '登录' }}</span>
            <span v-else class="flex items-center gap-2">
              <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isRegister ? '注册中...' : '登录中...' }}
            </span>
          </button>
        </el-form-item>

        <el-form-item class="link-item">
          <button type="button" class="toggle-link" @click="toggleMode">
            {{ isRegister ? '已有账号？立即登录' : '没有账号？立即注册' }}
          </button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useSystemConfigStore } from '@/stores/useSystemConfigStore'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { login as loginApi, register as registerApi } from '@/api/renzhengjiekou'
import { getResourceUrl } from '@/constants'

interface Props {
  mode?: 'login' | 'register'
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'login'
})

const router = useRouter()
const configStore = useSystemConfigStore()
const loginUserStore = useLoginUserStore()

const isRegister = ref(props.mode === 'register')
const loading = ref(false)
const formRef = ref()

const formData = reactive({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
  userName: ''
})

const logoUrl = computed(() => getResourceUrl(configStore.logo))

const validatePassword = (rule: any, value: string, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== formData.userPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = computed(() => ({
  userAccount: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 4, max: 20, message: '用户名长度为 4-20 位', trigger: 'blur' }
  ],
  userPassword: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 位', trigger: 'blur' }
  ],
  checkPassword: isRegister.value ? [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validatePassword, trigger: 'blur' }
  ] : [],
  userName: isRegister.value ? [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度为 2-20 位', trigger: 'blur' }
  ] : []
}))

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        const api = isRegister.value ? registerApi : loginApi
        const res = await api(isRegister.value ? {
          userAccount: formData.userAccount,
          userPassword: formData.userPassword,
          checkPassword: formData.checkPassword,
          userName: formData.userName
        } : {
          userAccount: formData.userAccount,
          userPassword: formData.userPassword
        })

        if (res.data.code === 0 || res.data.code === 200) {
          if (isRegister.value) {
            ElMessage.success('注册成功，请登录')
            isRegister.value = false
          } else {
            ElMessage.success('登录成功')
            if (res.data.data?.token) {
              localStorage.setItem('token', res.data.data.token)
            }
            if (res.data.data?.user) {
              loginUserStore.setLoginUser(res.data.data.user)
              localStorage.setItem('loginUser', JSON.stringify(res.data.data.user))
            }
            router.push('/')
          }
        } else {
          ElMessage.error(res.data.message || (isRegister.value ? '注册失败' : '登录失败'))
        }
      } catch (error: any) {
        console.error('操作失败:', error)
        ElMessage.error(error.message || '操作失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}

const toggleMode = () => {
  isRegister.value = !isRegister.value
  formRef.value?.clearValidate()
  formData.checkPassword = ''
  formData.userName = ''
}

onMounted(async () => {
  await configStore.fetchConfigs()
})

defineExpose({
  toggleMode
})
</script>

<style scoped>
/* ==================== 玻璃态容器 ==================== */
.glassmorphism-login-container {
  @apply flex items-center justify-center min-h-screen p-6;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  position: relative;
  overflow: hidden;
}

/* ==================== 背景装饰 ==================== */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  z-index: 0;
}

.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.6;
  animation: float 20s infinite ease-in-out;
}

.blob-1 {
  @apply w-96 h-96;
  background: rgba(255, 255, 255, 0.3);
  top: -10%;
  left: -10%;
  animation-delay: 0s;
}

.blob-2 {
  @apply w-80 h-80;
  background: rgba(139, 92, 246, 0.4);
  bottom: -5%;
  right: -5%;
  animation-delay: 5s;
}

.blob-3 {
  @apply w-64 h-64;
  background: rgba(236, 72, 153, 0.3);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: 10s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(50px, -50px) scale(1.1); }
  50% { transform: translate(-30px, 30px) scale(0.9); }
  75% { transform: translate(40px, 40px) scale(1.05); }
}

/* ==================== 玻璃态卡片 ==================== */
.glass-card {
  @apply w-full max-w-md rounded-3xl p-10;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 1;
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ==================== 头部 ==================== */
.glass-header {
  @apply text-center mb-8;
}

.logo-wrapper {
  @apply inline-block mb-6;
}

.logo-glass {
  @apply w-16 h-16 rounded-2xl;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-img {
  @apply w-10 h-10;
}

.glass-title {
  @apply text-3xl font-bold mb-2;
  color: #ffffff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.glass-subtitle {
  @apply text-sm;
  color: rgba(255, 255, 255, 0.9);
}

/* ==================== 表单 ==================== */
.glass-form {
  @apply space-y-4;
}

:deep(.el-form-item__label) {
  @apply text-white font-medium;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

:deep(.glass-input .el-input__wrapper) {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  @apply rounded-xl border-2;
  border-color: rgba(255, 255, 255, 0.3);
  box-shadow: none;
  transition: all 0.2s ease;
}

:deep(.glass-input .el-input__wrapper:hover) {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.5);
}

:deep(.glass-input .el-input__wrapper.is-focus) {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.8);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.1);
}

:deep(.glass-input .el-input__inner) {
  color: #ffffff;
}

:deep(.glass-input .el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.6);
}

:deep(.glass-input .el-input__prefix) {
  color: rgba(255, 255, 255, 0.7);
}

/* ==================== 提交按钮 ==================== */
.submit-item :deep(.el-form-item__content) {
  line-height: 1;
}

.glass-btn {
  @apply w-full py-3.5 text-base font-semibold text-white rounded-xl;
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.4);
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.glass-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.35);
  border-color: rgba(255, 255, 255, 0.6);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.glass-btn:active:not(:disabled) {
  transform: translateY(0);
}

.glass-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ==================== 切换链接 ==================== */
.link-item :deep(.el-form-item__content) {
  line-height: 1;
}

.toggle-link {
  @apply w-full text-center text-sm;
  color: rgba(255, 255, 255, 0.9);
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s ease;
}

.toggle-link:hover {
  color: #ffffff;
  text-decoration: underline;
}

/* ==================== 旋转动画 ==================== */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
