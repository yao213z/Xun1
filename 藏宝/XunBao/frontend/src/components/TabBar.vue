<template>
  <div class="tab-bar">
    <div
      class="tab-bar__item"
      v-for="item in tabs"
      :key="item.path"
      :class="{ active: isActive(item.path) }"
      @click="handleClick(item.path)"
    >
      <span class="tab-bar__icon">{{ item.icon }}</span>
      <span class="tab-bar__label">{{ item.label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

interface TabItem {
  path: string
  label: string
  icon: string
}

const tabs: TabItem[] = [
  { path: '/home', label: '首页', icon: '🏠' },
  { path: '/map', label: '地图', icon: '🗺️' },
  { path: '/treasure/create', label: '发布', icon: '➕' },
  { path: '/log', label: '发现', icon: '📝' },
  { path: '/user', label: '我的', icon: '👤' }
]

const route = useRoute()
const router = useRouter()

const isActive = (path: string) => {
  const currentPath = route.path
  if (path === '/user') {
    return currentPath.startsWith('/user')
  }
  return currentPath === path || currentPath.startsWith(path + '/')
}

const handleClick = (path: string) => {
  if (!isActive(path)) {
    router.push(path)
  }
}
</script>

<style scoped lang="scss">
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 55px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);

  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex: 1;
    height: 100%;
    cursor: pointer;
    transition: transform 0.2s;

    &:active {
      transform: scale(0.95);
    }

    &.active {
      .tab-bar__icon {
        transform: scale(1.1);
      }

      .tab-bar__label {
        color: #409eff;
        font-weight: 500;
      }
    }
  }

  &__icon {
    font-size: 22px;
    margin-bottom: 2px;
    transition: transform 0.2s;
  }

  &__label {
    font-size: 11px;
    color: #999;
    transition: color 0.2s;
  }
}
</style>
