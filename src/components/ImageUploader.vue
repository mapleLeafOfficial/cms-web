<template>
  <div class="image-uploader">
    <el-upload
      class="uploader"
      :action="uploadUrl"
      :show-file-list="false"
      :on-success="handleSuccess"
      :before-upload="beforeUpload"
      :headers="headers"
      name="file"
    >
      <div v-if="modelValue" class="preview-container">
        <el-image :src="imageUrl" fit="cover" class="preview-image" />
        <div class="preview-overlay">
           <el-icon class="icon-edit"><Edit /></el-icon>
        </div>
      </div>
      <el-icon v-else class="uploader-icon"><Plus /></el-icon>
    </el-upload>
    <div v-if="modelValue" class="actions">
        <el-button link type="danger" size="small" @click.stop="handleRemove">清除</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { Plus, Edit } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { UploadProps } from 'element-plus'
import { getResourceUrl } from '@/constants'

const props = defineProps<{
  modelValue: string
  action?: string
}>()

// 打印 modelValue 的值
watch(() => props.modelValue, (val) => {
  console.log('ImageUploader modelValue:', val)
}, { immediate: true })

const emit = defineEmits(['update:modelValue'])

// 计算图片显示URL
const imageUrl = computed(() => getResourceUrl(props.modelValue))

// Use provided action or default to a common standard, 
// though we usually expect the parent to provide the specific upload URL if needed.
// For now, assuming /api/file/upload based on common patterns or the user request context.
const uploadUrl = computed(() => props.action || '/api/file/upload')

// Headers - add authorization if needed
const headers = computed(() => {
    const token = localStorage.getItem('token')
    return token ? { Authorization: token } : {}
})

const handleSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  if (response.code === 200 || response.code === 0) {
      // Adjust based on actual API response structure. 
      // User said: logo and wallpaper can upload.
      // Assuming response structure { code: 200, data: "url" } or { code: 200, data: { url: "..." } }
      // We'll try to guess robustly or update after testing.
      const url = response.data?.url || response.data || response.url
      if (url) {
          emit('update:modelValue', url)
          ElMessage.success('上传成功')
      } else {
          ElMessage.warning('上传成功但无法解析URL')
      }
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

const beforeUpload: UploadProps['beforeUpload'] = (rawFile) => {
  if (rawFile.type !== 'image/jpeg' && rawFile.type !== 'image/png' && rawFile.type !== 'image/gif') {
    ElMessage.error('Avatar picture must be JPG/PNG/GIF format!')
    return false
  } else if (rawFile.size / 1024 / 1024 > 2) {
    ElMessage.error('Avatar picture size can not exceed 2MB!')
    return false
  }
  return true
}

const handleRemove = () => {
    emit('update:modelValue', '')
}
</script>

<style scoped>
.image-uploader {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}

.uploader {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 120px;
  height: 120px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.uploader:hover {
  border-color: var(--el-color-primary);
}

.uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 120px;
  text-align: center;
  line-height: 120px; /* Vertically center icon */
}

.preview-container {
    width: 100%;
    height: 100%;
    position: relative;
}

.preview-image {
  width: 120px;
  height: 120px;
  display: block;
}

.preview-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0;
    transition: opacity 0.3s;
}

.preview-container:hover .preview-overlay {
    opacity: 1;
}

.icon-edit {
    color: #fff;
    font-size: 20px;
}

.actions {
    margin-top: 8px;
}
</style>
