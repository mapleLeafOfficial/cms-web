<template>
  <div id="basicLayout">
    <el-container style="min-height: 100vh">
      <el-header class="header">
        <GlobalHeader />
      </el-header>
      <el-main class="content">
        <router-view />
      </el-main>
      <el-footer class="footer">
        <a href="https://github.com" target="_blank">CMS 管理系统</a>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import GlobalHeader from '@/components/GlobalHeader.vue'
</script>

<style scoped>
#basicLayout {
  height: 100%;
}

.header {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
}

.content {
  background-color: #f5f5f5;
  min-height: calc(100vh - 120px);
}

.footer {
  background-color: #fff;
  text-align: center;
  border-top: 1px solid #e8e8e8;
}
</style>
