<template>
  <!-- 页面背景 -->
  <div class="role-management-bg min-h-screen p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <!-- 页面标题区 -->
      <div class="mb-8">
        <h1 class="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight">角色管理</h1>
        <p class="mt-2 text-slate-500 text-sm sm:text-base">管理系统角色、分配菜单权限、查看用户关联</p>
      </div>

      <!-- 操作栏 -->
      <div class="glass-card mb-6">
        <div class="card-body">
          <div class="flex justify-between items-center">
            <div class="text-slate-600">
              共 <span class="font-semibold text-blue-600">{{ roleList.length }}</span> 个角色
            </div>
            <button class="btn-primary" @click="openAddDialog">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              新增角色
            </button>
          </div>
        </div>
      </div>

      <!-- 角色表格 -->
      <div class="glass-card overflow-hidden">
        <el-table
          :data="roleList"
          v-loading="loading"
          stripe
          class="w-full"
          :header-cell-style="{
            background: 'var(--card-bg)',
            color: 'var(--text-primary)',
            fontWeight: '600'
          }"
        >
          <el-table-column prop="roleName" label="角色名称" width="200" />
          <el-table-column prop="roleKey" label="角色标识" width="200">
            <template #default="{ row }">
              <el-tag type="info" size="small">{{ row.roleKey }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" min-width="200" />
          <el-table-column label="用户数" width="100">
            <template #default="{ row }">
              <el-tag type="primary" size="small">{{ roleUserCounts[row.id] || 0 }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatDateTime(row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="300" fixed="right">
            <template #default="{ row }">
              <div class="flex items-center gap-2">
                <button
                  class="px-3 py-1.5 text-sm font-medium rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                  @click="openEditDialog(row)"
                >
                  编辑
                </button>
                <button
                  class="px-3 py-1.5 text-sm font-medium rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors"
                  @click="openPermissionDialog(row)"
                >
                  分配权限
                </button>
                <button
                  class="px-3 py-1.5 text-sm font-medium rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                  @click="openUserListDialog(row)"
                >
                  查看用户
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
      </div>
    </div>

    <!-- 新增/编辑角色对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑角色' : '新增角色'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="80px"
        class="px-4"
      >
        <el-form-item label="角色名称" prop="roleName">
          <el-input
            v-model="formData.roleName"
            placeholder="请输入角色名称"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="角色标识" prop="roleKey">
          <el-input
            v-model="formData.roleKey"
            placeholder="请输入角色标识（如：admin）"
            :disabled="isEdit"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="描述">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
            class="modern-input"
          />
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

    <!-- 分配权限对话框 -->
    <el-dialog
      v-model="permissionDialogVisible"
      title="分配菜单权限"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="px-4" v-loading="permissionLoading">
        <div class="flex items-center gap-4 mb-4">
          <el-button size="small" @click="expandAll">展开全部</el-button>
          <el-button size="small" @click="collapseAll">折叠全部</el-button>
          <el-checkbox v-model="checkAll" @change="handleCheckAll">全选</el-checkbox>
        </div>
        <el-tree
          ref="treeRef"
          :data="menuTree"
          :props="{ label: 'name', children: 'children' }"
          show-checkbox
          node-key="id"
          :default-checked-keys="selectedMenuIds"
          class="border border-slate-200 rounded-lg p-4"
        />
      </div>

      <template #footer>
        <div class="flex justify-end gap-3 px-4 pb-4">
          <el-button @click="permissionDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSavePermissions" :loading="permissionLoading">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 角色用户列表对话框 -->
    <el-dialog
      v-model="userListDialogVisible"
      :title="`角色「${currentRole?.roleName}」的用户列表`"
      width="900px"
    >
      <div class="px-4">
        <!-- 搜索栏 -->
        <div class="flex gap-3 mb-4">
          <el-input
            v-model="userQueryParams.userAccount"
            placeholder="搜索账号"
            clearable
            style="width: 200px"
            @clear="fetchRoleUsers"
          >
            <template #prefix>
              <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </template>
          </el-input>

          <el-input
            v-model="userQueryParams.userName"
            placeholder="搜索昵称"
            clearable
            style="width: 200px"
            @clear="fetchRoleUsers"
          />

          <el-select
            v-model="userQueryParams.userStatus"
            placeholder="状态"
            clearable
            style="width: 120px"
            @change="fetchRoleUsers"
          >
            <el-option label="正常" :value="0" />
            <el-option label="冻结" :value="1" />
          </el-select>

          <el-button type="primary" @click="fetchRoleUsers">搜索</el-button>
        </div>

        <!-- 用户表格 -->
        <el-table
          :data="userList"
          v-loading="userListLoading"
          stripe
          max-height="400"
        >
          <el-table-column prop="userAccount" label="账号" width="150" />
          <el-table-column prop="userName" label="昵称" width="150" />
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
              </div>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.userStatus === 0 ? 'success' : 'danger'" size="small">
                {{ row.userStatus === 0 ? '正常' : '冻结' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="flex justify-center mt-4">
          <el-pagination
            v-model:current-page="userQueryParams.current"
            v-model:page-size="userQueryParams.pageSize"
            :total="userTotal"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next"
            @size-change="fetchRoleUsers"
            @current-change="fetchRoleUsers"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  listRole,
  addRole,
  updateRole,
  deleteRole,
  assignPermissions,
  getRoleUsers,
  getRoleMenuIds
} from '@/api/jiaoseguanlijiekou'
import { getMenuTree } from '@/api/caidanguanlijiekou'
import type { RoleVO } from '@/api/typings'

// 加载状态
const loading = ref(false)
const submitLoading = ref(false)
const permissionLoading = ref(false)
const userListLoading = ref(false)

// 角色列表
const roleList = ref<RoleVO[]>([])
const roleUserCounts = reactive<Record<number, number>>({})

// 对话框
const dialogVisible = ref(false)
const permissionDialogVisible = ref(false)
const userListDialogVisible = ref(false)
const isEdit = ref(false)

// 当前操作的角色
const currentRole = ref<RoleVO | null>(null)

// 表单
const formRef = ref<FormInstance>()
const formData = reactive({
  id: undefined as number | undefined,
  roleName: '',
  roleKey: '',
  description: ''
})

// 表单验证规则
const formRules: FormRules = {
  roleName: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ],
  roleKey: [
    { required: true, message: '请输入角色标识', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '角色标识只能包含字母、数字和下划线', trigger: 'blur' }
  ]
}

// 权限树
const treeRef = ref()
const menuTree = ref<any[]>([])
const selectedMenuIds = ref<number[]>([])
const checkAll = ref(false)

// 角色用户列表
const userList = ref<any[]>([])
const userTotal = ref(0)
const userQueryParams = reactive({
  current: 1,
  pageSize: 10,
  userAccount: '',
  userName: '',
  userStatus: undefined as number | undefined
})

// 获取角色列表
const fetchRoles = async () => {
  loading.value = true
  try {
    const res = await listRole()
    if (res.data?.data) {
      roleList.value = res.data.data
      // 获取每个角色的用户数量
      for (const role of roleList.value) {
        try {
          const userRes = await getRoleUsers({ id: role.id }, { current: 1, pageSize: 1 })
          roleUserCounts[role.id] = userRes.data?.data?.totalElements || 0
        } catch {
          roleUserCounts[role.id] = 0
        }
      }
    }
  } catch (error) {
    console.error('获取角色列表失败:', error)
    ElMessage.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}

// 获取菜单树
const fetchMenuTree = async () => {
  try {
    const res = await getMenuTree()
    if (res.data?.data) {
      menuTree.value = res.data.data
    }
  } catch (error) {
    console.error('获取菜单树失败:', error)
  }
}

// 打开新增对话框
const openAddDialog = () => {
  isEdit.value = false
  Object.assign(formData, {
    id: undefined,
    roleName: '',
    roleKey: '',
    description: ''
  })
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (role: RoleVO) => {
  isEdit.value = true
  Object.assign(formData, {
    id: role.id,
    roleName: role.roleName,
    roleKey: role.roleKey,
    description: role.description || ''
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
          res = await updateRole(formData)
        } else {
          res = await addRole(formData)
        }
        // 检查响应状态码，只有成功时才显示成功消息
        if (res.data?.code === 0 || res.data?.code === 200) {
          ElMessage.success(isEdit.value ? '角色更新成功' : '角色创建成功')
          dialogVisible.value = false
          fetchRoles()
        }
      } catch (error: any) {
        // 错误已在响应拦截器中处理
        console.error('操作失败:', error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 删除角色
const handleDelete = async (role: RoleVO) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除角色 "${role.roleName}" 吗？`,
      '删除角色',
      { type: 'error' }
    )
    const res = await deleteRole({ id: role.id })
    if (res.data?.code === 0 || res.data?.code === 200) {
      ElMessage.success('删除成功')
      fetchRoles()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在响应拦截器中处理
      console.error('删除失败:', error)
    }
  }
}

// 打开权限对话框
const openPermissionDialog = async (role: RoleVO) => {
  currentRole.value = role
  permissionLoading.value = true
  try {
    // 获取角色已有的菜单权限
    const res = await getRoleMenuIds({ id: role.id })
    if (res.data?.data) {
      selectedMenuIds.value = res.data.data
    } else {
      selectedMenuIds.value = []
    }
    permissionDialogVisible.value = true
  } catch (error) {
    console.error('获取角色权限失败:', error)
    ElMessage.error('获取角色权限失败')
    selectedMenuIds.value = []
    permissionDialogVisible.value = true
  } finally {
    permissionLoading.value = false
  }
}

// 展开/折叠全部
const expandAll = () => {
  const nodes = treeRef.value?.store?.nodesMap
  if (nodes) {
    Object.values(nodes).forEach((node: any) => node.expand())
  }
}

const collapseAll = () => {
  const nodes = treeRef.value?.store?.nodesMap
  if (nodes) {
    Object.values(nodes).forEach((node: any) => node.collapse())
  }
}

// 全选/取消全选
const handleCheckAll = () => {
  if (checkAll.value) {
    treeRef.value?.setCheckedKeys(getAllMenuIds(menuTree.value))
  } else {
    treeRef.value?.setCheckedKeys([])
  }
}

// 获取所有菜单ID
const getAllMenuIds = (menus: any[]): number[] => {
  const ids: number[] = []
  const traverse = (list: any[]) => {
    list.forEach(item => {
      ids.push(item.id)
      if (item.children?.length) {
        traverse(item.children)
      }
    })
  }
  traverse(menus)
  return ids
}

// 保存权限
const handleSavePermissions = async () => {
  if (!currentRole.value) return
  permissionLoading.value = true
  try {
    const checkedKeys = treeRef.value?.getCheckedKeys() || []
    const halfCheckedKeys = treeRef.value?.getHalfCheckedKeys() || []
    const allMenuIds = [...checkedKeys, ...halfCheckedKeys]

    const res = await assignPermissions({
      roleId: currentRole.value.id,
      menuIds: allMenuIds
    })
    if (res.data?.code === 0 || res.data?.code === 200) {
      ElMessage.success('权限分配成功')
      permissionDialogVisible.value = false
    }
  } catch (error: any) {
    // 错误已在响应拦截器中处理
    console.error('权限分配失败:', error)
  } finally {
    permissionLoading.value = false
  }
}

// 打开用户列表对话框
const openUserListDialog = (role: RoleVO) => {
  currentRole.value = role
  userQueryParams.current = 1
  userQueryParams.userAccount = ''
  userQueryParams.userName = ''
  userQueryParams.userStatus = undefined
  userListDialogVisible.value = true
  fetchRoleUsers()
}

// 获取角色用户列表
const fetchRoleUsers = async () => {
  if (!currentRole.value) return
  userListLoading.value = true
  try {
    const res = await getRoleUsers({ id: currentRole.value.id }, userQueryParams)
    if (res.data?.data) {
      userList.value = res.data.data.content || []
      userTotal.value = res.data.data.totalElements || 0
    }
  } catch (error) {
    console.error('获取用户列表失败:', error)
    ElMessage.error('获取用户列表失败')
  } finally {
    userListLoading.value = false
  }
}

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchRoles()
  fetchMenuTree()
})
</script>

<style scoped>
.role-management-bg {
  background: var(--page-bg);
}
</style>
