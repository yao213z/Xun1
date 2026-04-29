<template>
  <div class="nav-bar">
    <div class="nav-bar__left" @click="handleBack" v-if="showBack">
      <span class="nav-bar__back-icon">←</span>
    </div>
    <div class="nav-bar__left" v-else>
      <slot name="left"></slot>
    </div>
    <div class="nav-bar__center">
      <span class="nav-bar__title" v-if="title">{{ title }}</span>
      <slot name="center"></slot>
    </div>
    <div class="nav-bar__right">
      <slot name="right"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

interface Props {
  title?: string
  showBack?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showBack: false
})

const router = useRouter()

const handleBack = () => {
  router.back()
}
</script>

<style scoped lang="scss">
.nav-bar {
  position: sticky;
  top: 0;
  height: 46px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  z-index: 99;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);

  &__left,
  &__right {
    width: 60px;
    display: flex;
    align-items: center;
  }

  &__left {
    justify-content: flex-start;
  }

  &__right {
    justify-content: flex-end;
  }

  &__center {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__back-icon {
    font-size: 20px;
    color: #333;
    cursor: pointer;
    padding: 8px 8px 8px 0;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }
}
</style>
