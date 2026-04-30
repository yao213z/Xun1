import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarVisible = ref(true)
  const currentRoute = ref('/home')
  const theme = ref<'light' | 'dark'>('light')
  const loading = ref(false)
  const loadingText = ref('加载中...')

  const isDark = computed(() => theme.value === 'dark')

  function toggleSidebar() {
    sidebarVisible.value = !sidebarVisible.value
  }

  function setSidebar(visible: boolean) {
    sidebarVisible.value = visible
  }

  function setRoute(route: string) {
    currentRoute.value = route
  }

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  function setTheme(newTheme: 'light' | 'dark') {
    theme.value = newTheme
  }

  function showLoading(text = '加载中...') {
    loading.value = true
    loadingText.value = text
  }

  function hideLoading() {
    loading.value = false
  }

  return {
    sidebarVisible,
    currentRoute,
    theme,
    loading,
    loadingText,
    isDark,
    toggleSidebar,
    setSidebar,
    setRoute,
    toggleTheme,
    setTheme,
    showLoading,
    hideLoading
  }
})
