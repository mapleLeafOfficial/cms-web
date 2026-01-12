<template>
  <!-- 使用 Tailwind 设置背景色和内边距 -->
  <div class="p-5 min-h-screen bg-[#f0f2f5]">
    
    <!-- 头部 -->
    <div class="mb-6">
      <h2 class="m-0 text-xl font-medium text-[#1f1f1f]">主题设置</h2>
      <p class="mt-2 text-sm text-[#8c8c8c]">配置控制台的视觉外观和交互模式</p>
    </div>

    <el-row :gutter="20">
      <!-- 左侧列 -->
      <el-col :xs="24" :lg="12">
        <!-- 1. 导航模式 -->
        <el-card class="mb-5 config-card" shadow="hover">
          <template #header>
            <span class="font-medium">导航模式</span>
          </template>
          <div class="flex flex-wrap gap-6 py-2">
            <!-- 侧边菜单布局 -->
            <div 
              class="mode-item" 
              :class="{ active: navMode === 'side' }"
              @click="navMode = 'side'"
            >
              <div class="layout-preview side">
                <div class="s-sidebar"></div>
                <div class="s-header"></div>
                <div class="s-content"></div>
              </div>
              <span class="text-xs text-[#595959] mt-2 block">侧边菜单布局</span>
              <!-- 选中标记 -->
              <div class="active-badge" v-if="navMode === 'side'">
                <el-icon><Check /></el-icon>
              </div>
            </div>

            <!-- 顶部菜单布局 -->
            <div 
              class="mode-item" 
              :class="{ active: navMode === 'top' }"
              @click="navMode = 'top'"
            >
              <div class="layout-preview top">
                <div class="t-header"></div>
                <div class="t-content"></div>
              </div>
              <span class="text-xs text-[#595959] mt-2 block">顶部菜单布局</span>
              <div class="active-badge" v-if="navMode === 'top'">
                <el-icon><Check /></el-icon>
              </div>
            </div>

            <!-- 混合菜单布局 -->
            <div 
              class="mode-item" 
              :class="{ active: navMode === 'mix' }"
              @click="navMode = 'mix'"
            >
              <div class="layout-preview mix">
                <div class="m-header"></div>
                <div class="m-sidebar"></div>
                <div class="m-content"></div>
              </div>
              <span class="text-xs text-[#595959] mt-2 block">混合菜单布局</span>
              <div class="active-badge" v-if="navMode === 'mix'">
                <el-icon><Check /></el-icon>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 3. 界面显示 -->
        <el-card class="config-card" shadow="hover">
          <template #header>
            <span class="font-medium">界面显示</span>
          </template>
          
          <el-form label-position="left" label-width="150px">
            <el-form-item label="内容区域宽度">
              <el-select v-model="layoutMode" placeholder="请选择">
                <el-option label="流式 (Fluid)" value="fluid" />
                <el-option label="定宽 (Fixed)" value="fixed" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="固定顶栏">
              <el-switch v-model="headerVisible" active-text="开启" inactive-text="关闭" inline-prompt />
            </el-form-item>

            <el-form-item label="固定侧边栏">
               <el-switch v-model="localSidebarFixed" active-text="开启" inactive-text="关闭" inline-prompt />
            </el-form-item>

            <el-form-item label="色弱模式">
              <el-switch v-model="weakMode" @change="applyNow" />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 右侧列 -->
      <el-col :xs="24" :lg="12">
        <!-- 2. 色彩方案 -->
        <el-card class="mb-5 config-card" shadow="hover">
          <template #header>
            <span class="font-medium">色彩方案</span>
          </template>

          <div class="mb-4">
            <div class="mb-3 text-sm text-[#595959]">主颜色</div>
            <div class="flex flex-wrap gap-3">
              <div 
                v-for="color in themeColors" 
                :key="color.value"
                class="w-6 h-6 rounded cursor-pointer flex items-center justify-center text-white text-sm hover:opacity-90 transition-opacity"
                :style="{ backgroundColor: color.value }"
                @click="primaryColor = color.value"
              >
                <el-icon v-if="primaryColor === color.value" class="font-bold"><Check /></el-icon>
              </div>
              
              <!-- 自定义颜色选择器 -->
              <div class="flex flex-col items-center ml-2">
                <el-color-picker v-model="primaryColor" size="small" />
                <span class="text-[10px] text-[#999] mt-1">自定义</span>
              </div>
            </div>
          </div>

          <el-divider />

          <!-- 侧边栏主题 -->
          <div class="mb-2">
            <div class="mb-3 text-sm text-[#595959]">侧边栏主题</div>
            <div class="flex flex-wrap gap-3">
               <!-- 白色主题 -->
               <div 
                class="w-6 h-6 rounded cursor-pointer flex items-center justify-center border border-gray-300 bg-white" 
                @click="localSidebarTheme = 'light'"
              >
                 <el-icon v-if="localSidebarTheme === 'light'" class="text-black font-bold"><Check /></el-icon>
               </div>
               <!-- 深色主题 -->
               <div 
                class="w-6 h-6 rounded cursor-pointer flex items-center justify-center bg-[#001529] text-white" 
                @click="localSidebarTheme = 'dark'"
              >
                 <el-icon v-if="localSidebarTheme === 'dark'" class="font-bold"><Check /></el-icon>
               </div>
            </div>
          </div>
        </el-card>

        <!-- 4. 其他设置 -->
        <el-card class="config-card" shadow="hover">
          <template #header>
            <span class="font-medium">其他设置</span>
          </template>
          
          <div class="flex justify-between items-center mb-4">
            <div>
              <div class="text-sm text-[#1f1f1f]">灰色模式</div>
              <div class="text-xs text-[#8c8c8c] mt-1">无障碍灰度模式 (哀悼日使用)</div>
            </div>
            <el-switch v-model="grayMode" @change="applyNow" />
          </div>

          <el-divider />

          <div class="flex justify-end gap-3 mt-5">
            <el-button @click="resetConfig">恢复默认</el-button>
            <el-button type="primary" :loading="saving" @click="handleSave">保存配置</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { Check } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
// 注意：请确保此路径与你的实际文件结构一致
import { useSystemConfigStore } from '../../stores/useSystemConfigStore' 

// Store
const store = useSystemConfigStore()
const { 
  primaryColor, 
  navMode, 
  layoutMode, 
  headerVisible, 
  weakMode, 
  grayMode 
} = storeToRefs(store)

// 本地状态 (Store 中暂时没有的字段)
const saving = ref(false)
const localSidebarFixed = ref(true) 
const localSidebarTheme = ref('dark')

// 预定义颜色列表
const themeColors = [
  { name: '拂晓蓝', value: '#1890FF' },
  { name: '薄暮红', value: '#F5222D' },
  { name: '火山橙', value: '#FA541C' },
  { name: '日暮黄', value: '#FAAD14' },
  { name: '明青', value: '#13C2C2' },
  { name: '极光绿', value: '#52C41A' },
  { name: '吉客蓝', value: '#2F54EB' },
  { name: '酱紫', value: '#722ED1' },
]

// 初始化
onMounted(() => {
  store.fetchConfigs()
})

// 方法
const applyNow = () => {
  store.applyConfigs()
}

const resetConfig = () => {
  primaryColor.value = '#1890FF'
  navMode.value = 'mix'
  layoutMode.value = 'fluid'
  weakMode.value = false
  grayMode.value = false
  store.applyConfigs()
  ElMessage.info('已恢复默认设置，请点击保存以持久化')
}

const handleSave = async () => {
  saving.value = true
  try {
    const results = await Promise.all([
      store.saveConfig('sys.theme.primaryColor', primaryColor.value),
      store.saveConfig('sys.layout.navMode', navMode.value),
      store.saveConfig('sys.layout.mode', layoutMode.value),
      store.saveConfig('sys.layout.headerVisible', String(headerVisible.value)),
      store.saveConfig('sys.display.weakMode', String(weakMode.value)),
      store.saveConfig('sys.display.grayMode', String(grayMode.value)),
    ])

    if (!results.includes(false)) {
      ElMessage.success('配置保存成功')
    } else {
      ElMessage.warning('部分配置保存失败')
    }
  } catch (error) {
    ElMessage.error('保存出错')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
/* 
  由于 Layout Preview (布局缩略图) 的 CSS 绘制比较具体，
  使用 Tailwind 类名会使 HTML 非常杂乱，
  因此这里使用标准 CSS 编写。
*/

.mode-item {
  position: relative;
  cursor: pointer;
  text-align: center;
}

.layout-preview {
  width: 60px;
  height: 48px;
  background: #f0f2f5;
  border-radius: 4px;
  box-shadow: 0 1px 2.5px 0 rgba(0, 0, 0, 0.18);
  overflow: hidden;
  transition: all 0.3s;
  position: relative;
  border: 2px solid transparent;
}

/* 选中状态 */
.mode-item.active .layout-preview {
  border-color: var(--el-color-primary);
}
.mode-item.active .mode-name {
  color: var(--el-color-primary);
}

/* 选中时的对勾圆标 */
.active-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 16px;
  height: 16px;
  background-color: var(--el-color-primary);
  border-radius: 50%;
  color: #fff;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* CSS 绘制 - 侧边菜单布局 */
.layout-preview.side .s-sidebar { width: 30%; height: 100%; background: #001529; float: left; }
.layout-preview.side .s-header { width: 70%; height: 25%; background: #fff; float: right; }
.layout-preview.side .s-content { width: 70%; height: 75%; background: #f0f2f5; float: right; }

/* CSS 绘制 - 顶部菜单布局 */
.layout-preview.top .t-header { width: 100%; height: 25%; background: #001529; }
.layout-preview.top .t-content { width: 100%; height: 75%; background: #f0f2f5; }

/* CSS 绘制 - 混合菜单布局 */
.layout-preview.mix .m-header { width: 100%; height: 25%; background: #001529; }
.layout-preview.mix .m-sidebar { width: 30%; height: 75%; background: #fff; float: left; border-right: 1px solid #ddd;}
.layout-preview.mix .m-content { width: 70%; height: 75%; background: #f0f2f5; float: left; }

/* 覆盖 Element Card Header 的内边距，使其更紧凑一点 */
:deep(.el-card__header) {
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
}
</style>