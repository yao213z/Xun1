<template>
  <div class="tabbar">
    <div
      class="tabbar-item"
      :class="{ active: currentPath === '/home' }"
      @click="$router.push('/home')"
    >
      <el-icon size="24">
        <component :is="currentPath === '/home' ? 'HomeFilled' : 'Home'" />
      </el-icon>
      <span class="tabbar-text">首页</span>
    </div>

    <div
      class="tabbar-item"
      :class="{ active: currentPath === '/map' }"
      @click="$router.push('/map')"
    >
      <el-icon size="24">
        <component :is="currentPath === '/map' ? 'LocationFilled' : 'Location'" />
      </el-icon>
      <span class="tabbar-text">地图</span>
    </div>

    <div
      class="tabbar-item publish-btn"
      @click="handlePublish"
    >
      <div class="publish-icon">
        <el-icon size="28"><Plus /></el-icon>
      </div>
    </div>

    <div
      class="tabbar-item"
      :class="{ active: currentPath === '/log' }"
      @click="$router.push('/log')"
    >
      <el-icon size="24">
        <component :is="currentPath === '/log' ? 'ChatDotSquare' : 'ChatDotRound'" />
      </el-icon>
      <span class="tabbar-text">社交</span>
    </div>

    <div
      class="tabbar-item"
      :class="{ active: currentPath.startsWith('/user') }"
      @click="$router.push('/user')"
    >
      <el-icon size="24">
        <component :is="currentPath.startsWith('/user') ? 'UserFilled' : 'User'" />
      </el-icon>
      <span class="tabbar-text">我的</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const currentPath = computed(() => route.path)

const handlePublish = () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  router.push('/treasure/create')
}
</script>

<style lang="scss" scoped>
.tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  padding-bottom: env(safe-area-inset-bottom);
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
  z-index: 1000;

  .tabbar-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s;
    height: 100%;

    .tabbar-text {
      font-size: 12px;
      color: #909399;
      margin-top: 2px;
      transition: color 0.3s;
    }

    .el-icon {
      color: #909399;
      transition: color 0.3s;
    }

    &.active {
      .tabbar-text,
      .el-icon {
        color: #409eff;
      }
    }
  }

  .publish-btn {
    position: relative;

    .publish-icon {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
      transform: translateY(-12px);
      cursor: pointer;
      transition: transform 0.2s;

      .el-icon {
        color: #fff;
      }

      &:hover {
        transform: translateY(-12px) scale(1.05);
      }

      &:active {
        transform: translateY(-12px) scale(0.95);
      }
    }
  }
}
</style>
