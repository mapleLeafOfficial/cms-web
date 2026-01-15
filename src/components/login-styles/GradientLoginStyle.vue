<template>
  <div class="gradient-login-container">
    <!-- 动态渐变背景 -->
    <div class="gradient-bg"></div>

    <!-- 卡片容器 -->
    <div class="gradient-card">
      <!-- Logo 区域 -->
      <div class="gradient-header">
        <div v-if="configStore.logo" class="logo-container">
          <el-image :src="logoUrl" class="logo-img" />
        </div>
        <h1 class="gradient-title">{{ configStore.siteName }}</h1>
        <div class="gradient-divider"></div>
        <p class="gradient-subtitle">{{ isRegister ? '开启您的旅程' : '欢迎回家' }}</p>
      </div>

      <!-- 表单区域 -->
      <el-form :model="formData" :rules="rules" ref="formRef" label-position="top" class="gradient-form">
        <el-form-item v-if="isRegister" label="昵称" prop="userName">
          <el-input v-model="formData.userName" placeholder="请输入昵称" size="large" class="gradient-input">
            <template #prefix>
              <svg class="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="用户名" prop="userAccount">
          <el-input v-model="formData.userAccount" placeholder="请输入用户名" size="large" class="gradient-input">
            <template #prefix>
              <svg class="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            class="gradient-input"
            @keyup.enter="handleSubmit"
          >
            <template #prefix>
              <svg class="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            class="gradient-input"
            @keyup.enter="handleSubmit"
          >
            <template #prefix>
              <svg class="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item class="submit-item">
          <button type="button" class="gradient-btn" :disabled="loading" @click="handleSubmit">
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
            {{ isRegister ? '已有账号？' : '没有账号？' }}
            <span class="link-highlight">{{ isRegister ? '立即登录' : '立即注册' }}</span>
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
/* ==================== 渐变容器 ==================== */
.gradient-login-container {
  @apply flex items-center justify-center min-h-screen p-6;
  position: relative;
  overflow: hidden;
}

/* ==================== 动态渐变背景 ==================== */
.gradient-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.5) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.5) 0%, transparent 50%),
    radial-gradient(circle at 40% 80%, rgba(59, 130, 246, 0.5) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(34, 211, 238, 0.5) 0%, transparent 50%),
    linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
  animation: gradientShift 15s ease infinite;
}

@keyframes gradientShift {
  0%, 100% {
    filter: hue-rotate(0deg);
  }
  50% {
    filter: hue-rotate(30deg);
  }
}

/* ==================== 渐变卡片 ==================== */
.gradient-card {
  @apply w-full max-w-md rounded-3xl p-10;
  background: rgba(15, 15, 35, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 0 40px rgba(139, 92, 246, 0.3),
    0 0 80px rgba(236, 72, 153, 0.2),
    0 25px 50px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 1;
  animation: cardAppear 0.6s ease-out;
  overflow: hidden;
}

.gradient-card::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(45deg, #8b5cf6, #ec4899, #06b6d4, #8b5cf6);
  border-radius: 1.5rem;
  z-index: -1;
  opacity: 0.5;
  filter: blur(10px);
  animation: borderRotate 4s linear infinite;
  background-size: 300% 300%;
}

@keyframes cardAppear {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes borderRotate {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* ==================== 头部 ==================== */
.gradient-header {
  @apply text-center mb-8;
}

.logo-container {
  @apply inline-block mb-6;
}

.logo-img {
  @apply w-16 h-16 rounded-2xl;
  border: 2px solid rgba(139, 92, 246, 0.5);
  box-shadow: 0 0 20px rgba(139, 92, 246, 0.4);
}

.gradient-title {
  @apply text-3xl font-bold mb-4;
  background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 50%, #06b6d4 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.gradient-divider {
  @apply w-20 h-1 mx-auto mb-4 rounded-full;
  background: linear-gradient(90deg, transparent, #8b5cf6, #ec4899, transparent);
}

.gradient-subtitle {
  @apply text-sm text-slate-400;
}

/* ==================== 表单 ==================== */
.gradient-form {
  @apply space-y-4;
}

:deep(.el-form-item__label) {
  @apply text-slate-300 font-medium;
}

:deep(.gradient-input .el-input__wrapper) {
  background: rgba(255, 255, 255, 0.05);
  @apply rounded-xl border;
  border-color: rgba(139, 92, 246, 0.3);
  transition: all 0.3s ease;
  box-shadow: none;
}

:deep(.gradient-input .el-input__wrapper:hover) {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(139, 92, 246, 0.5);
  box-shadow: 0 0 15px rgba(139, 92, 246, 0.2);
}

:deep(.gradient-input .el-input__wrapper.is-focus) {
  background: rgba(255, 255, 255, 0.1);
  border-color: #8b5cf6;
  box-shadow: 0 0 20px rgba(139, 92, 246, 0.4), 0 0 40px rgba(236, 72, 153, 0.2);
}

:deep(.gradient-input .el-input__inner) {
  color: #ffffff;
}

:deep(.gradient-input .el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.4);
}

/* ==================== 提交按钮 ==================== */
.submit-item :deep(.el-form-item__content) {
  line-height: 1;
}

.gradient-btn {
  @apply w-full py-3.5 text-base font-semibold text-white rounded-xl;
  background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%);
  border: none;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
  position: relative;
  overflow: hidden;
}

.gradient-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.gradient-btn:hover:not(:disabled)::before {
  left: 100%;
}

.gradient-btn:hover:not(:disabled) {
  box-shadow: 0 6px 25px rgba(139, 92, 246, 0.6);
  transform: translateY(-2px);
}

.gradient-btn:active:not(:disabled) {
  transform: translateY(0);
}

.gradient-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ==================== 切换链接 ==================== */
.link-item :deep(.el-form-item__content) {
  line-height: 1;
}

.toggle-link {
  @apply w-full text-center text-sm text-slate-400;
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.link-highlight {
  background: linear-gradient(135deg, #8b5cf6, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 600;
}

.toggle-link:hover {
  color: rgba(255, 255, 255, 0.8);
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
