<template>
  <div class="bento-login-container">
    <!-- Bento Grid 背景 -->
    <div class="bento-bg">
      <div class="bento-item bento-1"></div>
      <div class="bento-item bento-2"></div>
      <div class="bento-item bento-3"></div>
      <div class="bento-item bento-4"></div>
      <div class="bento-item bento-5"></div>
    </div>

    <!-- 主卡片 -->
    <div class="bento-main-card">
      <!-- Logo 区域 -->
      <div class="bento-header">
        <div v-if="configStore.logo" class="bento-logo-box">
          <el-image :src="logoUrl" class="bento-logo" />
        </div>
        <h1 class="bento-title">{{ configStore.siteName }}</h1>
        <p class="bento-subtitle">{{ isRegister ? '创建新账户' : '登录您的账户' }}</p>
      </div>

      <!-- 表单区域 -->
      <el-form :model="formData" :rules="rules" ref="formRef" label-position="top" class="bento-form">
        <el-form-item v-if="isRegister" label="昵称" prop="userName">
          <el-input v-model="formData.userName" placeholder="请输入昵称" size="large" class="bento-input">
            <template #prefix>
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="用户名" prop="userAccount">
          <el-input v-model="formData.userAccount" placeholder="请输入用户名" size="large" class="bento-input">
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
            class="bento-input"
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
            class="bento-input"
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
          <button type="button" class="bento-btn" :disabled="loading" @click="handleSubmit">
            <span v-if="!loading">{{ isRegister ? '注册账户' : '登录' }}</span>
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
            <span>{{ isRegister ? '已有账号？' : '没有账号？' }}</span>
            <span class="link-action">{{ isRegister ? '登录' : '注册' }}</span>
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
/* ==================== Bento 容器 ==================== */
.bento-login-container {
  @apply flex items-center justify-center min-h-screen p-6 bg-slate-100;
  position: relative;
  overflow: hidden;
}

/* ==================== Bento 背景装饰 ==================== */
.bento-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  pointer-events: none;
}

.bento-item {
  position: absolute;
  border-radius: 1.5rem;
  opacity: 0.6;
  animation: bentoFloat 20s infinite ease-in-out;
}

.bento-1 {
  @apply w-64 h-64;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  top: 10%;
  left: 5%;
  animation-delay: 0s;
}

.bento-2 {
  @apply w-48 h-48;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  top: 60%;
  left: 10%;
  animation-delay: 4s;
}

.bento-3 {
  @apply w-56 h-56;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  top: 15%;
  right: 8%;
  animation-delay: 8s;
}

.bento-4 {
  @apply w-40 h-40;
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  bottom: 20%;
  right: 15%;
  animation-delay: 12s;
}

.bento-5 {
  @apply w-32 h-32;
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  top: 50%;
  right: 5%;
  animation-delay: 16s;
}

@keyframes bentoFloat {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
    opacity: 0.6;
  }
  25% {
    transform: translateY(-30px) rotate(5deg);
    opacity: 0.8;
  }
  50% {
    transform: translateY(-15px) rotate(-3deg);
    opacity: 0.5;
  }
  75% {
    transform: translateY(-25px) rotate(3deg);
    opacity: 0.7;
  }
}

/* ==================== Bento 主卡片 ==================== */
.bento-main-card {
  @apply w-full max-w-md rounded-3xl p-10;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow:
    0 4px 6px rgba(0, 0, 0, 0.05),
    0 10px 15px rgba(0, 0, 0, 0.1),
    0 20px 25px rgba(0, 0, 0, 0.05);
  position: relative;
  z-index: 1;
  animation: bentoCardAppear 0.5s ease-out;
}

@keyframes bentoCardAppear {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* ==================== 头部 ==================== */
.bento-header {
  @apply text-center mb-8;
}

.bento-logo-box {
  @apply inline-block mb-6;
}

.bento-logo {
  @apply w-16 h-16 rounded-2xl;
  border: 3px solid #e2e8f0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.bento-title {
  @apply text-3xl font-bold text-slate-800 mb-2;
}

.bento-subtitle {
  @apply text-slate-500;
}

/* ==================== 表单 ==================== */
.bento-form {
  @apply space-y-4;
}

:deep(.el-form-item__label) {
  @apply text-slate-700 font-medium;
}

:deep(.bento-input .el-input__wrapper) {
  @apply rounded-2xl border-2;
  border-color: #e2e8f0;
  background: #f8fafc;
  transition: all 0.2s ease;
  box-shadow: none;
}

:deep(.bento-input .el-input__wrapper:hover) {
  border-color: #cbd5e1;
  background: #ffffff;
}

:deep(.bento-input .el-input__wrapper.is-focus) {
  border-color: #667eea;
  background: #ffffff;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

/* ==================== 提交按钮 ==================== */
.submit-item :deep(.el-form-item__content) {
  line-height: 1;
}

.bento-btn {
  @apply w-full py-4 text-base font-semibold text-white rounded-2xl;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.bento-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
  transform: translateY(-2px);
}

.bento-btn:active:not(:disabled) {
  transform: translateY(0);
}

.bento-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ==================== 切换链接 ==================== */
.link-item :deep(.el-form-item__content) {
  line-height: 1;
}

.toggle-link {
  @apply w-full text-center text-slate-600;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.link-action {
  @apply font-semibold;
  color: #667eea;
  margin-left: 4px;
}

.toggle-link:hover .link-action {
  color: #5a67d8;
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
