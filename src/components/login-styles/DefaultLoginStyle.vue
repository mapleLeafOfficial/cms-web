<template>
  <div class="login-container" :style="containerStyle" :class="layoutClass">
    <div class="login-card-glass">
      <!-- Logo 区域 -->
      <div class="login-header">
        <div v-if="configStore.logo" class="logo-wrapper">
          <el-image :src="logoUrl" class="logo-glass" />
        </div>
        <h1 class="login-title">{{ configStore.siteName }}</h1>
        <p class="login-subtitle">{{ isRegister ? '创建您的账户' : '欢迎回来' }}</p>
      </div>

      <!-- 表单区域 -->
      <el-form :model="formData" :rules="rules" ref="formRef" label-position="top" class="login-form">
        <el-form-item v-if="isRegister" label="昵称" prop="userName">
          <el-input v-model="formData.userName" placeholder="请输入昵称" class="auth-input" size="large">
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="用户名" prop="userAccount">
          <el-input v-model="formData.userAccount" placeholder="请输入用户名" class="auth-input" size="large">
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            class="auth-input"
            size="large"
            @keyup.enter="handleSubmit"
          >
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            class="auth-input"
            size="large"
            @keyup.enter="handleSubmit"
          >
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item class="submit-item">
          <button type="button" class="login-btn" :disabled="loading" @click="handleSubmit">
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
          <el-button link @click="toggleMode" class="toggle-link">
            {{ isRegister ? '已有账号？' : '没有账号？' }}
            <span class="font-medium">{{ isRegister ? '立即登录' : '立即注册' }}</span>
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

// 支持布局模式和背景图配置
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
/* ==================== 登录容器 ==================== */
.login-container {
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

/* ==================== 登录卡片 ==================== */
.login-card-glass {
  @apply w-full max-w-md rounded-2xl p-10;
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

/* ==================== 登录头部 ==================== */
.login-header {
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

.login-title {
  @apply text-3xl font-bold mb-2;
  color: var(--text-primary);
}

.login-subtitle {
  @apply text-sm;
  color: var(--text-muted);
}

/* ==================== 表单样式 ==================== */
.login-form {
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
  @apply font-medium text-sm mb-2;
  color: var(--text-primary);
}

/* ==================== 提交按钮 ==================== */
.submit-item {
  @apply mt-2;
}

:deep(.submit-item .el-form-item__content) {
  line-height: 1;
}

.login-btn {
  @apply w-full py-3.5 text-base font-semibold text-white rounded-xl cursor-pointer;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.login-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.5);
  transform: translateY(-1px);
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ==================== 切换链接 ==================== */
:deep(.link-item .el-form-item__content) {
  line-height: 1;
}

.toggle-link {
  @apply w-full text-center text-sm;
  color: var(--text-secondary);
  transition: color 0.2s ease;
}

.toggle-link:hover {
  color: #3b82f6;
}

.toggle-link span {
  color: #3b82f6;
}

.toggle-link:hover span {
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
