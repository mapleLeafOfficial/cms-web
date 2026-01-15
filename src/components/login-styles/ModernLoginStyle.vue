<template>
  <div class="modern-login-container">
    <!-- 现代简约风格 - 左侧信息区 + 右侧表单区 -->
    <div class="modern-layout">
      <!-- 左侧品牌区域 -->
      <div class="brand-section">
        <div class="brand-content">
          <div v-if="configStore.logo" class="brand-logo">
            <el-image :src="logoUrl" class="logo-img" />
          </div>
          <h1 class="brand-title">{{ configStore.siteName }}</h1>
          <p class="brand-desc">现代化的内容管理系统</p>
          <div class="brand-features">
            <div class="feature-item">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
              <span>高效管理</span>
            </div>
            <div class="feature-item">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
              <span>安全可靠</span>
            </div>
            <div class="feature-item">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
              <span>易于使用</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧表单区域 -->
      <div class="form-section">
        <div class="form-container">
          <div class="form-header">
            <h2 class="form-title">{{ isRegister ? '创建账户' : '欢迎回来' }}</h2>
            <p class="form-subtitle">{{ isRegister ? '请填写以下信息注册' : '请登录您的账户' }}</p>
          </div>

          <el-form :model="formData" :rules="rules" ref="formRef" label-position="top" class="modern-form">
            <el-form-item v-if="isRegister" label="昵称" prop="userName">
              <el-input v-model="formData.userName" placeholder="请输入昵称" size="large">
                <template #prefix>
                  <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="用户名" prop="userAccount">
              <el-input v-model="formData.userAccount" placeholder="请输入用户名" size="large">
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
              <button type="button" class="submit-btn" :disabled="loading" @click="handleSubmit">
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
/* ==================== 现代简约风格容器 ==================== */
.modern-login-container {
  @apply min-h-screen bg-slate-50;
}

.modern-layout {
  @apply flex min-h-screen;
}

/* ==================== 品牌区域 ==================== */
.brand-section {
  @apply hidden lg:flex lg:w-1/2 xl:w-3/5 bg-gradient-to-br from-blue-600 to-indigo-700 items-center justify-center p-12;
}

.brand-content {
  @apply max-w-md text-white;
}

.brand-logo {
  @apply mb-8;
}

.logo-img {
  @apply w-20 h-20 rounded-2xl bg-white/20 p-3;
}

.brand-title {
  @apply text-5xl font-bold mb-4;
}

.brand-desc {
  @apply text-xl text-blue-100 mb-12;
}

.brand-features {
  @apply space-y-4;
}

.feature-item {
  @apply flex items-center gap-3 text-lg;
}

/* ==================== 表单区域 ==================== */
.form-section {
  @apply flex-1 flex items-center justify-center p-8;
}

.form-container {
  @apply w-full max-w-md;
}

.form-header {
  @apply mb-8;
}

.form-title {
  @apply text-3xl font-bold text-slate-800 mb-2;
}

.form-subtitle {
  @apply text-slate-500;
}

/* ==================== 表单样式 ==================== */
.modern-form {
  @apply space-y-5;
}

:deep(.el-form-item__label) {
  @apply text-slate-700 font-medium;
}

:deep(.el-input__wrapper) {
  @apply rounded-xl shadow-sm;
  transition: all 0.2s ease;
}

:deep(.el-input__wrapper:hover) {
  @apply shadow-md;
}

:deep(.el-input__wrapper.is-focus) {
  @apply shadow-lg ring-2 ring-blue-500/20;
}

/* ==================== 提交按钮 ==================== */
.submit-item :deep(.el-form-item__content) {
  line-height: 1;
}

.submit-btn {
  @apply w-full py-4 text-lg font-semibold text-white rounded-xl;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  border: none;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.submit-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.5);
  transform: translateY(-1px);
}

.submit-btn:active:not(:disabled) {
  transform: translateY(0);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ==================== 切换链接 ==================== */
.link-item :deep(.el-form-item__content) {
  line-height: 1;
}

.toggle-link {
  @apply w-full text-center text-slate-600 hover:text-blue-600 transition-colors;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
}

/* ==================== 旋转动画 ==================== */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* ==================== 响应式设计 ==================== */
@media (max-width: 1024px) {
  .brand-section {
    @apply hidden;
  }

  .form-section {
    @apply w-full;
  }
}
</style>
