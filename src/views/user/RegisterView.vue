<template>
  <div class="register-container" :style="containerStyle" :class="layoutClass">
    <div class="register-card-glass">
      <!-- Logo 区域 -->
      <div class="register-header">
        <div v-if="configStore.logo" class="logo-wrapper">
          <el-image :src="logoUrl" class="logo-glass" />
        </div>
        <h1 class="register-title">{{ configStore.siteName }}</h1>
        <p class="register-subtitle">创建您的账户</p>
      </div>

      <!-- 表单区域 -->
      <el-form :model="registerForm" :rules="rules" ref="formRef" label-position="top" class="register-form">
        <el-form-item label="用户名" prop="userAccount">
          <el-input v-model="registerForm.userAccount" placeholder="请输入用户名（4-20位）" class="auth-input" size="large">
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="昵称" prop="userName">
          <el-input v-model="registerForm.userName" placeholder="请输入昵称" class="auth-input" size="large">
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5a.75.75 0 01-.75-.75zM7 15a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5A.75.75 0 017 15zM12.75 7a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5a.75.75 0 01-.75-.75zM12.75 15a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5h-2.5a.75.75 0 01-.75-.75z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="密码" prop="userPassword">
          <el-input
            v-model="registerForm.userPassword"
            type="password"
            placeholder="请输入密码（6-20位）"
            show-password
            class="auth-input"
            size="large"
          >
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="确认密码" prop="checkPassword">
          <el-input
            v-model="registerForm.checkPassword"
            type="password"
            placeholder="请再次输入密码"
            show-password
            class="auth-input"
            size="large"
            @keyup.enter="handleRegister"
          >
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item class="submit-item">
          <button type="button" class="register-btn" :disabled="loading" @click="handleRegister">
            <span v-if="!loading">注册</span>
            <span v-else class="flex items-center gap-2">
              <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              注册中...
            </span>
          </button>
        </el-form-item>

        <el-form-item class="link-item">
          <el-button link @click="goToLogin" class="login-link">
            已有账号？
            <span class="font-medium">立即登录</span>
          </el-button>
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
import { register as registerApi } from '@/api/renzhengjiekou'
import { getResourceUrl } from '@/constants'

const router = useRouter()
const configStore = useSystemConfigStore()

interface RegisterForm {
  userAccount: string
  userPassword: string
  checkPassword: string
  userName: string
}

const registerForm = reactive<RegisterForm>({
  userAccount: '',
  userPassword: '',
  checkPassword: '',
  userName: ''
})

const loading = ref(false)
const formRef = ref()

const validatePassword = (rule: any, value: string, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.userPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = {
  userAccount: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 4, max: 20, message: '用户名长度为 4-20 位', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  userPassword: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 位', trigger: 'blur' }
  ],
  checkPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validatePassword, trigger: 'blur' }
  ],
  userName: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度为 2-20 位', trigger: 'blur' }
  ]
}

const logoUrl = computed(() => getResourceUrl(configStore.logo))

const containerStyle = computed(() => {
  const style: Record<string, string> = {}
  if (configStore.loginWallpaper) {
    style.backgroundImage = `url(${getResourceUrl(configStore.loginWallpaper)})`
    style.backgroundSize = 'cover'
    style.backgroundPosition = 'center'
    style.backgroundRepeat = 'no-repeat'
  } else {
    style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  }
  return style
})

const layoutClass = computed(() => {
  switch (configStore.loginLayout) {
    case 'left':
      return 'layout-left'
    case 'right':
      return 'layout-right'
    case 'center':
    default:
      return 'layout-center'
  }
})

const handleRegister = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        const res = await registerApi({
          userAccount: registerForm.userAccount,
          userPassword: registerForm.userPassword,
          userName: registerForm.userName
        })

        if (res.data.code === 0 || res.data.code === 200) {
          ElMessage.success('注册成功，请登录')
          router.push('/user/login')
        } else {
          ElMessage.error(res.data.message || '注册失败')
        }
      } catch (error: any) {
        console.error('注册失败:', error)
        ElMessage.error(error.message || '注册失败，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}

const goToLogin = () => {
  router.push('/user/login')
}

onMounted(async () => {
  await configStore.fetchConfigs()
})
</script>

<style scoped>
/* ==================== 注册容器 ==================== */
.register-container {
  @apply flex items-center min-h-screen p-6;
  transition: all 0.3s ease;
}

.layout-center {
  @apply justify-center;
}

.layout-left {
  @apply justify-start;
}

.layout-right {
  @apply justify-end;
}

/* ==================== 注册卡片 ==================== */
.register-card-glass {
  @apply w-full max-w-xl rounded-2xl p-10;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
  animation: slideUp 0.4s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ==================== 注册头部 ==================== */
.register-header {
  @apply text-center mb-8;
}

.logo-wrapper {
  @apply inline-block mb-4;
}

.logo-glass {
  @apply w-14 h-14 rounded-2xl;
  border: 2px solid var(--glass-border);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.register-title {
  @apply text-3xl font-bold mb-2;
  color: var(--text-primary);
}

.register-subtitle {
  @apply text-sm;
  color: var(--text-muted);
}

/* ==================== 表单样式 ==================== */
.register-form {
  @apply flex flex-col gap-4;
}

/* ==================== 输入框样式 ==================== */
:deep(.auth-input .el-input__wrapper) {
  background: var(--input-bg);
  @apply rounded-xl border-2 py-3 px-4;
  border-color: var(--input-border);
  transition: all 0.2s ease;
  box-shadow: none;
}

:deep(.auth-input .el-input__wrapper:hover) {
  border-color: var(--text-muted);
}

:deep(.auth-input .el-input__wrapper.is-focus) {
  @apply border-blue-500;
  background: var(--card-bg);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

:deep(.auth-input .el-input__inner) {
  @apply text-base;
  color: var(--text-primary);
}

:deep(.auth-input .el-input__inner::placeholder) {
  color: var(--text-muted);
}

:deep(.el-form-item__label) {
  @apply font-medium text-slate-700 text-sm mb-2;
}

/* ==================== 提交按钮 ==================== */
.submit-item {
  @apply mt-2;
}

:deep(.submit-item .el-form-item__content) {
  line-height: 1;
}

.register-btn {
  @apply w-full py-3.5 text-base font-semibold text-white rounded-xl cursor-pointer;
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  border: none;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
}

.register-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
  box-shadow: 0 6px 16px rgba(139, 92, 246, 0.5);
  transform: translateY(-1px);
}

.register-btn:active:not(:disabled) {
  transform: translateY(0);
}

.register-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ==================== 登录链接 ==================== */
:deep(.link-item .el-form-item__content) {
  line-height: 1;
}

.login-link {
  @apply w-full text-center text-sm;
  color: #64748b;
  transition: color 0.2s ease;
}

.login-link:hover {
  color: #8b5cf6;
}

.login-link span {
  color: #8b5cf6;
}

.login-link:hover span {
  text-decoration: underline;
}

/* ==================== 旋转动画 ==================== */
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
