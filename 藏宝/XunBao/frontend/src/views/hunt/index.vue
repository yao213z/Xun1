<template>
  <div class="hunt-page">
    <div class="hunt-page__header">
      <div class="hunt-page__header-back" @click="router.back()">
        <span class="hunt-page__back-icon">←</span>
      </div>
      <div class="hunt-page__header-title">正在追踪</div>
      <div class="hunt-page__header-actions">
        <div class="hunt-page__action" @click="showHuntMenu = true">
          <span class="hunt-page__action-icon">⋮</span>
        </div>
      </div>
    </div>

    <div class="hunt-page__content" v-if="loading">
      <Loading />
    </div>

    <div class="hunt-page__content" v-else-if="!huntDetail">
      <Empty icon="❌" text="追踪不存在或已结束">
        <router-link to="/home" class="hunt-page__go-home">返回首页</router-link>
      </Empty>
    </div>

    <div class="hunt-page__content" v-else>
      <div class="hunt-page__map-container">
        <div id="hunt-map" class="hunt-page__map"></div>

        <div class="hunt-page__distance-card">
          <div class="hunt-page__distance-info">
            <span class="hunt-page__distance-label">距离目标</span>
            <span
              class="hunt-page__distance-value"
              :style="{ color: distanceColor }"
            >
              {{ formatDistance(currentDistance) }}
            </span>
          </div>
          <div class="hunt-page__gps-status" :class="{ active: isGpsActive }">
            <span class="hunt-page__gps-icon">📍</span>
            <span class="hunt-page__gps-text">{{ isGpsActive ? 'GPS正常' : 'GPS信号弱' }}</span>
          </div>
        </div>

        <div class="hunt-page__compass">
          <div class="hunt-page__compass-ring" :style="{ transform: `rotate(${compassAngle}deg)` }">
            <div class="hunt-page__compass-needle">
              <div class="hunt-page__compass-n"></div>
              <div class="hunt-page__compass-s"></div>
            </div>
          </div>
          <div class="hunt-page__compass-target">
            <div class="hunt-page__target-arrow" :style="{ transform: `rotate(${targetAngle}deg)` }">
              <div class="hunt-page__arrow-head"></div>
            </div>
          </div>
        </div>

        <div class="hunt-page__map-controls">
          <div class="hunt-page__map-control" @click="zoomIn">
            <span class="hunt-page__control-icon">➕</span>
          </div>
          <div class="hunt-page__map-control" @click="zoomOut">
            <span class="hunt-page__control-icon">➖</span>
          </div>
          <div class="hunt-page__map-control" @click="locateToCurrent">
            <span class="hunt-page__control-icon">📍</span>
          </div>
        </div>
      </div>

      <div class="hunt-page__info">
        <div class="hunt-page__treasure-info">
          <div class="hunt-page__treasure-image" v-if="treasureCover">
            <img :src="treasureCover" class="hunt-page__image" />
          </div>
          <div v-else class="hunt-page__treasure-image hunt-page__treasure-image--placeholder">
            <span>📍</span>
          </div>
          <div class="hunt-page__treasure-detail">
            <h3 class="hunt-page__treasure-title">{{ huntDetail.treasure?.title }}</h3>
            <div class="hunt-page__treasure-tags">
              <span
                class="hunt-page__treasure-tag"
                :style="{ backgroundColor: difficultyColor }"
              >
                {{ getDifficultyText(huntDetail.treasure?.difficulty || 2) }}
              </span>
              <span class="hunt-page__treasure-tag hunt-page__treasure-tag--gray">
                线索 {{ huntDetail.treasure?.clues?.length || 0 }} 条
              </span>
            </div>
          </div>
        </div>

        <div class="hunt-page__clues-section">
          <div class="hunt-page__section-header">
            <h4 class="hunt-page__section-title">当前线索</h4>
            <span class="hunt-page__clue-progress">
              {{ unlockedCluesCount }}/{{ huntDetail.treasure?.clues?.length || 0 }}
            </span>
          </div>

          <div class="hunt-page__current-clue" v-if="currentClue">
            <div class="hunt-page__clue-header">
              <span class="hunt-page__clue-type">
                {{ getClueTypeText(currentClue.clueType) }}
              </span>
              <span class="hunt-page__clue-number">线索 {{ currentClueIndex + 1 }}</span>
            </div>
            <p class="hunt-page__clue-content">{{ currentClue.content }}</p>
            <p class="hunt-page__clue-hint" v-if="currentClue.hint">
              💡 提示: {{ currentClue.hint }}
            </p>
          </div>

          <div class="hunt-page__no-clue" v-else-if="unlockedCluesCount === 0">
            <span class="hunt-page__no-clue-icon">🔒</span>
            <span class="hunt-page__no-clue-text">暂无可用线索，请先解锁</span>
          </div>
        </div>

        <div class="hunt-page__unlock-section" v-if="nextClue && nextClue.unlockType === 1">
          <div class="hunt-page__section-header">
            <h4 class="hunt-page__section-title">解锁下一条线索</h4>
          </div>
          <div class="hunt-page__unlock-card">
            <div class="hunt-page__unlock-info">
              <span class="hunt-page__unlock-icon">📍</span>
              <div class="hunt-page__unlock-detail">
                <span class="hunt-page__unlock-label">前往解锁位置</span>
                <span class="hunt-page__unlock-distance">
                  距离解锁点: {{ formatDistance(nextClueDistance) }}
                </span>
              </div>
            </div>
            <button
              class="hunt-page__unlock-btn"
              :disabled="!canUnlockNext"
              @click="unlockNextClue"
            >
              {{ canUnlockNext ? '解锁线索' : '需要靠近' }}
            </button>
          </div>
        </div>

        <div class="hunt-page__submit-section">
          <div class="hunt-page__section-header">
            <h4 class="hunt-page__section-title">提交找到</h4>
          </div>

          <div class="hunt-page__method-tabs">
            <div
              class="hunt-page__method-tab"
              :class="{ active: submitMethod === 'gps' }"
              @click="submitMethod = 'gps'"
            >
              <span class="hunt-page__method-icon">📍</span>
              <span>GPS验证</span>
            </div>
            <div
              class="hunt-page__method-tab"
              :class="{ active: submitMethod === 'qrcode' }"
              @click="submitMethod = 'qrcode'"
            >
              <span class="hunt-page__method-icon">📷</span>
              <span>扫码验证</span>
            </div>
          </div>

          <div v-if="submitMethod === 'gps'" class="hunt-page__gps-verify">
            <div class="hunt-page__gps-status-bar" :class="{ inRange: isInRange }">
              <span class="hunt-page__gps-status-icon">
                {{ isInRange ? '✅' : '❌' }}
              </span>
              <span class="hunt-page__gps-status-text">
                {{ isInRange ? '已在目标范围内' : '未在目标范围内' }}
              </span>
            </div>
            <p class="hunt-page__gps-hint">
              需要进入目标周围 {{ huntDetail.treasure?.geofenceRadius || 50 }} 米范围内才能提交
            </p>
            <button
              class="hunt-page__submit-btn"
              :disabled="!isInRange"
              @click="submitFind"
            >
              提交找到
            </button>
          </div>

          <div v-else class="hunt-page__qrcode-verify">
            <div class="hunt-page__qrcode-area">
              <div class="hunt-page__qrcode-frame">
                <div class="hunt-page__qrcode-corner hunt-page__qrcode-corner--tl"></div>
                <div class="hunt-page__qrcode-corner hunt-page__qrcode-corner--tr"></div>
                <div class="hunt-page__qrcode-corner hunt-page__qrcode-corner--bl"></div>
                <div class="hunt-page__qrcode-corner hunt-page__qrcode-corner--br"></div>
                <div class="hunt-page__qrcode-scan-line"></div>
              </div>
              <p class="hunt-page__qrcode-hint">将二维码放入框内</p>
            </div>
            <button class="hunt-page__scan-btn" @click="scanQRCode">
              <span class="hunt-page__scan-icon">📷</span>
              打开相机扫描
            </button>
          </div>
        </div>

        <div class="hunt-page__dnf-section">
          <button class="hunt-page__dnf-btn" @click="showDNFConfirm = true">
            💔 提交未找到
          </button>
        </div>
      </div>

      <div class="hunt-page__log-section">
        <div class="hunt-page__section-header">
          <h4 class="hunt-page__section-title">寻宝日志</h4>
          <span class="hunt-page__log-count">{{ logs.length }} 条</span>
        </div>

        <div v-if="logs.length === 0" class="hunt-page__no-logs">
          <Empty icon="📝" text="暂无寻宝日志" />
        </div>

        <div v-else class="hunt-page__log-list">
          <div
            v-for="log in logs"
            :key="log.id"
            class="hunt-page__log-item"
          >
            <div class="hunt-page__log-header">
              <img
                v-if="log.user?.avatar"
                :src="log.user.avatar"
                class="hunt-page__log-avatar"
              />
              <div
                v-else
                class="hunt-page__log-avatar hunt-page__log-avatar--placeholder"
              >
                {{ log.user?.nickname?.charAt(0) || 'U' }}
              </div>
              <div class="hunt-page__log-info">
                <span class="hunt-page__log-name">{{ log.user?.nickname }}</span>
                <span class="hunt-page__log-time">
                  {{ formatRelativeTime(log.createdTime) }}
                </span>
              </div>
              <span
                class="hunt-page__log-status"
                :class="{ found: log.foundStatus === 1, dnf: log.foundStatus === 2 }"
              >
                {{ log.foundStatus === 1 ? '找到' : '未找到' }}
              </span>
            </div>
            <p class="hunt-page__log-text">{{ log.content }}</p>
            <div v-if="log.images?.length" class="hunt-page__log-images">
              <img
                v-for="(img, index) in log.images.slice(0, 3)"
                :key="index"
                :src="img.imageUrl"
                class="hunt-page__log-image"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <van-popup
      v-model:show="showHuntMenu"
      position="right"
      :style="{ width: '70%' }"
    >
      <div class="hunt-menu">
        <div class="hunt-menu__item" @click="goToDetail">
          <span class="hunt-menu__icon">📋</span>
          <span class="hunt-menu__text">查看藏宝详情</span>
        </div>
        <div class="hunt-menu__item" @click="showLogInput">
          <span class="hunt-menu__icon">✍️</span>
          <span class="hunt-menu__text">写寻宝日志</span>
        </div>
        <div class="hunt-menu__item hunt-menu__item--danger" @click="showAbandonConfirm">
          <span class="hunt-menu__icon">🚪</span>
          <span class="hunt-menu__text">放弃追踪</span>
        </div>
      </div>
    </van-popup>

    <van-popup v-model:show="showLogInput" position="bottom" round>
      <div class="log-popup">
        <div class="log-popup__header">
          <span class="log-popup__title">写寻宝日志</span>
          <span class="log-popup__close" @click="showLogInput = false">✕</span>
        </div>
        <div class="log-popup__content">
          <div class="log-popup__type-select">
            <div
              class="log-popup__type"
              :class="{ active: logForm.foundStatus === 1 }"
              @click="logForm.foundStatus = 1"
            >
              ✅ 找到
            </div>
            <div
              class="log-popup__type"
              :class="{ active: logForm.foundStatus === 2 }"
              @click="logForm.foundStatus = 2"
            >
              ❌ 未找到
            </div>
          </div>
          <textarea
            v-model="logForm.content"
            class="log-popup__textarea"
            placeholder="分享你的寻宝经历..."
            rows="4"
          />
        </div>
        <div class="log-popup__footer">
          <button
            class="log-popup__btn"
            :disabled="!logForm.content.trim()"
            @click="submitLog"
          >
            发布日志
          </button>
        </div>
      </div>
    </van-popup>

    <van-popup v-model:show="showDNFConfirm" position="bottom" round>
      <div class="confirm-popup">
        <div class="confirm-popup__header">
          <span class="confirm-popup__icon">💔</span>
          <span class="confirm-popup__title">确认提交未找到？</span>
        </div>
        <p class="confirm-popup__text">
          提交未找到后，本次寻宝将标记为DNF。你可以稍后继续寻找。
        </p>
        <div class="confirm-popup__actions">
          <button class="confirm-popup__btn confirm-popup__btn--cancel" @click="showDNFConfirm = false">
            取消
          </button>
          <button class="confirm-popup__btn confirm-popup__btn--danger" @click="submitDNF">
            确认提交
          </button>
        </div>
      </div>
    </van-popup>

    <van-popup v-model:show="showAbandonConfirm" position="bottom" round>
      <div class="confirm-popup">
        <div class="confirm-popup__header">
          <span class="confirm-popup__icon">🚪</span>
          <span class="confirm-popup__title">放弃追踪？</span>
        </div>
        <p class="confirm-popup__text">
          放弃追踪后，你可以在"我的追踪"中重新开始。已解锁的线索将保留。
        </p>
        <div class="confirm-popup__actions">
          <button class="confirm-popup__btn confirm-popup__btn--cancel" @click="showAbandonConfirm = false">
            继续追踪
          </button>
          <button class="confirm-popup__btn confirm-popup__btn--danger" @click="abandonHunt">
            放弃追踪
          </button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getHuntDetail,
  getHuntLogs,
  submitFound,
  submitDNF,
  unlockClue,
  abandonHunt as abandonHuntApi,
  HuntDetailVO,
  LogVO
} from '@/api/hunt'
import { createLog } from '@/api/log'
import { formatDistance, formatRelativeTime, getDifficultyText } from '@/utils/format'
import { loadMap, createMap, getMapInstance, getCurrentLocation, createMarker, createCircle, calculateDistance, calculateBearing } from '@/utils/map'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'

const route = useRoute()
const router = useRouter()

let mapInstance: any = null
let currentLocationMarker: any = null
let targetCircle: any = null
let watchId: number | null = null

const huntId = computed(() => Number(route.params.id))
const loading = ref(true)
const huntDetail = ref<HuntDetailVO | null>(null)
const logs = ref<LogVO[]>([])

const submitMethod = ref<'gps' | 'qrcode'>('gps')
const showHuntMenu = ref(false)
const showLogInput = ref(false)
const showDNFConfirm = ref(false)
const showAbandonConfirm = ref(false)

const currentLocation = ref({ latitude: 0, longitude: 0 })
const currentDistance = ref(0)
const isGpsActive = ref(true)
const isInRange = ref(false)
const compassAngle = ref(0)
const targetAngle = ref(0)

const logForm = reactive({
  foundStatus: 1,
  content: ''
})

const treasureCover = computed(() => {
  if (!huntDetail.value?.treasure?.images?.length) return null
  const cover = huntDetail.value.treasure.images.find((img: any) => img.imageType === 1)
  if (cover) return cover.imageUrl
  return huntDetail.value.treasure.images[0].imageUrl
})

const difficultyColor = computed(() => {
  if (!huntDetail.value?.treasure) return '#999'
  const colors: Record<number, string> = {
    1: '#67c23a',
    2: '#909399',
    3: '#e6a23c',
    4: '#f56c6c',
    5: '#c23531'
  }
  return colors[huntDetail.value.treasure.difficulty] || '#999'
})

const distanceColor = computed(() => {
  if (currentDistance.value < 50) return '#67c23a'
  if (currentDistance.value < 200) return '#e6a23c'
  if (currentDistance.value < 500) return '#f56c6c'
  return '#909399'
})

const unlockedClues = computed(() => {
  if (!huntDetail.value?.unlockedClues) return []
  return huntDetail.value.unlockedClues
})

const unlockedCluesCount = computed(() => unlockedClues.value.length)

const currentClue = computed(() => {
  if (unlockedClues.value.length === 0) return null
  return unlockedClues.value[unlockedClues.value.length - 1]
})

const currentClueIndex = computed(() => Math.max(0, unlockedCluesCount.value - 1))

const nextClue = computed(() => {
  if (!huntDetail.value?.treasure?.clues) return null
  const allClues = huntDetail.value.treasure.clues
  return allClues[unlockedCluesCount.value] || null
})

const nextClueDistance = computed(() => {
  if (!nextClue.value?.unlockLatitude || !nextClue.value?.unlockLongitude) return 0
  if (currentLocation.value.latitude === 0) return 0
  return calculateDistance(
    currentLocation.value.latitude,
    currentLocation.value.longitude,
    nextClue.value.unlockLatitude,
    nextClue.value.unlockLongitude
  )
})

const canUnlockNext = computed(() => nextClueDistance.value <= 50)

const getClueTypeText = (type: number): string => {
  const map: Record<number, string> = {
    1: '文本',
    2: '图片',
    3: '坐标',
    4: '谜题',
    5: '语音'
  }
  return map[type] || '未知'
}

const loadHuntDetail = async () => {
  loading.value = true
  try {
    const res = await getHuntDetail(huntId.value)
    huntDetail.value = res.data
    loadLogs()
  } catch (error) {
    console.error('加载追踪详情失败:', error)
  } finally {
    loading.value = false
  }
}

const loadLogs = async () => {
  try {
    const res = await getHuntLogs(huntId.value)
    logs.value = res.data
  } catch (error) {
    console.error('加载日志失败:', error)
  }
}

const initMap = async () => {
  try {
    await loadMap()
    mapInstance = await createMap('hunt-map', {
      zoom: 16,
      center: [116.397428, 39.90923]
    })
    startLocationWatch()
  } catch (error) {
    console.error('地图初始化失败:', error)
  }
}

const startLocationWatch = () => {
  if ('geolocation' in navigator) {
    watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords
        isGpsActive.value = accuracy < 100
        currentLocation.value = { latitude, longitude }
        updateLocation(latitude, longitude)
      },
      (error) => {
        console.error('定位错误:', error)
        isGpsActive.value = false
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    )
  }
}

const updateLocation = (latitude: number, longitude: number) => {
  if (!huntDetail.value?.treasure) return

  const targetLat = huntDetail.value.treasure.latitude
  const targetLng = huntDetail.value.treasure.longitude
  const radius = huntDetail.value.treasure.geofenceRadius || 50

  currentDistance.value = calculateDistance(latitude, longitude, targetLat, targetLng)
  isInRange.value = currentDistance.value <= radius

  targetAngle.value = calculateBearing(latitude, longitude, targetLat, targetLng)

  if (mapInstance) {
    mapInstance.setCenter([longitude, latitude])

    if (currentLocationMarker) {
      currentLocationMarker.setMap(null)
    }

    currentLocationMarker = createMarker(mapInstance, [longitude, latitude], {
      icon: new (window as any).AMap.Icon({
        image: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDQwIDQwIj4KICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxOCIgZmlsbD0iIzQwOWVmZiIgb3BhY2l0eT0iMC4zIi8+CiAgPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iOCIgZmlsbD0iIzQwOWVmZiIvPgo8L3N2Zz4=',
        imageSize: new (window as any).AMap.Size(40, 40),
        imageOffset: new (window as any).AMap.Pixel(-20, -20)
      })
    })

    if (!targetCircle) {
      targetCircle = createCircle(mapInstance, [targetLng, targetLat], radius, {
        strokeColor: '#667eea',
        fillColor: isInRange.value ? 'rgba(102, 126, 234, 0.2)' : 'rgba(245, 108, 108, 0.1)'
      })
    }
  }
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

const locateToCurrent = async () => {
  try {
    const location = await getCurrentLocation()
    currentLocation.value = location
    updateLocation(location.latitude, location.longitude)
  } catch (error) {
    console.error('定位失败:', error)
  }
}

const unlockNextClue = async () => {
  if (!nextClue.value || !canUnlockNext.value) return

  try {
    await unlockClue(huntId.value, nextClue.value.id)
    ElMessage.success('线索已解锁')
    loadHuntDetail()
  } catch (error) {
    console.error('解锁失败:', error)
  }
}

const submitFind = async () => {
  if (!isInRange.value) return

  try {
    await submitFound(huntId.value, {
      latitude: currentLocation.value.latitude,
      longitude: currentLocation.value.longitude
    })
    ElMessage.success('恭喜找到宝物！')
    router.push('/home')
  } catch (error) {
    console.error('提交失败:', error)
  }
}

const scanQRCode = () => {
  ElMessage.info('扫码功能需配合设备实现')
}

const submitDNF = async () => {
  try {
    await submitDNF(huntId.value)
    ElMessage.success('已提交未找到')
    showDNFConfirm.value = false
    loadHuntDetail()
  } catch (error) {
    console.error('提交失败:', error)
  }
}

const goToDetail = () => {
  showHuntMenu.value = false
  router.push(`/treasure/${huntDetail.value?.treasureId}`)
}

const submitLog = async () => {
  if (!logForm.content.trim()) return

  try {
    await createLog({
      treasureId: huntDetail.value?.treasureId || 0,
      huntId: huntId.value,
      foundStatus: logForm.foundStatus,
      content: logForm.content
    })
    ElMessage.success('日志已发布')
    showLogInput.value = false
    logForm.content = ''
    loadLogs()
  } catch (error) {
    console.error('发布失败:', error)
  }
}

const abandonHunt = async () => {
  try {
    await abandonHuntApi(huntId.value)
    ElMessage.success('已放弃追踪')
    router.push('/user')
  } catch (error) {
    console.error('放弃失败:', error)
  }
}

const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
  if (event.alpha !== null) {
    compassAngle.value = -event.alpha
  }
}

onMounted(() => {
  initMap()
  loadHuntDetail()

  if ('DeviceOrientationEvent' in window) {
    window.addEventListener('deviceorientation', handleDeviceOrientation)
  }
})

onUnmounted(() => {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId)
  }
  window.removeEventListener('deviceorientation', handleDeviceOrientation)
})
</script>

<style scoped lang="scss">
.hunt-page {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;

  &__header {
    position: sticky;
    top: 0;
    background: #fff;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 100;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  }

  &__header-back {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  &__back-icon {
    font-size: 20px;
    color: #333;
  }

  &__header-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }

  &__header-actions {
    display: flex;
    align-items: center;
  }

  &__action {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  &__action-icon {
    font-size: 20px;
    color: #333;
  }

  &__content {
    flex: 1;
  }

  &__map-container {
    height: 320px;
    position: relative;
    background: #e8f4ff;
  }

  &__map {
    width: 100%;
    height: 100%;
  }

  &__distance-card {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 12px;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    backdrop-filter: blur(10px);
    z-index: 10;
  }

  &__distance-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__distance-label {
    font-size: 12px;
    color: #999;
  }

  &__distance-value {
    font-size: 24px;
    font-weight: 600;
    line-height: 1;
  }

  &__gps-status {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 12px;
    background: #f5f5f5;
    border-radius: 16px;

    &.active {
      background: #f0f9eb;
    }
  }

  &__gps-icon {
    font-size: 14px;
  }

  &__gps-text {
    font-size: 12px;
    color: #999;

    .active & {
      color: #67c23a;
    }
  }

  &__compass {
    position: absolute;
    right: 60px;
    top: 80px;
    width: 70px;
    height: 70px;
  }

  &__compass-ring {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.9);
    border: 2px solid #e0e0e0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.3s ease;
  }

  &__compass-needle {
    position: relative;
    width: 2px;
    height: 40px;
  }

  &__compass-n {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-bottom: 8px solid #f56c6c;
  }

  &__compass-s {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-top: 8px solid #999;
  }

  &__compass-target {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  &__target-arrow {
    position: absolute;
    top: 0;
    left: 50%;
    transform-origin: center 35px;
    transition: transform 0.3s ease;
  }

  &__arrow-head {
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-bottom: 14px solid #667eea;
    transform: translateY(-20px);
  }

  &__map-controls {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 10;
  }

  &__map-control {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    cursor: pointer;

    &:active {
      transform: scale(0.95);
    }
  }

  &__control-icon {
    font-size: 16px;
  }

  &__info {
    background: #fff;
    margin-top: -12px;
    border-radius: 16px 16px 0 0;
    position: relative;
    z-index: 20;
    padding: 16px;
  }

  &__treasure-info {
    display: flex;
    gap: 12px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f0f0;
    margin-bottom: 16px;
  }

  &__treasure-image {
    width: 64px;
    height: 64px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-size: 28px;
    }
  }

  &__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__treasure-detail {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    justify-content: center;
  }

  &__treasure-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__treasure-tags {
    display: flex;
    gap: 8px;
  }

  &__treasure-tag {
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 12px;
    color: #fff;

    &--gray {
      background: #f0f0f0;
      color: #666;
    }
  }

  &__section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  &__section-title {
    font-size: 15px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  &__clue-progress {
    font-size: 13px;
    color: #667eea;
    font-weight: 500;
  }

  &__current-clue {
    padding: 12px;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    border-radius: 8px;
    border-left: 3px solid #667eea;
  }

  &__clue-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  &__clue-type {
    font-size: 12px;
    padding: 2px 8px;
    background: #e8f4ff;
    color: #409eff;
    border-radius: 4px;
  }

  &__clue-number {
    font-size: 12px;
    color: #999;
  }

  &__clue-content {
    font-size: 14px;
    color: #333;
    margin: 0 0 6px 0;
    line-height: 1.6;
  }

  &__clue-hint {
    font-size: 12px;
    color: #e6a23c;
    margin: 0;
  }

  &__no-clue {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 20px;
    color: #999;
  }

  &__no-clue-icon {
    font-size: 32px;
  }

  &__no-clue-text {
    font-size: 13px;
  }

  &__unlock-section,
  &__submit-section,
  &__log-section {
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid #f0f0f0;
  }

  &__unlock-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
  }

  &__unlock-info {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__unlock-icon {
    font-size: 24px;
  }

  &__unlock-detail {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__unlock-label {
    font-size: 14px;
    font-weight: 500;
    color: #333;
  }

  &__unlock-distance {
    font-size: 12px;
    color: #999;
  }

  &__unlock-btn {
    padding: 8px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 20px;
    font-size: 14px;
    cursor: pointer;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  &__method-tabs {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }

  &__method-tab {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
    cursor: pointer;
    border: 2px solid transparent;
    transition: all 0.2s;

    &.active {
      border-color: #667eea;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    }
  }

  &__method-icon {
    font-size: 24px;
  }

  &__gps-verify {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__gps-status-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    background: #fff1f0;
    border-radius: 8px;

    &.inRange {
      background: #f0f9eb;
    }
  }

  &__gps-status-icon {
    font-size: 20px;
  }

  &__gps-status-text {
    font-size: 14px;
    color: #f56c6c;

    .inRange & {
      color: #67c23a;
    }
  }

  &__gps-hint {
    font-size: 12px;
    color: #999;
    margin: 0;
  }

  &__submit-btn,
  &__scan-btn {
    width: 100%;
    height: 48px;
    background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
    color: #fff;
    border: none;
    border-radius: 24px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  &__scan-icon {
    font-size: 18px;
  }

  &__qrcode-verify {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  &__qrcode-area {
    width: 200px;
    height: 200px;
    position: relative;
  }

  &__qrcode-frame {
    width: 100%;
    height: 100%;
    position: relative;
    background: rgba(0, 0, 0, 0.1);
    border-radius: 8px;
  }

  &__qrcode-corner {
    position: absolute;
    width: 24px;
    height: 24px;
    border-color: #667eea;
    border-style: solid;

    &--tl {
      top: 0;
      left: 0;
      border-width: 4px 0 0 4px;
      border-radius: 8px 0 0 0;
    }

    &--tr {
      top: 0;
      right: 0;
      border-width: 4px 4px 0 0;
      border-radius: 0 8px 0 0;
    }

    &--bl {
      bottom: 0;
      left: 0;
      border-width: 0 0 4px 4px;
      border-radius: 0 0 0 8px;
    }

    &--br {
      bottom: 0;
      right: 0;
      border-width: 0 4px 4px 0;
      border-radius: 0 0 8px 0;
    }
  }

  &__qrcode-scan-line {
    position: absolute;
    left: 10%;
    right: 10%;
    height: 2px;
    background: linear-gradient(90deg, transparent, #667eea, transparent);
    animation: scanLine 2s ease-in-out infinite;
  }

  @keyframes scanLine {
    0% {
      top: 10%;
    }
    50% {
      top: 85%;
    }
    100% {
      top: 10%;
    }
  }

  &__qrcode-hint {
    position: absolute;
    bottom: -24px;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 12px;
    color: #999;
  }

  &__dnf-section {
    margin-top: 16px;
    text-align: center;
  }

  &__dnf-btn {
    padding: 8px 20px;
    background: transparent;
    border: 1px solid #f56c6c;
    color: #f56c6c;
    border-radius: 20px;
    font-size: 13px;
    cursor: pointer;
  }

  &__log-count {
    font-size: 13px;
    color: #999;
  }

  &__no-logs {
    padding: 20px 0;
  }

  &__log-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__log-item {
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
  }

  &__log-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  &__log-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      font-size: 12px;
      font-weight: 500;
    }
  }

  &__log-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__log-name {
    font-size: 13px;
    font-weight: 500;
    color: #333;
  }

  &__log-time {
    font-size: 11px;
    color: #999;
  }

  &__log-status {
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 4px;

    &.found {
      background: #f0f9eb;
      color: #67c23a;
    }

    &.dnf {
      background: #fff1f0;
      color: #f56c6c;
    }
  }

  &__log-text {
    font-size: 13px;
    color: #333;
    margin: 0 0 8px 0;
    line-height: 1.5;
  }

  &__log-images {
    display: flex;
    gap: 8px;
  }

  &__log-image {
    width: 60px;
    height: 60px;
    border-radius: 4px;
    object-fit: cover;
  }

  &__go-home {
    margin-top: 12px;
    padding: 8px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    text-decoration: none;
    border-radius: 20px;
    font-size: 14px;
  }
}

.hunt-menu {
  height: 100%;
  padding: 20px;

  &__item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 12px;
    border-radius: 8px;
    cursor: pointer;
    margin-bottom: 8px;

    &:active {
      background: #f9f9f9;
    }

    &--danger {
      color: #f56c6c;
    }
  }

  &__icon {
    font-size: 22px;
  }

  &__text {
    font-size: 15px;
    color: #333;

    .hunt-menu__item--danger & {
      color: #f56c6c;
    }
  }
}

.log-popup {
  padding: 0 16px;
  padding-bottom: env(safe-area-inset-bottom);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 50px;
    border-bottom: 1px solid #f0f0f0;
  }

  &__title {
    font-size: 15px;
    font-weight: 600;
    color: #333;
  }

  &__close {
    font-size: 20px;
    color: #999;
    cursor: pointer;
  }

  &__content {
    padding: 16px 0;
  }

  &__type-select {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }

  &__type {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
    cursor: pointer;
    border: 2px solid transparent;
    font-size: 14px;
    transition: all 0.2s;

    &.active {
      border-color: #67c23a;
      background: #f0f9eb;
    }
  }

  &__textarea {
    width: 100%;
    height: 120px;
    padding: 12px;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    resize: none;
    outline: none;
    font-family: inherit;

    &:focus {
      border-color: #667eea;
    }
  }

  &__footer {
    padding-bottom: 16px;
  }

  &__btn {
    width: 100%;
    height: 48px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 24px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}

.confirm-popup {
  padding: 20px 16px;
  padding-bottom: calc(20px + env(safe-area-inset-bottom));

  &__header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }

  &__icon {
    font-size: 48px;
  }

  &__title {
    font-size: 18px;
    font-weight: 600;
    color: #333;
  }

  &__text {
    font-size: 14px;
    color: #666;
    line-height: 1.6;
    text-align: center;
    margin: 0 0 20px 0;
  }

  &__actions {
    display: flex;
    gap: 12px;
  }

  &__btn {
    flex: 1;
    height: 48px;
    border: none;
    border-radius: 24px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;

    &--cancel {
      background: #f5f5f5;
      color: #333;
    }

    &--danger {
      background: #f56c6c;
      color: #fff;
    }
  }
}
</style>
