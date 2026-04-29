<template>
  <div class="map-page">
    <div class="map-page__header">
      <div class="map-page__search" @click="showSearch = true">
        <span class="map-page__search-icon">🔍</span>
        <span class="map-page__search-text">搜索藏宝或地点</span>
      </div>
      <div class="map-page__location-btn" @click="locateToCurrent">
        <span class="map-page__icon">📍</span>
      </div>
    </div>

    <div class="map-page__container" ref="mapContainerRef">
      <div id="amap-container" class="map-page__map"></div>
    </div>

    <div class="map-page__controls">
      <div class="map-page__control" @click="zoomIn">
        <span class="map-page__control-icon">➕</span>
      </div>
      <div class="map-page__control" @click="zoomOut">
        <span class="map-page__control-icon">➖</span>
      </div>
    </div>

    <div v-if="selectedTreasure" class="map-page__card">
      <div class="map-page__card-header">
        <img
          v-if="selectedTreasureCover"
          :src="selectedTreasureCover"
          class="map-page__card-image"
        />
        <div v-else class="map-page__card-image map-page__card-image--placeholder">
          <span>📍</span>
        </div>
        <div class="map-page__card-info">
          <h3 class="map-page__card-title">{{ selectedTreasure.title }}</h3>
          <p class="map-page__card-desc">
            {{ selectedTreasure.description | truncate(50) }}
          </p>
          <div class="map-page__card-stats">
            <span class="map-page__card-stat" :style="{ color: distanceColor }">
              📍 {{ formatDistance(selectedTreasure.distance || 0) }}
            </span>
            <span class="map-page__card-stat">
              👁 {{ formatCount(selectedTreasure.viewCount) }}
            </span>
            <span class="map-page__card-stat">
              🏆 {{ formatCount(selectedTreasure.foundCount) }}
            </span>
          </div>
        </div>
      </div>
      <div class="map-page__card-actions">
        <button class="map-page__card-btn map-page__card-btn--secondary" @click="startHunt">
          开始追踪
        </button>
        <button class="map-page__card-btn map-page__card-btn--primary" @click="goToDetail">
          查看详情
        </button>
      </div>
    </div>

    <van-popup v-model:show="showSearch" position="bottom" round :style="{ height: '80%' }">
      <div class="search-popup">
        <div class="search-popup__header">
          <div class="search-popup__search-bar">
            <span class="search-popup__icon">🔍</span>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="搜索藏宝、地点名称"
              class="search-popup__input"
              @keyup.enter="handleSearch"
            />
            <span v-if="searchKeyword" class="search-popup__clear" @click="searchKeyword = ''">✕</span>
          </div>
          <span class="search-popup__cancel" @click="showSearch = false">取消</span>
        </div>

        <div class="search-popup__content">
          <div v-if="searching" class="search-popup__loading">
            <Loading />
          </div>

          <div v-else-if="searchKeyword && searchResults.length > 0" class="search-popup__results">
            <div
              v-for="treasure in searchResults"
              :key="treasure.id"
              class="search-popup__result"
              @click="selectTreasure(treasure)"
            >
              <div class="search-popup__result-icon">📍</div>
              <div class="search-popup__result-info">
                <h4 class="search-popup__result-title">{{ treasure.title }}</h4>
                <p class="search-popup__result-address">{{ treasure.address }}</p>
                <div class="search-popup__result-stats">
                  <span>{{ formatDifficultyText(treasure.difficulty) }}</span>
                  <span>距离: {{ formatDistance(treasure.distance || 0) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="searchKeyword" class="search-popup__empty">
            <Empty icon="🔍" text="未找到相关藏宝" />
          </div>

          <div v-else class="search-popup__history">
            <div v-if="searchHistory.length > 0" class="search-popup__history-section">
              <div class="search-popup__history-header">
                <span class="search-popup__history-title">搜索历史</span>
                <span class="search-popup__history-clear" @click="clearSearchHistory">清空</span>
              </div>
              <div class="search-popup__history-tags">
                <span
                  v-for="keyword in searchHistory"
                  :key="keyword"
                  class="search-popup__history-tag"
                  @click="searchKeyword = keyword; handleSearch()"
                >
                  {{ keyword }}
                </span>
              </div>
            </div>

            <div class="search-popup__history-section">
              <span class="search-popup__history-title">附近热门</span>
              <div class="search-popup__hot-tags">
                <span
                  v-for="tag in hotTags"
                  :key="tag"
                  class="search-popup__hot-tag"
                  @click="searchKeyword = tag; handleSearch()"
                >
                  🔥 {{ tag }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </van-popup>

    <TabBar />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getTreasureList, getNearbyTreasures, TreasureVO, startHunt } from '@/api/hunt'
import { formatDistance, formatCount, getDifficultyText } from '@/utils/format'
import { loadMap, createMap, getMapInstance, getCurrentLocation, createMarker, createCircle } from '@/utils/map'
import { storage } from '@/utils/storage'
import { useMapStore } from '@/stores/map'
import { useUserStore } from '@/stores/user'
import TabBar from '@/components/TabBar.vue'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'

const router = useRouter()
const mapStore = useMapStore()
const userStore = useUserStore()

const mapContainerRef = ref<HTMLElement | null>(null)
let mapInstance: any = null
let markers: any[] = []
let currentLocationMarker: any = null
let selectedMarker: any = null

const showSearch = ref(false)
const searchKeyword = ref('')
const searching = ref(false)
const searchResults = ref<TreasureVO[]>([])
const searchHistory = ref<string[]>([])
const hotTags = ref(['公园', '商场', '校园', '景区', '地铁站', '图书馆'])

const treasures = ref<TreasureVO[]>([])
const selectedTreasure = ref<TreasureVO | null>(null)
const mapLoaded = ref(false)

const selectedTreasureCover = computed(() => {
  if (!selectedTreasure.value?.images?.length) return null
  const cover = selectedTreasure.value.images.find((img: any) => img.imageType === 1)
  if (cover) return cover.imageUrl
  return selectedTreasure.value.images[0].imageUrl
})

const distanceColor = computed(() => {
  if (!selectedTreasure.value?.distance) return '#999'
  const dist = selectedTreasure.value.distance
  if (dist < 100) return '#67c23a'
  if (dist < 500) return '#e6a23c'
  if (dist < 1000) return '#f56c6c'
  return '#909399'
})

const initMap = async () => {
  try {
    await loadMap()
    mapInstance = await createMap('amap-container', {
      zoom: 14,
      center: [116.397428, 39.90923]
    })
    mapLoaded.value = true

    mapInstance.on('complete', () => {
      locateToCurrent()
    })
  } catch (error) {
    console.error('地图初始化失败:', error)
    ElMessage.error('地图加载失败，请检查配置')
  }
}

const locateToCurrent = async () => {
  try {
    const location = await getCurrentLocation()
    mapStore.setCurrentLocation(location)

    if (mapInstance) {
      mapInstance.setCenter([location.longitude, location.latitude])
      mapInstance.setZoom(15)

      if (currentLocationMarker) {
        currentLocationMarker.setMap(null)
      }

      currentLocationMarker = createMarker(mapInstance, [location.longitude, location.latitude], {
        icon: new (window as any).AMap.Icon({
          image: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDQwIDQwIj4KICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxOCIgZmlsbD0iIzQwOWVmZiIgb3BhY2l0eT0iMC4zIi8+CiAgPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iOCIgZmlsbD0iIzQwOWVmZiIvPgo8L3N2Zz4=',
          imageSize: new (window as any).AMap.Size(40, 40),
          imageOffset: new (window as any).AMap.Pixel(-20, -20)
        })
      })
    }

    loadNearbyTreasures(location.longitude, location.latitude)
  } catch (error) {
    console.error('定位失败:', error)
    loadNearbyTreasures(116.397428, 39.90923)
  }
}

const loadNearbyTreasures = async (longitude: number, latitude: number) => {
  try {
    const res = await getNearbyTreasures({
      latitude: latitude,
      longitude: longitude,
      radius: 5000,
      pageSize: 50
    })
    treasures.value = res.data
    renderMarkers()
  } catch (error) {
    console.error('加载附近藏宝失败:', error)
  }
}

const renderMarkers = () => {
  if (!mapInstance) return

  markers.forEach((marker) => marker.setMap(null))
  markers = []

  treasures.value.forEach((treasure) => {
    const marker = createMarker(mapInstance, [treasure.longitude, treasure.latitude], {
      content: `
        <div style="
          width: 32px;
          height: 40px;
          background: linear-gradient(180deg, #409eff 0%, #337ecc 100%);
          border-radius: 4px 4px 4px 0;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          color: #fff;
          cursor: pointer;
        ">
          📍
          <div style="
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 0;
            border-left: 16px solid transparent;
            border-right: 16px solid transparent;
            border-top: 8px solid #337ecc;
          "></div>
        </div>
      `
    })

    marker.on('click', () => {
      selectTreasure(treasure)
    })

    markers.push(marker)
  })
}

const selectTreasure = (treasure: TreasureVO) => {
  selectedTreasure.value = treasure
  showSearch.value = false

  if (mapInstance) {
    mapInstance.setCenter([treasure.longitude, treasure.latitude])
    mapInstance.setZoom(16)

    if (selectedMarker) {
      selectedMarker.setMap(null)
    }

    selectedMarker = createCircle(mapInstance, [treasure.longitude, treasure.latitude], treasure.geofenceRadius || 50)
  }

  if (searchKeyword.value && !searchHistory.value.includes(searchKeyword.value)) {
    searchHistory.value.unshift(searchKeyword.value)
    if (searchHistory.value.length > 10) {
      searchHistory.value = searchHistory.value.slice(0, 10)
    }
    storage.searchHistory.add(searchKeyword.value)
  }
}

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) return

  searching.value = true
  try {
    const res = await getTreasureList({
      keyword: searchKeyword.value,
      auditStatus: 1,
      pageNum: 1,
      pageSize: 20
    })
    searchResults.value = res.data.list
  } catch (error) {
    console.error('搜索失败:', error)
    searchResults.value = []
  } finally {
    searching.value = false
  }
}

const clearSearchHistory = () => {
  searchHistory.value = []
  storage.searchHistory.clear()
}

const startHunt = async () => {
  if (!selectedTreasure.value) return

  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  try {
    await startHunt(selectedTreasure.value.id)
    ElMessage.success('开始追踪')
    router.push(`/treasure/hunt/${selectedTreasure.value.id}`)
  } catch (error) {
    console.error('开始追踪失败:', error)
  }
}

const goToDetail = () => {
  if (!selectedTreasure.value) return
  router.push(`/treasure/${selectedTreasure.value.id}`)
}

const zoomIn = () => {
  if (mapInstance) {
    mapInstance.zoomIn()
  }
}

const zoomOut = () => {
  if (mapInstance) {
    mapInstance.zoomOut()
  }
}

onMounted(() => {
  searchHistory.value = storage.searchHistory.get()
  initMap()
})

const truncate = (text: string, length: number): string => {
  if (!text) return ''
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}
</script>

<style scoped lang="scss">
.map-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.map-page__header {
  position: relative;
  z-index: 20;
  background: #fff;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.map-page__search {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 20px;
  padding: 10px 16px;
  cursor: pointer;

  &-icon {
    font-size: 16px;
    margin-right: 8px;
  }

  &-text {
    font-size: 14px;
    color: #999;
  }
}

.map-page__location-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
}

.map-page__container {
  flex: 1;
  position: relative;
}

.map-page__map {
  width: 100%;
  height: 100%;
}

.map-page__controls {
  position: absolute;
  right: 16px;
  top: 20%;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.map-page__control {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;

  &:active {
    transform: scale(0.95);
  }
}

.map-page__control-icon {
  font-size: 18px;
}

.map-page__card {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 70px;
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 15;
}

.map-page__card-header {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.map-page__card-image {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;

  &--placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    font-size: 32px;
  }
}

.map-page__card-info {
  flex: 1;
  min-width: 0;
}

.map-page__card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.map-page__card-desc {
  font-size: 13px;
  color: #666;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.map-page__card-stats {
  display: flex;
  gap: 12px;
}

.map-page__card-stat {
  font-size: 12px;
  color: #999;
}

.map-page__card-actions {
  display: flex;
  gap: 12px;
}

.map-page__card-btn {
  flex: 1;
  height: 40px;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:active {
    transform: scale(0.98);
  }

  &--primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
  }

  &--secondary {
    background: #f5f5f5;
    color: #333;
  }
}

.search-popup {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.search-popup__header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.search-popup__search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 20px;
  padding: 8px 16px;
}

.search-popup__icon {
  font-size: 16px;
  margin-right: 8px;
}

.search-popup__input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 14px;
  background: transparent;

  &::placeholder {
    color: #bbb;
  }
}

.search-popup__clear {
  font-size: 16px;
  color: #999;
  cursor: pointer;
}

.search-popup__cancel {
  font-size: 14px;
  color: #666;
  cursor: pointer;
  flex-shrink: 0;
}

.search-popup__content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.search-popup__loading {
  padding: 40px 0;
}

.search-popup__results {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-popup__result {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 12px;
  cursor: pointer;

  &:active {
    opacity: 0.8;
  }
}

.search-popup__result-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  font-size: 20px;
  flex-shrink: 0;
}

.search-popup__result-info {
  flex: 1;
  min-width: 0;
}

.search-popup__result-title {
  font-size: 15px;
  font-weight: 500;
  color: #333;
  margin: 0 0 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-popup__result-address {
  font-size: 13px;
  color: #999;
  margin: 0 0 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-popup__result-stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #999;
}

.search-popup__empty {
  padding: 40px 0;
}

.search-popup__history {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.search-popup__history-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-popup__history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.search-popup__history-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.search-popup__history-clear {
  font-size: 13px;
  color: #999;
  cursor: pointer;
}

.search-popup__history-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.search-popup__history-tag {
  padding: 6px 12px;
  background: #f5f5f5;
  border-radius: 16px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
}

.search-popup__hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.search-popup__hot-tag {
  padding: 6px 12px;
  background: linear-gradient(135deg, #fff7e6 0%, #fffaeb 100%);
  border-radius: 16px;
  font-size: 13px;
  color: #e6a23c;
  cursor: pointer;
}
</style>
