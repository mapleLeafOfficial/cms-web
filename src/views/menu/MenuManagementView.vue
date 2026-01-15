<template>
  <!-- 页面背景 -->
  <div class="menu-management-bg min-h-screen p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <!-- 页面标题区 -->
      <div class="mb-8">
        <h1 class="text-2xl sm:text-3xl font-semibold text-slate-800 tracking-tight">菜单管理</h1>
        <p class="mt-2 text-slate-500 text-sm sm:text-base">管理系统菜单，最多支持三级结构</p>
      </div>

      <!-- 操作栏 -->
      <div class="glass-card mb-6">
        <div class="card-body">
          <div class="flex justify-between items-center">
            <div class="flex items-center gap-4">
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-purple-500"></span>
                <span class="text-sm text-slate-600">目录 (一级)</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-blue-500"></span>
                <span class="text-sm text-slate-600">菜单 (二级)</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-green-500"></span>
                <span class="text-sm text-slate-600">按钮 (三级)</span>
              </div>
            </div>
            <button class="btn-primary" @click="openAddDialog(null)">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              新增根菜单
            </button>
          </div>
        </div>
      </div>

      <!-- 菜单树表格 -->
      <div class="glass-card overflow-hidden">
        <el-table
          :data="menuTree"
          v-loading="loading"
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
          row-key="id"
          stripe
          class="w-full"
          :header-cell-style="{
            background: 'var(--card-bg)',
            color: 'var(--text-primary)',
            fontWeight: '600'
          }"
        >
          <el-table-column prop="name" label="菜单名称" min-width="200">
            <template #default="{ row }">
              <div class="flex items-center gap-2">
                <component :is="getMenuIcon(row)" class="w-4 h-4" />
                <span>{{ row.name }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="图标" width="100">
            <template #default="{ row }">
              <span v-if="row.icon" class="text-lg">{{ row.icon }}</span>
              <span v-else class="text-slate-300">-</span>
            </template>
          </el-table-column>

          <el-table-column prop="path" label="路由路径" min-width="180" />

          <el-table-column label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeColor(row.type)" size="small">
                {{ getTypeName(row.type) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="sort" label="排序" width="80" />

          <el-table-column label="可见" width="80">
            <template #default="{ row }">
              <el-tag :type="row.visible === 1 ? 'success' : 'info'" size="small">
                {{ row.visible === 1 ? '显示' : '隐藏' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="createTime" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatDateTime(row.createTime) }}
            </template>
          </el-table-column>

          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <div class="flex items-center gap-2">
                <button
                  v-if="canAddChild(row)"
                  class="px-3 py-1.5 text-sm font-medium rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                  @click="openAddDialog(row)"
                >
                  新增子菜单
                </button>
                <button
                  class="px-3 py-1.5 text-sm font-medium rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                  @click="openEditDialog(row)"
                >
                  编辑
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

    <!-- 新增/编辑菜单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑菜单' : (formData.parentId ? '新增子菜单' : '新增根菜单')"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="px-4"
      >
        <!-- 父级菜单：新增根菜单时不显示，新增子菜单/编辑时显示为只读 -->
        <el-form-item label="父级菜单" v-if="formData.parentId !== undefined">
          <el-input
            :value="getParentMenuName()"
            disabled
            placeholder="根菜单"
            class="modern-input"
          >
            <template #prefix>
              <span class="text-slate-400">
                {{ getParentMenuIcon() }}
              </span>
            </template>
          </el-input>
        </el-form-item>

        <!-- 菜单类型：根据父菜单类型自动确定，显示为只读标签 -->
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="formData.type" disabled>
            <el-radio :value="0">目录 (一级)</el-radio>
            <el-radio :value="1">菜单 (二级)</el-radio>
            <el-radio :value="2">按钮 (三级)</el-radio>
          </el-radio-group>
          <div class="text-xs text-slate-400 mt-1">
            {{ getTypeDescription() }}
          </div>
        </el-form-item>

        <el-form-item label="菜单名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入菜单名称"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="菜单图标">
          <el-input
            v-model="formData.icon"
            placeholder="请输入图标 (如: 📁)"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="路由路径" prop="path" v-if="formData.type !== 2">
          <el-input
            v-model="formData.path"
            placeholder="请输入路由路径 (如: /user)"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="组件路径" v-if="formData.type === 1">
          <el-input
            v-model="formData.component"
            placeholder="请输入组件路径 (如: @/views/user/UserManagementView.vue)"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="权限标识" v-if="formData.type === 2">
          <el-input
            v-model="formData.perms"
            placeholder="请输入权限标识 (如: user:add)"
            class="modern-input"
          />
        </el-form-item>

        <el-form-item label="显示排序" prop="sort">
          <el-input-number
            v-model="formData.sort"
            :min="0"
            :max="999"
            class="w-full"
          />
        </el-form-item>

        <el-form-item label="显示状态">
          <el-radio-group v-model="formData.visible">
            <el-radio :value="1">显示</el-radio>
            <el-radio :value="0">隐藏</el-radio>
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
  getMenuTree,
  addMenu,
  updateMenu,
  deleteMenu,
  getMenuById
} from '@/api/caidanguanlijiekou'

// 加载状态
const loading = ref(false)
const submitLoading = ref(false)

// 菜单树
const menuTree = ref<any[]>([])

// 对话框
const dialogVisible = ref(false)
const isEdit = ref(false)

// 表单
const formRef = ref<FormInstance>()
const formData = reactive({
  id: undefined as number | undefined,
  parentId: undefined as number | undefined,
  name: '',
  icon: '',
  path: '',
  component: '',
  perms: '',
  type: 0,
  sort: 0,
  visible: 1
})

// 表单验证规则
const formRules: FormRules = {
  type: [
    { required: true, message: '请选择菜单类型', trigger: 'change' }
  ],
  name: [
    { required: true, message: '请输入菜单名称', trigger: 'blur' }
  ],
  path: [
    { required: true, message: '请输入路由路径', trigger: 'blur' }
  ],
  sort: [
    { required: true, message: '请输入排序', trigger: 'blur' }
  ]
}

// 获取父级菜单名称
const getParentMenuName = (): string => {
  if (!formData.parentId) return '根菜单（无父级）'

  const findMenu = (menus: any[], id: number): any => {
    for (const menu of menus) {
      if (menu.id === id) return menu
      if (menu.children) {
        const found = findMenu(menu.children, id)
        if (found) return found
      }
    }
    return null
  }

  const parent = findMenu(menuTree.value, formData.parentId)
  return parent ? `${parent.name}（${getTypeName(parent.type)}）` : '未知父级菜单'
}

// 获取父级菜单图标
const getParentMenuIcon = (): string => {
  if (!formData.parentId) return '📁'

  const findMenu = (menus: any[], id: number): any => {
    for (const menu of menus) {
      if (menu.id === id) return menu
      if (menu.children) {
        const found = findMenu(menu.children, id)
        if (found) return found
      }
    }
    return null
  }

  const parent = findMenu(menuTree.value, formData.parentId)
  if (parent?.icon) return parent.icon

  // 根据类型返回默认图标
  const defaultIcons: Record<number, string> = {
    0: '📁', // 目录
    1: '📄', // 菜单
    2: '🔘'  // 按钮
  }
  return defaultIcons[parent?.type || 0] || '📁'
}

// 获取菜单类型描述
const getTypeDescription = (): string => {
  if (formData.parentId === undefined) {
    return '根菜单：一级目录，可包含子菜单和页面'
  }

  const findMenu = (menus: any[], id: number): any => {
    for (const menu of menus) {
      if (menu.id === id) return menu
      if (menu.children) {
        const found = findMenu(menu.children, id)
        if (found) return found
      }
    }
    return null
  }

  const parent = findMenu(menuTree.value, formData.parentId)
  if (!parent) return ''

  if (parent.type === 0) {
    return '子菜单：二级页面，属于某个目录'
  } else if (parent.type === 1) {
    return '按钮：三级权限按钮，属于某个页面'
  }
  return ''
}

// 获取菜单列表
const fetchMenuTree = async () => {
  loading.value = true
  try {
    const res = await getMenuTree()
    if (res.data?.data) {
      menuTree.value = res.data.data
    }
  } catch (error) {
    console.error('获取菜单树失败:', error)
    ElMessage.error('获取菜单树失败')
  } finally {
    loading.value = false
  }
}

// 打开新增对话框
const openAddDialog = (parent: any | null) => {
  isEdit.value = false
  Object.assign(formData, {
    id: undefined,
    parentId: parent?.id,
    name: '',
    icon: '',
    path: '',
    component: '',
    perms: '',
    type: parent ? (parent.type === 0 ? 1 : 2) : 0,
    sort: 0,
    visible: 1
  })
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = async (row: any) => {
  isEdit.value = true
  try {
    const res = await getMenuById({ id: row.id })
    if (res.data?.data) {
      const menu = res.data.data
      Object.assign(formData, {
        id: menu.id,
        parentId: menu.parentId,
        name: menu.name || '',
        icon: menu.icon || '',
        path: menu.path || '',
        component: menu.component || '',
        perms: menu.perms || '',
        type: menu.type || 0,
        sort: menu.sort || 0,
        visible: menu.visible ?? 1
      })
    }
  } catch (error) {
    ElMessage.error('获取菜单详情失败')
  }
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
          res = await updateMenu(formData)
        } else {
          res = await addMenu(formData)
        }
        // 检查响应状态码，只有成功时才显示成功消息
        if (res.data?.code === 0 || res.data?.code === 200) {
          ElMessage.success(isEdit.value ? '菜单更新成功' : '菜单创建成功')
          dialogVisible.value = false
          fetchMenuTree()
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

// 删除菜单
const handleDelete = async (row: any) => {
  const hasChildren = row.children && row.children.length > 0
  const confirmMsg = hasChildren
    ? `确定要删除菜单 "${row.name}" 吗？同时会删除其所有子菜单。`
    : `确定要删除菜单 "${row.name}" 吗？`

  try {
    await ElMessageBox.confirm(confirmMsg, '删除菜单', { type: 'error' })
    const res = await deleteMenu({ id: row.id })
    if (res.data?.code === 0 || res.data?.code === 200) {
      ElMessage.success('删除成功')
      fetchMenuTree()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      // 错误已在响应拦截器中处理
      console.error('删除失败:', error)
    }
  }
}

// 判断是否可以添加子菜单
const canAddChild = (row: any): boolean => {
  // 目录和菜单可以添加子菜单，按钮不能
  // 如果已经有三层，则不能再添加
  if (row.type === 2) return false

  const getLevel = (menu: any, level = 1): number => {
    if (menu.children?.length) {
      return Math.max(...menu.children.map((c: any) => getLevel(c, level + 1)))
    }
    return level
  }

  const currentLevel = getLevel(row)
  return currentLevel < 3
}

// 获取菜单图标组件
const getMenuIcon = (row: any) => {
  const icons: Record<number, string> = {
    0: 'FolderOpened', // 目录
    1: 'Document',     // 菜单
    2: 'Operation'     // 按钮
  }
  return icons[row.type] || 'Document'
}

// 获取菜单类型名称
const getTypeName = (type: number): string => {
  const names: Record<number, string> = {
    0: '目录',
    1: '菜单',
    2: '按钮'
  }
  return names[type] || '未知'
}

// 获取菜单类型颜色
const getTypeColor = (type: number): string => {
  const colors: Record<number, string> = {
    0: '',
    1: 'primary',
    2: 'success'
  }
  return colors[type] || ''
}

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchMenuTree()
})
</script>

<style scoped>
.menu-management-bg {
  background: var(--page-bg);
}
</style>
