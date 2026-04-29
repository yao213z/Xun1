import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMapStore = defineStore('map', () => {
  const currentLocation = ref<{
    longitude: number
    latitude: number
    address?: string
    province?: string
    city?: string
    district?: string
  } | null>(null)

  const selectedLocation = ref<{
    longitude: number
    latitude: number
    address?: string
    province?: string
    city?: string
    district?: string
  } | null>(null)

  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const setCurrentLocation = (location: {
    longitude: number
    latitude: number
    address?: string
    province?: string
    city?: string
    district?: string
  }) => {
    currentLocation.value = location
  }

  const setSelectedLocation = (location: {
    longitude: number
    latitude: number
    address?: string
    province?: string
    city?: string
    district?: string
  } | null) => {
    selectedLocation.value = location
  }

  const clearSelectedLocation = () => {
    selectedLocation.value = null
  }

  return {
    currentLocation,
    selectedLocation,
    isLoading,
    error,
    setCurrentLocation,
    setSelectedLocation,
    clearSelectedLocation
  }
})
