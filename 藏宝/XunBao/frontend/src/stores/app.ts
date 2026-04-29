import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarVisible = ref(false)
  const loading = ref(false)
  const title = ref('藏宝寻宝')

  const isSidebarVisible = computed(() => sidebarVisible.value)
  const isLoading = computed(() => loading.value)

  const toggleSidebar = () => {
    sidebarVisible.value = !sidebarVisible.value
  }

  const showSidebar = () => {
    sidebarVisible.value = true
  }

  const hideSidebar = () => {
    sidebarVisible.value = false
  }

  const showLoading = () => {
    loading.value = true
  }

  const hideLoading = () => {
    loading.value = false
  }

  const setTitle = (newTitle: string) => {
    title.value = newTitle
    document.title = `${newTitle} - 藏宝寻宝`
  }

  const getDistanceColor = (distance: number): string => {
    if (distance < 100) return '#67c23a'
    if (distance < 500) return '#e6a23c'
    if (distance < 1000) return '#f56c6c'
    return '#909399'
  }

  const getDifficultyColor = (difficulty: number): string => {
    const colors: Record<number, string> = {
      1: '#67c23a',
      2: '#909399',
      3: '#e6a23c',
      4: '#f56c6c',
      5: '#c23531'
    }
    return colors[difficulty] || '#909399'
  }

  return {
    sidebarVisible,
    loading,
    title,
    isSidebarVisible,
    isLoading,
    toggleSidebar,
    showSidebar,
    hideSidebar,
    showLoading,
    hideLoading,
    setTitle,
    getDistanceColor,
    getDifficultyColor
  }
})
