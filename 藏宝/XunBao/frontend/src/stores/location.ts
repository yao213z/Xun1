import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getCurrentPosition, getAddressFromLocation } from '@/utils/map'

export const useLocationStore = defineStore('location', () => {
  const longitude = ref<number>(116.397428)
  const latitude = ref<number>(39.90923)
  const address = ref<string>('')
  const accuracy = ref<number>(0)
  const loading = ref(false)
  const error = ref<string>('')

  const hasLocation = computed(() => longitude.value !== 0 && latitude.value !== 0)

  async function fetchCurrentLocation() {
    loading.value = true
    error.value = ''
    
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            longitude.value = position.coords.longitude
            latitude.value = position.coords.latitude
            accuracy.value = position.coords.accuracy
            
            try {
              address.value = await getAddressFromLocation(longitude.value, latitude.value)
            } catch (e) {
              console.error('获取地址失败:', e)
            }
            
            loading.value = false
          },
          (err) => {
            error.value = `定位失败: ${err.message}`
            loading.value = false
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          }
        )
      } else {
        error.value = '浏览器不支持定位功能'
        loading.value = false
      }
    } catch (e: any) {
      error.value = e.message || '定位失败'
      loading.value = false
    }
  }

  function setLocation(lng: number, lat: number, addr?: string) {
    longitude.value = lng
    latitude.value = lat
    if (addr) address.value = addr
  }

  return {
    longitude,
    latitude,
    address,
    accuracy,
    loading,
    error,
    hasLocation,
    fetchCurrentLocation,
    setLocation
  }
})
