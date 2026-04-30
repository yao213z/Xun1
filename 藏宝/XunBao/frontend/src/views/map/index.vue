<template>
  <div class="map-container">
    <div class="map-header">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索藏宝地点或标题"
          prefix-icon="Search"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
      </div>

      <div class="map-actions">
        <el-button type="primary" size="small" @click="locateCurrentPosition">
          <el-icon><Location /></el-icon>
          定位
        </el-button>

        <el-button size="small" @click="refreshNearbyTreasures">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>

      <div class="filter-bar">
        <div class="filter-item" :class="{ active: currentFilter === 'all' }" @click="setFilter('all')">
          全部
        </div>
        <div class="filter-item" :class="{ active: currentFilter === 'easy' }" @click="setFilter('easy')">
          简单
        </div>
        <div class="filter-item" :class="{ active: currentFilter === 'normal' }" @click="setFilter('normal')">
          普通
        </div>
        <div class="filter-item" :class="{ active: currentFilter === 'hard' }" @click="setFilter('hard')">
          困难
        </div>
      </div>
    </div>

    <div id="map-container" class="map-content" ref="mapRef"></div>

    <div class="treasure-panel" v-if="selectedTreasure">
      <div class="panel-header" @click="showTreasureDetail">
        <div class="treasure-cover">
          <img
            v-if="selectedTreasure.images?.length"
            :src="selectedTreasure.images[0]?.imageUrl || selectedTreasure.images[0]?.thumbnailUrl"
            :alt="selectedTreasure.title"
          />
          <div class="no-image" v-else>
            <el-icon><Picture /></el-icon>
          </div>
        </div>

        <div class="treasure-info">
          <h3 class="treasure-title">{{ selectedTreasure.title }}</h3>
          <div class="treasure-meta">
            <el-tag :type="getTreasureTagType(selectedTreasure.difficulty)" size="small">
              {{ getDifficultyText(selectedTreasure.difficulty) }}
            </el-tag>
            <span class="distance" v-if="selectedTreasure.distance !== undefined">
              {{ formatDistance(selectedTreasure.distance) }}
            </span>
          </div>
          <div class="treasure-location">
            <el-icon size="14"><Location /></el-icon>
            <span>{{ selectedTreasure.address || '未知位置' }}</span>
          </div>
        </div>
      </div>

      <div class="panel-actions">
        <el-button type="primary" size="small" @click="startHunt" :loading="huntLoading">
          <el-icon><Compass /></el-icon>
          开始寻宝
        </el-button>
        <el-button size="small" @click="toggleFavorite" :type="selectedTreasure.isFavorited ? 'danger' : 'default'">
          <el-icon><Star :fill="selectedTreasure.isFavorited" /></el-icon>
          {{ selectedTreasure.isFavorited ? '已收藏' : '收藏' }}
        </el-button>
        <el-button size="small" @click="selectedTreasure = null">
          关闭
        </el-button>
      </div>
    </div>

    <div class="map-legend">
      <div class="legend-item">
        <span class="legend-dot" style="background: #67c23a"></span>
        <span>简单</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot" style="background: #e6a23c"></span>
        <span>普通</span>
      </div>
      <div class="legend-item">
        <span class="legend-dot" style="background: #f56c6c"></span>
        <span>困难</span>
      </div>
    </div>

    <Tabbar />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useLocationStore } from '@/stores/location'
import Tabbar from '@/components/Tabbar.vue'
import {
  loadMap,
  destroyMap,
  addTreasureMarker,
  getCurrentPosition,
  addGeofenceCircle,
  calculateDistance
} from '@/utils/map'
import {
  getNearbyTreasures,
  getTreasureDetail,
  startHunt as apiStartHunt,
  toggleFavorite as apiToggleFavorite
} from '@/api/treasure'
import { formatDistance, getDifficultyText } from '@/utils'

const router = useRouter()
const userStore = useUserStore()
const locationStore = useLocationStore()

const mapRef = ref()
const searchKeyword = ref('')
const currentFilter = ref('all')
const selectedTreasure = ref<any>(null)
const treasureMarkers = ref<any[]>([])
const currentLocationMarker = ref<any>(null)
const huntLoading = ref(false)

const getTreasureTagType = (difficulty: number) => {
  const types: Record<number, string> = {
    1: 'success',
    2: 'success',
    3: 'warning',
    4: 'danger',
    5: 'danger'
  }
  return types[difficulty] || 'info'
}

const filteredDifficulty = computed(() => {
  const map: Record<string, number[]> = {
    all: [],
    easy: [1, 2],
    normal: [3],
    hard: [4, 5]
  }
  return map[currentFilter.value]
})

const initMap = async () => {
  try {
    const map = await loadMap('map-container', {
      center: [locationStore.longitude, locationStore.latitude],
      zoom: 14
    })

    if (map) {
      map.on('click', () => {
        selectedTreasure.value = null
      })
    }
  } catch (error) {
    console.error('初始化地图失败:', error)
  }
}

const showCurrentLocation = async () => {
  try {
    const position = await getCurrentPosition()
    locationStore.setLocation(position.longitude, position.latitude, position.address)
    await refreshNearbyTreasures()
  } catch (error) {
    console.error('定位失败:', error)
  }
}

const locateCurrentPosition = async () => {
  try {
    const position = await getCurrentPosition()
    locationStore.setLocation(position.longitude, position.latitude, position.address)
    
    const mapModule = await import('@/utils/map')
    if (mapModule.map) {
      mapModule.map.setCenter([position.longitude, position.latitude])
      mapModule.map.setZoom(16)
    }
    
    await refreshNearbyTreasures()
  } catch (error: any) {
    ElMessage.error(error.message || '定位失败')
  }
}

const refreshNearbyTreasures = async () => {
  try {
    const res = await getNearbyTreasures(
      locationStore.latitude,
      locationStore.longitude,
      5000,
      50
    )

    let treasures = res.data || []

    if (filteredDifficulty.value.length > 0) {
      treasures = treasures.filter((t: any) => filteredDifficulty.value.includes(t.difficulty))
    }

    clearMarkers()
    addTreasureMarkers(treasures)
  } catch (error) {
    console.error('加载附近藏宝失败:', error)
  }
}

const clearMarkers = () => {
  const mapModule = require('@/utils/map')
  if (mapModule.AMap && mapModule.map) {
    mapModule.map.remove(treasureMarkers.value)
  }
  treasureMarkers.value = []
}

const addTreasureMarkers = (treasures: any[]) => {
  treasures.forEach((treasure) => {
    const marker = addTreasureMarker(treasure, (t: any) => {
      showTreasurePanel(t)
    })
    if (marker) {
      treasureMarkers.value.push(marker)
    }
  })
}

const showTreasurePanel = async (treasure: any) => {
  try {
    const res = await getTreasureDetail(treasure.id, userStore.userInfo?.id)
    selectedTreasure.value = res.data

    if (selectedTreasure.value.distance === undefined && locationStore.hasLocation) {
      selectedTreasure.value.distance = calculateDistance(
        locationStore.longitude,
        locationStore.latitude,
        selectedTreasure.value.longitude,
        selectedTreasure.value.latitude
      )
    }

    const mapModule = require('@/utils/map')
    if (mapModule.map) {
      mapModule.map.setCenter([
        selectedTreasure.value.longitude,
        selectedTreasure.value.latitude
      ])
      mapModule.map.setZoom(16)
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载藏宝详情失败')
  }
}

const showTreasureDetail = () => {
  if (selectedTreasure.value) {
    router.push(`/treasure/${selectedTreasure.value.id}`)
  }
}

const startHunt = async () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }

  if (!selectedTreasure.value) return

  if (selectedTreasure.value.huntStatus) {
    ElMessage.info('您已在进行寻宝中')
    router.push(`/treasure/hunt/${selectedTreasure.value.huntStatus.huntId}`)
    return
  }

  huntLoading.value = true
  try {
    const res = await apiStartHunt(selectedTreasure.value.id)
    ElMessage.success('开始寻宝！')
    router.push(`/treasure/hunt/${res.data.id}`)
  } catch (error: any) {
    ElMessage.error(error.message || '开始寻宝失败')
  } finally {
    huntLoading.value = false
  }
}

const toggleFavorite = async () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }

  if (!selectedTreasure.value) return

  try {
    await apiToggleFavorite(selectedTreasure.value.id, userStore.userInfo!.id)
    selectedTreasure.value.isFavorited = !selectedTreasure.value.isFavorited
    ElMessage.success(selectedTreasure.value.isFavorited ? '已收藏' : '已取消收藏')
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const handleSearch = () => {
  console.log('搜索:', searchKeyword.value)
  ElMessage.info('搜索功能开发中')
}

const setFilter = (filter: string) => {
  currentFilter.value = filter
  refreshNearbyTreasures()
}

onMounted(async () => {
  await initMap()
  if (!locationStore.hasLocation) {
    await showCurrentLocation()
  } else {
    await refreshNearbyTreasures()
  }
})

onUnmounted(() => {
  destroyMap()
})
</script>

<style lang="scss" scoped>
.map-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.map-header {
  background: #fff;
  padding: 12px 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 100;

  .search-bar {
    margin-bottom: 12px;
  }

  .map-actions {
    display: flex;
    gap: 12px;
    margin-bottom: 12px;
  }

  .filter-bar {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 4px;

    .filter-item {
      padding: 6px 16px;
      background: #f5f7fa;
      border-radius: 16px;
      font-size: 14px;
      color: #606266;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.3s;

      &.active {
        background: #409eff;
        color: #fff;
      }

      &:hover:not(.active) {
        background: #e4e7ed;
      }
    }
  }
}

.map-content {
  flex: 1;
  width: 100%;
  min-height: 300px;
}

.treasure-panel {
  position: fixed;
  bottom: 70px;
  left: 16px;
  right: 16px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
  z-index: 99;
  animation: slideUp 0.3s ease;

  @keyframes slideUp {
    from {
      transform: translateY(100%);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  .panel-header {
    display: flex;
    gap: 12px;
    padding: 16px;
    cursor: pointer;
    border-bottom: 1px solid #eee;

    .treasure-cover {
      width: 80px;
      height: 80px;
      border-radius: 8px;
      overflow: hidden;
      flex-shrink: 0;
      background: #f5f7fa;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .no-image {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #c0c4cc;
      }
    }

    .treasure-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      overflow: hidden;

      .treasure-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 8px 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .treasure-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;

        .distance {
          color: #909399;
          font-size: 13px;
        }
      }

      .treasure-location {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 13px;
        color: #606266;
        overflow: hidden;

        span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }

  .panel-actions {
    display: flex;
    gap: 12px;
    padding: 12px 16px;

    .el-button {
      flex: 1;
    }
  }
}

.map-legend {
  position: fixed;
  bottom: 80px;
  right: 16px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 8px 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 98;

  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: #606266;
    margin: 4px 0;

    .legend-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
    }
  }
}
</style>
