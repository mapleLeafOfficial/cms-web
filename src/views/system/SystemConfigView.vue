<template>
  <!-- Use Tailwind for background and padding -->
  <div class="p-5 min-h-screen bg-[#f0f2f5]">
    
    <!-- Header -->
    <div class="mb-6">
      <h2 class="m-0 text-xl font-medium text-[#1f1f1f]">系统配置</h2>
      <p class="mt-2 text-sm text-[#8c8c8c]">配置系统外观、布局与核心参数</p>
    </div>

    <el-row :gutter="20">
      <!-- Left Column -->
      <el-col :xs="24" :lg="12">
        <!-- 1. Basic Settings (New) -->
        <el-card class="mb-5 config-card" shadow="hover">
          <template #header>
            <span class="font-medium">基础设置</span>
          </template>
          <el-form label-position="top">
            <el-form-item label="系统名称 (sys.app.name)">
              <el-input v-model="siteName" placeholder="请输入系统名称" />
            </el-form-item>
            <el-form-item label="Logo 图标 (sys.app.logo)">
              <ImageUploader v-model="logo" action="/api/config/upload/image" />
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 2. Navigation Mode -->
        <el-card class="mb-5 config-card" shadow="hover">
          <template #header>
            <span class="font-medium">导航模式 (sys.layout.navMode)</span>
          </template>
          <div class="flex flex-wrap gap-6 py-2">
            <!-- Side Menu Layout -->
            <div 
              class="mode-item" 
              :class="{ active: navMode === 'vertical' }"
              @click="changeNavMode('vertical')"
            >
              <div class="layout-preview side">
                <div class="s-sidebar"></div>
                <div class="s-header"></div>
                <div class="s-content"></div>
              </div>
              <span class="text-xs text-[#595959] mt-2 block">经典侧边栏</span>
              <div class="active-badge" v-if="navMode === 'vertical'">
                <el-icon><Check /></el-icon>
              </div>
            </div>

            <!-- Top Menu Layout -->
            <div 
              class="mode-item" 
              :class="{ active: navMode === 'horizontal' }"
              @click="changeNavMode('horizontal')"
            >
              <div class="layout-preview top">
                <div class="t-header"></div>
                <div class="t-content"></div>
              </div>
              <span class="text-xs text-[#595959] mt-2 block">顶部导航</span>
              <div class="active-badge" v-if="navMode === 'horizontal'">
                <el-icon><Check /></el-icon>
              </div>
            </div>

            <!-- Mix Menu Layout -->
            <div 
              class="mode-item" 
              :class="{ active: navMode === 'mix' }"
              @click="changeNavMode('mix')"
            >
              <div class="layout-preview mix">
                <div class="m-header"></div>
                <div class="m-sidebar"></div>
                <div class="m-content"></div>
              </div>
              <span class="text-xs text-[#595959] mt-2 block">混合模式</span>
              <div class="active-badge" v-if="navMode === 'mix'">
                <el-icon><Check /></el-icon>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 3. Display Mode -->
        <el-card class="config-card" shadow="hover">
          <template #header>
            <span class="font-medium">显示设置</span>
          </template>
          
          <el-form label-position="left" label-width="150px">
            <el-form-item label="色弱模式 (sys.display.weakMode)">
              <el-switch v-model="weakMode" @change="applyNow" />
            </el-form-item>
            <el-form-item label="灰色模式 (sys.display.grayMode)">
              <el-switch v-model="grayMode" @change="applyNow" />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- Right Column -->
      <el-col :xs="24" :lg="12">
        <!-- 4. Color Scheme -->
        <el-card class="mb-5 config-card" shadow="hover">
          <template #header>
            <span class="font-medium">色彩方案</span>
          </template>

          <div class="mb-4">
            <div class="mb-3 text-sm text-[#595959]">主系统色 (sys.theme.primaryColor)</div>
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
              
              <!-- Custom Color Picker -->
              <div class="flex flex-col items-center ml-2">
                <el-color-picker v-model="primaryColor" size="small" />
              </div>
            </div>
          </div>

          <el-divider />

          <!-- Sidebar Color -->
          <div class="mb-2">
            <div class="mb-3 text-sm text-[#595959]">侧边栏颜色 (sys.theme.sidebarColor)</div>
            <div class="flex items-center gap-4">
                 <el-color-picker v-model="sidebarColor" />
                 <span class="text-xs text-gray-500">{{ sidebarColor }}</span>
            </div>
          </div>
        </el-card>

        <!-- 5. Login Configuration (New) -->
        <el-card class="mb-5 config-card" shadow="hover">
            <template #header>
                <span class="font-medium">登录页配置 (sys.login.*)</span>
            </template>
            <el-form label-position="top">
                <el-form-item label="布局模式 (layout)">
                    <el-radio-group v-model="loginLayout">
                        <el-radio value="center">居中 (Center)</el-radio>
                        <el-radio value="left">左侧 (Left)</el-radio>
                        <el-radio value="right">右侧 (Right)</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item label="背景图 (wallpaper)">
                    <ImageUploader v-model="loginWallpaper" action="/api/config/upload/image" />
                </el-form-item>
            </el-form>
        </el-card>

        <!-- Action Buttons -->
        <el-card class="config-card" shadow="hover">
          <div class="flex justify-end gap-3">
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
import { useSystemConfigStore } from '../../stores/useSystemConfigStore'
import ImageUploader from '../../components/ImageUploader.vue' 

// Store
const store = useSystemConfigStore()
const { 
  primaryColor, 
  sidebarColor,
  siteName,
  logo,
  navMode, 
  weakMode, 
  grayMode,
  loginLayout,
  loginWallpaper
} = storeToRefs(store)

// Local State
const saving = ref(false)

// Predefined Colors
const themeColors = [
  { name: '拂晓蓝', value: '#409EFF' }, // Changed to Element Plus default blue
  { name: '薄暮红', value: '#F5222D' },
  { name: '火山橙', value: '#FA541C' },
  { name: '日暮黄', value: '#FAAD14' },
  { name: '明青', value: '#13C2C2' },
  { name: '极光绿', value: '#52C41A' },
  { name: '吉客蓝', value: '#2F54EB' },
  { name: '酱紫', value: '#722ED1' },
]

// Initialization
onMounted(() => {
  store.fetchConfigs()
  
})

// Methods
const applyNow = () => {
  store.applyConfigs()
}

const changeNavMode = async (mode: string) => {
  navMode.value = mode
  // 立即保存到后端，避免被 fetchConfigs 覆盖
  await store.saveConfig('sys.layout.navMode', mode)
}

const resetConfig = () => {
    // Reset to defaults per the API dictionary
    primaryColor.value = '#409EFF'
    sidebarColor.value = '#3C4D5B'
    siteName.value = 'My Admin'
    logo.value = '/logo.png'
    navMode.value = 'vertical'
    loginLayout.value = 'center'
    loginWallpaper.value = ''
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
      store.saveConfig('sys.theme.sidebarColor', sidebarColor.value),
      
      store.saveConfig('sys.app.name', siteName.value),
      store.saveConfig('sys.app.logo', logo.value),
      
      store.saveConfig('sys.layout.navMode', navMode.value),
      
      store.saveConfig('sys.login.layout', loginLayout.value),
      store.saveConfig('sys.login.wallpaper', loginWallpaper.value),
      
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
  Layout Preview Styles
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

/* Selected State */
.mode-item.active .layout-preview {
  border-color: var(--el-color-primary);
}

/* Badge */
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

/* CSS Draw - Side (Vertical) */
.layout-preview.side .s-sidebar { width: 30%; height: 100%; background: #001529; float: left; }
.layout-preview.side .s-header { width: 70%; height: 25%; background: #fff; float: right; }
.layout-preview.side .s-content { width: 70%; height: 75%; background: #f0f2f5; float: right; }

/* CSS Draw - Top (Horizontal) */
.layout-preview.top .t-header { width: 100%; height: 25%; background: #001529; }
.layout-preview.top .t-content { width: 100%; height: 75%; background: #f0f2f5; }

/* CSS Draw - Mix */
.layout-preview.mix .m-header { width: 100%; height: 25%; background: #001529; }
.layout-preview.mix .m-sidebar { width: 30%; height: 75%; background: #fff; float: left; border-right: 1px solid #ddd;}
.layout-preview.mix .m-content { width: 70%; height: 75%; background: #f0f2f5; float: left; }

:deep(.el-card__header) {
  padding: 16px 24px 16px 24px !important;
  border-radius: 4px !important;
  border-bottom: 1px solid #f0f0f0;
}

/* Element 1: Basic Settings card margin, border-radius and padding */
:deep(.config-card:nth-of-type(1)) {
  margin: 20px 2px 20px 2px !important;
  border-radius: 10px !important;
  padding: 0px 0px 0px 0px !important;
}

/* Element 1: Navigation Mode card - border-radius 10px, increase gap */
:deep(.el-col:first-child .config-card:nth-of-type(2)) {
  border-radius: 10px !important;
}

:deep(.el-col:first-child .config-card:nth-of-type(2) .flex) {
  gap: 40px !important;
}

/* Element 2: Login Configuration card - border-radius, opacity, padding */
:deep(.el-col:last-child .config-card:nth-of-type(2)) {
  border-radius: 10px !important;
  opacity: 100% !important;
  padding: 0px 0px 0px 0px !important;
}

/* Element 1: Display Mode card - border-radius, margin, padding */
:deep(.el-col:first-child .config-card:last-child) {
  border-radius: 10px !important;
  margin: 16px 0px 16px 0px !important;
  padding: 0px 0px 0px 0px !important;
}

/* Element 1: Action buttons card - border-radius, margin, padding */
:deep(.el-col:last-child .config-card:last-child) {
  border-radius: 10px !important;
  margin: 25px 0px 25px 0px !important;
  padding: 0px 0px 0px 0px !important;
}

/* Action buttons card body - padding */
:deep(.el-col:last-child .config-card:last-child .el-card__body) {
  padding: 20px 20px 20px 20px !important;
}

/* Right column margin and padding override */
:deep(.el-col:nth-child(2)) {
  margin: 20px 0px 20px 0px !important;
  padding: 0px 10px 0px 10px !important;
}
</style>