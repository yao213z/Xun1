<template>
  <div class="audit-container">
    <div class="page-header">
      <h2>日志审核</h2>
      <div class="header-actions">
        <el-button type="primary" @click="refreshList">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-empty description="日志审核功能开发中" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)

const refreshList = () => {
  ElMessage.info('功能开发中')
}

onMounted(() => {})
</script>

<style lang="scss" scoped>
.audit-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  h2 {
    margin: 0;
    font-size: 20px;
    color: #303133;
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }
}

.content-wrapper {
  background: #fff;
  padding: 40px 20px;
  border-radius: 8px;
  text-align: center;
}
</style>
