<template>
  <div class="profile-bg min-h-screen p-4 sm:p-6 lg:p-8">

    <!-- 页面标题 -->
    <div class="mb-8 max-w-7xl mx-auto">
      <h1 class="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight">个人中心</h1>
      <p class="mt-2 text-slate-500 text-sm sm:text-base">管理您的个人信息和密码</p>
    </div>

    <!-- 主内容区 -->
    <div class="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

      <!-- 左栏 - 头像卡片 -->
      <div class="lg:col-span-1">
        <div class="glass-card">
          <div class="card-header">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
            <h3 class="card-title">头像</h3>
          </div>
          <div class="card-body">
            <div class="avatar-section">
              <ImageUploader v-model="profileForm.userAvatar" action="/api/config/upload/image" />
              <p class="mt-4 text-sm text-slate-500 text-center">点击图片更换头像</p>
              <div v-if="profileForm.userAvatar" class="mt-6 text-center">
                <p class="text-xs text-slate-400 mb-3">当前头像预览</p>
                <el-image :src="avatarUrl" fit="cover" class="avatar-preview-glass" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右栏 - 基本信息和密码 -->
      <div class="lg:col-span-2 space-y-6">

        <!-- 基本信息卡片 -->
        <div class="glass-card">
          <div class="card-header">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
            <h3 class="card-title">基本信息</h3>
          </div>
          <div class="card-body">
            <el-form :model="profileForm" :rules="profileRules" ref="profileFormRef" label-position="top" class="profile-form">
              <el-row :gutter="20">
                <el-col :xs="24" :sm="12">
                  <el-form-item label="昵称" prop="userName">
                    <el-input v-model="profileForm.userName" placeholder="请输入昵称" class="modern-input" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item label="账号">
                    <el-input v-model="userAccount" disabled class="disabled-input" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="用户角色">
                <div v-if="displayRoles.length > 0" class="flex gap-2">
                  <el-tag
                    v-for="role in displayRoles"
                    :key="role.id"
                    :type="getRoleTagType(role.roleKey || '')"
                    class="role-tag"
                  >
                    {{ role.roleName }}
                  </el-tag>
                </div>
                <el-tag v-else type="info" class="role-tag">普通用户</el-tag>
              </el-form-item>
              <el-form-item>
                <button type="button" class="btn-primary" :disabled="profileLoading" @click="handleUpdateProfile">
                  {{ profileLoading ? '保存中...' : '保存修改' }}
                </button>
              </el-form-item>
            </el-form>
          </div>
        </div>

        <!-- 修改密码卡片 -->
        <div class="glass-card">
          <div class="card-header">
            <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
            </svg>
            <h3 class="card-title">修改密码</h3>
          </div>
          <div class="card-body">
            <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-position="top" class="profile-form">
              <el-row :gutter="20">
                <el-col :xs="24" :sm="12">
                  <el-form-item label="旧密码" prop="oldPassword">
                    <el-input
                      v-model="passwordForm.oldPassword"
                      type="password"
                      placeholder="请输入旧密码"
                      show-password
                      class="modern-input"
                    />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <el-form-item label="新密码" prop="newPassword">
                    <el-input
                      v-model="passwordForm.newPassword"
                      type="password"
                      placeholder="请输入新密码（6-20位）"
                      show-password
                      class="modern-input"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="确认密码" prop="checkPassword">
                <el-input
                  v-model="passwordForm.checkPassword"
                  type="password"
                  placeholder="请再次输入新密码"
                  show-password
                  class="modern-input"
                />
              </el-form-item>
              <el-form-item>
                <button type="button" class="btn-warning" :disabled="passwordLoading" @click="handleUpdatePassword">
                  {{ passwordLoading ? '修改中...' : '修改密码' }}
                </button>
              </el-form-item>
            </el-form>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useLoginUserStore } from '@/stores/useLoginUserStore'
import { getCurrentUser } from '@/api/renzhengjiekou'
import { updateProfile, updatePassword } from '@/api/gerenziliaojiekou'
import ImageUploader from '@/components/ImageUploader.vue'
import { getResourceUrl } from '@/constants'

const loginUserStore = useLoginUserStore()

// 计算头像 URL（用于回显）
const avatarUrl = computed(() => getResourceUrl(profileForm.value.userAvatar))

// Profile Form
interface ProfileForm {
  userName: string
  userAvatar: string
}

const profileForm = ref<ProfileForm>({
  userName: '',
  userAvatar: ''
})

const profileFormRef = ref()
const profileLoading = ref(false)

const profileRules = {
  userName: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度为 2-20 位', trigger: 'blur' }
  ]
}

// Password Form
interface PasswordForm {
  oldPassword: string
  newPassword: string
  checkPassword: string
}

const passwordForm = ref<PasswordForm>({
  oldPassword: '',
  newPassword: '',
  checkPassword: ''
})

const passwordFormRef = ref()
const passwordLoading = ref(false)

const validateCheckPassword = (rule: any, value: string, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入新密码'))
  } else if (value !== passwordForm.value.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入旧密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 位', trigger: 'blur' }
  ],
  checkPassword: [
    { required: true, validator: validateCheckPassword, trigger: 'blur' }
  ]
}

// Computed
const userAccount = computed(() => loginUserStore.loginUser.userAccount || '')

// 显示角色列表
const displayRoles = computed(() => {
  return loginUserStore.loginUser.roles || []
})

// 获取角色标签类型
const getRoleTagType = (roleKey: string) => {
  if (roleKey === 'admin') return 'danger'
  if (roleKey === 'user') return 'info'
  return 'success'
}

const handleUpdateProfile = async () => {
  if (!profileFormRef.value) return

  await profileFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      profileLoading.value = true
      try {
        const res = await updateProfile({
          userName: profileForm.value.userName,
          userAvatar: profileForm.value.userAvatar
        })

        if (res.data.code === 0 || res.data.code === 200) {
          await fetchUserInfo()
          ElMessage.success('个人信息修改成功')
        } else {
          ElMessage.error(res.data.message || '修改失败')
        }
      } catch (error: any) {
        console.error('修改个人信息失败:', error)
        ElMessage.error(error.message || '修改失败，请稍后重试')
      } finally {
        profileLoading.value = false
      }
    }
  })
}

const handleUpdatePassword = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      passwordLoading.value = true
      try {
        const res = await updatePassword({
          oldPassword: passwordForm.value.oldPassword,
          newPassword: passwordForm.value.newPassword,
          checkPassword: passwordForm.value.checkPassword
        })

        if (res.data.code === 0 || res.data.code === 200) {
          ElMessage.success('密码修改成功，请重新登录')
          passwordForm.value = {
            oldPassword: '',
            newPassword: '',
            checkPassword: ''
          }
          passwordFormRef.value.resetFields()
        } else {
          ElMessage.error(res.data.message || '修改失败')
        }
      } catch (error: any) {
        console.error('修改密码失败:', error)
        ElMessage.error(error.message || '修改失败，请稍后重试')
      } finally {
        passwordLoading.value = false
      }
    }
  })
}

const fetchUserInfo = async () => {
  try {
    const res = await getCurrentUser()
    if (res.data.code === 0 || res.data.code === 200) {
      const user = res.data.data
      if (user) {
        loginUserStore.setLoginUser(user)
        profileForm.value = {
          userName: user.userName || '',
          userAvatar: user.userAvatar || ''
        }
      }
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

// Lifecycle
onMounted(async () => {
  const user = loginUserStore.loginUser
  if (user) {
    profileForm.value = {
      userName: user.userName || '',
      userAvatar: user.userAvatar || ''
    }
  }

  if (!user.userName) {
    await fetchUserInfo()
  }
})
</script>

<style scoped>
/* ==================== 页面背景 ==================== */
.profile-bg {
  @apply min-h-screen;
  background: var(--page-bg);
}

/* ==================== 卡片主体 ==================== */
.card-body {
  @apply p-6;
}

/* ==================== 头像区域 ==================== */
.avatar-section {
  @apply flex flex-col items-center;
}

.avatar-preview-glass {
  @apply rounded-full border-2;
  width: 100px;
  height: 100px;
  border-color: var(--glass-border);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* ==================== 表单样式 ==================== */
.profile-form {
  @apply flex flex-col gap-4;
}

/* ==================== 角色标签 ==================== */
.role-tag {
  @apply text-sm px-4 py-2;
}

/* ==================== 按钮样式 ==================== */
.btn-primary,
.btn-warning {
  @apply px-5 py-2.5 text-sm font-medium text-white rounded-lg;
  transition: all 0.2s ease;
}

.btn-primary {
  background: linear-gradient(to right, #3b82f6, #2563eb);
  box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(to right, #2563eb, #1d4ed8);
  box-shadow: 0 6px 8px -1px rgba(59, 130, 246, 0.4);
}

.btn-warning {
  background: linear-gradient(to right, #f97316, #ea580c);
  box-shadow: 0 4px 6px -1px rgba(249, 115, 22, 0.3);
}

.btn-warning:hover:not(:disabled) {
  background: linear-gradient(to right, #ea580c, #c2410c);
  box-shadow: 0 6px 8px -1px rgba(249, 115, 22, 0.4);
}

.btn-primary:disabled,
.btn-warning:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ==================== Element Plus 样式覆盖 ==================== */
:deep(.modern-input .el-input__wrapper) {
  background: var(--input-bg);
  @apply rounded-lg;
  transition: all 0.2s ease;
}

:deep(.modern-input .el-input__wrapper:hover) {
  border-color: var(--text-muted);
}

:deep(.modern-input .el-input__wrapper.is-focus) {
  border-color: #60a5fa;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

:deep(.disabled-input .el-input__wrapper) {
  background: var(--input-bg);
  color: var(--text-muted);
}

:deep(.el-form-item__label) {
  @apply font-medium text-sm;
  color: var(--text-primary);
}
</style>
