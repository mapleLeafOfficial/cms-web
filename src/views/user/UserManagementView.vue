<template>
  <!-- 页面背景 -->
  <div class="user-management-bg min-h-screen p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <!-- 页面标题区 -->
      <div class="mb-8">
        <h1 class="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight">用户管理</h1>
        <p class="mt-2 text-slate-500 text-sm sm:text-base">管理系统用户、分配角色、控制访问权限</p>
      </div>

      <!-- 搜索和操作栏 -->
      <div class="glass-card mb-6">
        <div class="card-body">
          <div class="flex flex-col lg:flex-row gap-4">
            <!-- 搜索表单 -->
            <div class="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <el-input
                v-model="queryParams.userAccount"
                placeholder="搜索用户账号"
                clearable
                @clear="handleSearch"
              >
                <template #prefix>
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                  </svg>
                </template>
              </el-input>

              <el-input
                v-model="queryParams.userName"
                placeholder="搜索用户昵称"
                clearable
                @clear="handleSearch"
              >
                <template #prefix>
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                </template>
              </el-input>

              <el-select
                v-model="queryParams.userStatus"
                placeholder="用户状态"
                clearable
                @change="handleSearch"
              >
                <el-option label="全部" :value="undefined" />
                <el-option label="正常" :value="0" />
                <el-option label="冻结" :value="1" />
              </el-select>
            </div>

            <!-- 操作按钮 -->
            <div class="flex items-center gap-2">
              <button class="btn-primary" @click="handleSearch">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                搜索
              </button>
              <button class="btn-primary" @click="openAddDialog">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                </svg>
                新增用户
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 用户表格 -->
      <div class="glass-card overflow-hidden">
        <el-table
          :data="tableData"
          v-loading="loading"
          stripe
          class="w-full"
          :header-cell-style="{
            background: 'var(--card-bg)',
            color: 'var(--text-primary)',
            fontWeight: '600'
          }"
        >
          <el-table-column prop="userAccount" label="账号" width="150" />
          <el-table-column prop="userName" label="昵称" width="150" />
          <el-table-column label="头像" width="80">
            <template #default="{ row }">
              <el-avatar :src="row.userAvatar" :size="40">
                {{ row.userName?.charAt(0) || '?' }}
              </el-avatar>
            </template>
          </el-table-column>
          <el-table-column label="角色" min-width="200">
            <template #default="{ row }">
              <div class="flex flex-wrap gap-1">
                <el-tag
                  v-for="role in row.roles"
                  :key="role.id"
                  size="small"
                  type="primary"
                >
                  {{ role.roleName }}
                </el-tag>
                <span v-if="!row.roles?.length" class="text-slate-400 text-sm">未分配角色</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-switch
                :model-value="row.userStatus === 0"
                @change="handleStatusChange(row)"
                :loading="statusLoading[row.id]"
                active-text="正常"
                inactive-text="冻结"
              />
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatDateTime(row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="260" fixed="right">
            <template #default="{ row }">
              <div class="flex items-center gap-2">
                <button
                  class="px-3 py-1.5 text-sm font-medium rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                  @click="openEditDialog(row)"
                >
                  编辑
                </button>
                <button
                  class="px-3 py-1.5 text-sm font-medium rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors"
                  @click="handleResetPassword(row)"
                >
                  重置密码
                </button>
                <button
                  class="px-3 py-1.5 text-sm font-medium rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                  @click="handleDelete(row)"
                >
                  删除
                </button>
              </div>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="px-6 py-4 border-t border-slate-200/50">
          <el-pagination
            v-model:current-page="queryParams.current"
            v-model:page-size="queryParams.pageSize"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="fetchUsers"
            @current-change="fetchUsers"
          />
        </div>
      </div>
    </div>

    <!-- 新增/编辑用户对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="80px"
        class="px-4"
      >
        <el-form-item label="账号" prop="userAccount">
          <el-input
            v-model="formData.userAccount"
            placeholder="请输入用户账号"
            :disabled="isEdit"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="密码" prop="userPassword" v-if="!isEdit">
          <el-input
            v-model="formData.userPassword"
            type="password"
            placeholder="请输入用户密码"
            show-password
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="昵称" prop="userName">
          <el-input
            v-model="formData.userName"
            placeholder="请输入用户昵称"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="头像">
          <el-input
            v-model="formData.userAvatar"
            placeholder="请输入头像URL"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="角色" prop="roleIds">
          <el-select
            v-model="formData.roleIds"
            multiple
            placeholder="请选择角色"
            class="w-full"
          >
            <el-option
              v-for="role in roleList"
              :key="role.id"
              :label="role.roleName"
              :value="role.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态" prop="userStatus">
          <el-radio-group v-model="formData.userStatus">
            <el-radio :value="0">正常</el-radio>
            <el-radio :value="1">冻结</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-3 px-4 pb-4">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            {{ isEdit ? '保存' : '创建' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  listUserByPage,
  addUser,
  updateUser,
  deleteUser,
  updateUserStatus,
  resetPassword
} from '@/api/yonghuguanlijiekou'
import { listRole } from '@/api/jiaoseguanlijiekou'
import type { RoleVO } from '@/api/typings'

// 查询参数
const queryParams = reactive({
  current: 1,
  pageSize: 10,
  userAccount: '',
  userName: '',
  userStatus: undefined as number | undefined
})

// 表格数据
const tableData = ref<any[]>([])
const total = ref(0)
const loading = ref(false)
const statusLoading = reactive<Record<number, boolean>>({})

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)

// 表单数据
const formRef = ref<FormInstance>()
const formData = reactive({
  id: undefined as number | undefined,
  userAccount: '',
  userPassword: '',
  userName: '',
  userAvatar: '',
  userStatus: 0,
  roleIds: [] as number[]
})

// 角色列表
const roleList = ref<RoleVO[]>([])

// 表单验证规则
const formRules: FormRules = {
  userAccount: [
    { required: true, message: '请输入用户账号', trigger: 'blur' },
    { min: 3, max: 20, message: '账号长度应为3-20个字符', trigger: 'blur' }
  ],
  userPassword: [
    { required: true, message: '请输入用户密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6个字符', trigger: 'blur' }
  ],
  userName: [
    { required: true, message: '请输入用户昵称', trigger: 'blur' }
  ],
  roleIds: [
    { required: true, message: '请至少选择一个角色', trigger: 'change', type: 'array', min: 1 }
  ]
}

// 获取用户列表
const fetchUsers = async () => {
  loading.value = true
  try {
    const res = await listUserByPage(queryParams)
    if (res.data?.data) {
      tableData.value = res.data.data.content || []
      total.value = res.data.data.totalElements || 0
    }
  } catch (error) {
    console.error('获取用户列表失败:', error)
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

// 获取角色列表
const fetchRoles = async () => {
  try {
    const res = await listRole()
    if (res.data?.data) {
      roleList.value = res.data.data
    }
  } catch (error) {
    console.error('获取角色列表失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  queryParams.current = 1
  fetchUsers()
}

// 打开新增对话框
const openAddDialog = () => {
  isEdit.value = false
  Object.assign(formData, {
    id: undefined,
    userAccount: '',
    userPassword: '',
    userName: '',
    userAvatar: '',
    userStatus: 0,
    roleIds: []
  })
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (row: any) => {
  isEdit.value = true
  Object.assign(formData, {
    id: row.id,
    userAccount: row.userAccount,
    userPassword: '',
    userName: row.userName,
    userAvatar: row.userAvatar || '',
    userStatus: row.userStatus,
    roleIds: row.roles?.map((r: any) => r.id) || []
  })
  dialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        let res
        if (isEdit.value) {
          res = await updateUser(formData)
        } else {
          res = await addUser(formData)
        }
        // 检查响应状态码，只有成功时才显示成功消息
        if (res.data?.code === 0 || res.data?.code === 200) {
          ElMessage.success(isEdit.value ? '用户更新成功' : '用户创建成功')
          dialogVisible.value = false
          fetchUsers()
        }
        // 权限错误（40300）等已由响应拦截器处理，这里不需要额外处理
      } catch (error: any) {
        // 错误已在响应拦截器中处理
        console.error('操作失败:', error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 状态切换
const handleStatusChange = async (row: any) => {
  const newStatus = row.userStatus === 0 ? 1 : 0
  statusLoading[row.id] = true
  try {
    const res = await updateUserStatus({ id: row.id, status: newStatus })
    if (res.data?.code === 0 || res.data?.code === 200) {
      row.userStatus = newStatus
      ElMessage.success('状态更新成功')
    }
  } catch (error) {
    // 错误已在响应拦截器中处理
    console.error('状态更新失败:', error)
  } finally {
    statusLoading[row.id] = false
  }
}

// 重置密码
const handleResetPassword = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要重置用户 "${row.userName}" 的密码吗？重置后密码为：123456`,
      '重置密码',
      { type: 'warning' }
    )
    const res = await resetPassword({ id: row.id })
    if (res.data?.code === 0 || res.data?.code === 200) {
      ElMessage.success('密码重置成功，新密码为：123456')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在响应拦截器中处理
      console.error('密码重置失败:', error)
    }
  }
}

// 删除用户
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${row.userName}" 吗？`,
      '删除用户',
      { type: 'error' }
    )
    const res = await deleteUser({ id: row.id })
    if (res.data?.code === 0 || res.data?.code === 200) {
      ElMessage.success('删除成功')
      fetchUsers()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在响应拦截器中处理
      console.error('删除失败:', error)
    }
  }
}

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchUsers()
  fetchRoles()
})
</script>

<style scoped>
/* 使用全局 CSS 变量 */
.user-management-bg {
  background: var(--page-bg);
}
</style>
