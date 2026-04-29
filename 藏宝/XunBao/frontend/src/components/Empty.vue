<template>
  <div class="empty">
    <div class="empty__icon">
      <span>{{ icon }}</span>
    </div>
    <p class="empty__text">{{ text }}</p>
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
interface Props {
  icon?: string
  text?: string
}

withDefaults(defineProps<Props>(), {
  icon: '📭',
  text: '暂无数据'
})
</script>

<style scoped lang="scss">
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;

  &__icon {
    font-size: 64px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  &__text {
    font-size: 14px;
    color: #999;
    margin: 0;
  }
}
</style>
