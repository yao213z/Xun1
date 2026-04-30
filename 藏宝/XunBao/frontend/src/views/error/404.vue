<template>
  <div class="error-page-container">
    <div class="error-content">
      <div class="error-code">404</div>
      <div class="error-message">
        <h2>页面不存在</h2>
        <p>抱歉，您访问的页面不存在或已被移除</p>
      </div>
      <div class="error-actions">
        <el-button type="primary" @click="goHome">
          <el-icon><House /></el-icon>
          返回首页
        </el-button>
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
          返回上一页
        </el-button>
      </div>
      <div class="error-links">
        <p>或者尝试以下链接：</p>
        <div class="links-list">
          <el-link type="primary" @click="goTo('/map')">探索地图</el-link>
          <el-link type="primary" @click="goTo('/log')">社交广场</el-link>
          <el-link type="primary" @click="goTo('/user')">个人中心</el-link>
        </div>
      </div>
    </div>

    <div class="error-illustration">
      <div class="treasure-box">
        <el-icon size="120"><Box /></el-icon>
        <div class="question-mark">?</div>
      </div>
    </div>

    <Tabbar />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import Tabbar from '@/components/Tabbar.vue'

const router = useRouter()

const goHome = () => {
  router.push('/home')
}

const goBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/home')
  }
}

const goTo = (path: string) => {
  router.push(path)
}
</script>

<style lang="scss" scoped>
.error-page-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px 80px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
}

.error-content {
  text-align: center;
  max-width: 400px;
  z-index: 10;
}

.error-code {
  font-size: 120px;
  font-weight: bold;
  color: #409eff;
  line-height: 1;
  text-shadow: 4px 4px 0 rgba(64, 158, 255, 0.1);
  margin-bottom: 20px;
}

.error-message {
  margin-bottom: 30px;

  h2 {
    font-size: 24px;
    color: #303133;
    margin: 0 0 12px 0;
  }

  p {
    font-size: 14px;
    color: #909399;
    margin: 0;
  }
}

.error-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 40px;
}

.error-links {
  background: rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  padding: 20px;

  p {
    font-size: 14px;
    color: #606266;
    margin: 0 0 16px 0;
  }

  .links-list {
    display: flex;
    gap: 20px;
    justify-content: center;
    flex-wrap: wrap;
  }
}

.error-illustration {
  position: absolute;
  bottom: 100px;
  opacity: 0.3;
  pointer-events: none;

  .treasure-box {
    position: relative;
    color: #c0c4cc;

    .question-mark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 60px;
      font-weight: bold;
      color: #909399;
    }
  }
}
</style>
