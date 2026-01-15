<template>
  <div class="split-screen-container">
    <!-- 左侧视觉区 -->
    <div class="visual-section">
      <div class="visual-content">
        <div v-if="configStore.logo" class="visual-logo">
          <el-image :src="logoUrl" class="logo-img" />
        </div>
        <h1 class="visual-title">{{ configStore.siteName }}</h1>
        <p class="visual-desc">现代化的内容管理解决方案</p>

        <!-- 特性列表 -->
        <div class="features-list">
          <div class="feature-card">
            <div class="feature-icon">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <div class="feature-text">
              <h3>快速高效</h3>
              <p>优化的性能，流畅的体验</p>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
            </div>
            <div class="feature-text">
              <h3>安全可靠</h3>
              <p>企业级安全保障</p>
            </div>
          </div>

          <div class="feature-card">
            <div class="feature-icon">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"/>
              </svg>
            </div>
            <div class="feature-text">
              <h3>灵活配置</h3>
              <p>满足各种业务需求</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧表单区 -->
    <div class="form-section">
      <div class="form-container">
        <!-- 顶部 Logo（移动端显示） -->
        <div class="mobile-logo">
          <div v-if="configStore.logo" class="mobile-logo-wrapper">
            <el-image :src="logoUrl" class="mobile-logo-img" />
          </div>
        </div>

        <div class="form-header">
          <h2 class="form-title">{{ isRegister ? '创建账户' : '欢迎回来' }}</h2>
          <p class="form-subtitle">{{ isRegister ? '填写信息开始使用' : '登录以继续使用系统' }}</p>
        </div>

        <el-form :model="formData" :rules="rules" ref="formRef" label-position="top" class="split-form">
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
              <span v-if="!loading">{{ isRegister ? '创建账户' : '登录' }}</span>
              <span v-else class="flex items-center gap-2">
                <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ isRegister ? '创建中...' : '登录中...' }}
              </span>
            </button>
          </el-form-item>

          <el-form-item class="link-item">
            <button type="button" class="toggle-link" @click="toggleMode">
              {{ isRegister ? '已有账户？' : '没有账户？' }}
              <span>{{ isRegister ? '立即登录' : '立即注册' }}</span>
            </button>
          </el-form-item>
        </el-form>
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
/* ==================== 分屏容器 ==================== */
.split-screen-container {
  @apply flex min-h-screen;
}

/* ==================== 左侧视觉区 ==================== */
.visual-section {
  @apply hidden lg:flex lg:w-1/2 xl:w-3/5;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.visual-section::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 80%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
  animation: float 20s infinite ease-in-out;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  50% { transform: translate(-30px, 30px) rotate(5deg); }
}

.visual-content {
  @apply relative z-10 flex flex-col justify-center h-full p-16 text-white;
}

.visual-logo {
  @apply mb-8;
}

.logo-img {
  @apply w-20 h-20 rounded-2xl bg-white/20 p-4;
}

.visual-title {
  @apply text-5xl font-bold mb-4;
}

.visual-desc {
  @apply text-xl text-white/80 mb-16;
}

.features-list {
  @apply space-y-6;
}

.feature-card {
  @apply flex items-center gap-6 p-6 rounded-2xl bg-white/10 backdrop-blur-sm;
  transition: all 0.3s ease;
}

.feature-card:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateX(10px);
}

.feature-icon {
  @apply flex items-center justify-center w-14 h-14 rounded-xl bg-white/20;
}

.feature-text h3 {
  @apply text-lg font-semibold mb-1;
}

.feature-text p {
  @apply text-sm text-white/70;
}

/* ==================== 右侧表单区 ==================== */
.form-section {
  @apply flex-1 flex items-center justify-center p-8 bg-slate-50;
}

.form-container {
  @apply w-full max-w-md;
}

.mobile-logo {
  @apply lg:hidden text-center mb-8;
}

.mobile-logo-wrapper {
  @apply inline-block;
}

.mobile-logo-img {
  @apply w-16 h-16 rounded-2xl;
  border: 2px solid #e2e8f0;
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
.split-form {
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
  @apply shadow-lg ring-2 ring-indigo-500/20;
}

/* ==================== 提交按钮 ==================== */
.submit-item :deep(.el-form-item__content) {
  line-height: 1;
}

.submit-btn {
  @apply w-full py-4 text-lg font-semibold text-white rounded-xl;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.submit-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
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
  @apply w-full text-center text-slate-600;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  transition: color 0.2s ease;
}

.toggle-link span {
  @apply text-indigo-600 font-medium;
}

.toggle-link:hover {
  color: #4f46e5;
}

.toggle-link:hover span {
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
