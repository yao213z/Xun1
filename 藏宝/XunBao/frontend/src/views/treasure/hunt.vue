<template>
  <div class="treasure-hunt-container">
    <div class="hunt-header">
      <el-page-header @back="goBack">
        <template #content>
          <div class="header-content">
            <span class="header-title">寻宝进行中</span>
            <el-tag type="warning" size="small" v-if="currentClue">
              第 {{ currentClue.level }} 层线索
            </el-tag>
          </div>
        </template>
      </el-page-header>
    </div>

    <div class="treasure-info-bar" v-if="treasure">
      <div class="treasure-basic">
        <div class="treasure-cover">
          <img
            v-if="treasure.images?.length"
            :src="treasure.images[0]?.thumbnailUrl || treasure.images[0]?.imageUrl"
            :alt="treasure.title"
          />
          <div class="no-image" v-else>
            <el-icon><Picture /></el-icon>
          </div>
        </div>
        <div class="treasure-detail">
          <h3 class="treasure-title">{{ treasure.title }}</h3>
          <div class="treasure-meta">
            <el-tag :type="getDifficultyTagType(treasure.difficulty)" size="small">
              {{ getDifficultyText(treasure.difficulty) }}
            </el-tag>
            <span class="distance" v-if="distanceToClue !== undefined">
              距离: {{ formatDistance(distanceToClue) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="clue-progress" v-if="huntInfo">
      <div class="progress-title">解锁进度</div>
      <div class="progress-steps">
        <div
          v-for="(clue, index) in huntInfo.clues"
          :key="index"
          class="step-item"
          :class="{
            completed: clue.isUnlocked && clue.isVerified,
            active: currentClue?.id === clue.id,
            locked: !clue.isUnlocked
          }"
        >
          <div class="step-icon">
            <el-icon v-if="clue.isUnlocked && clue.isVerified"><CircleCheck /></el-icon>
            <el-icon v-else-if="clue.isUnlocked"><CircleClose /></el-icon>
            <span v-else>{{ clue.level }}</span>
          </div>
          <div class="step-label">
            第{{ clue.level }}层
          </div>
        </div>
      </div>
    </div>

    <div class="current-clue-section" v-if="currentClue">
      <el-card shadow="hover">
        <template #header>
          <div class="clue-header">
            <span class="clue-title">第 {{ currentClue.level }} 层线索</span>
            <el-tag :type="getVerifyTypeTag(currentClue.verifyType)" size="small">
              {{ getVerifyTypeText(currentClue.verifyType) }}
            </el-tag>
          </div>
        </template>

        <div class="clue-content">
          <p>{{ currentClue.content }}</p>
        </div>

        <div class="clue-hint" v-if="currentClue.hints">
          <el-icon><Lightbulb /></el-icon>
          <span>{{ currentClue.hints }}</span>
        </div>

        <el-divider />

        <div class="verify-section" v-if="!currentClue.isVerified">
          <h4>验证方式</h4>

          <div class="gps-verify" v-if="currentClue.verifyType === 1">
            <div class="verify-info">
              <div class="info-item">
                <span class="info-label">目标位置</span>
                <span class="info-value">
                  {{ formatCoordinate(currentClue.latitude, currentClue.longitude) }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">当前位置</span>
                <span class="info-value">
                  {{ formatCoordinate(currentLocation?.latitude, currentLocation?.longitude) }}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">距离目标</span>
                <span class="info-value" :class="{ near: isNearTarget }">
                  {{ formatDistance(distanceToClue) }}
                  <span v-if="isNearTarget" class="status-success">✓ 已到达</span>
                  <span v-else class="status-pending">还需靠近</span>
                </span>
              </div>
            </div>

            <div class="verify-actions">
              <el-button type="primary" @click="checkGPS" :loading="checkingGPS" :disabled="!currentLocation">
                <el-icon><Compass /></el-icon>
                GPS验证
              </el-button>
              <el-button @click="refreshLocation">
                <el-icon><Refresh /></el-icon>
                刷新位置
              </el-button>
            </div>
          </div>

          <div class="qrcode-verify" v-if="currentClue.verifyType === 2">
            <div class="qrcode-area">
              <div class="qrcode-placeholder">
                <el-icon size="64"><Camera /></el-icon>
                <p>点击扫描藏宝点的二维码</p>
              </div>
            </div>

            <div class="qrcode-input">
              <el-input
                v-model="qrCodeInput"
                placeholder="或手动输入验证码"
                @keyup.enter="submitQRCode"
              >
                <template #append>
                  <el-button @click="submitQRCode" :loading="submittingQR">
                    验证
                  </el-button>
                </template>
              </el-input>
            </div>
          </div>

          <div class="password-verify" v-if="currentClue.verifyType === 3">
            <div class="password-input">
              <el-input
                v-model="answerInput"
                placeholder="请输入答案"
                @keyup.enter="submitAnswer"
              >
                <template #append>
                  <el-button type="primary" @click="submitAnswer" :loading="submittingAnswer">
                    验证答案
                  </el-button>
                </template>
              </el-input>
              <div class="input-hint">提示：答案不区分大小写</div>
            </div>
          </div>
        </div>

        <div class="verify-success" v-else>
          <el-icon color="#67c23a" size="48"><CircleCheck /></el-icon>
          <h3>线索验证通过！</h3>
          <p v-if="!isLastClue">已解锁下一层线索</p>
          <p v-else>恭喜您完成所有线索！请确认找到宝物</p>
        </div>
      </el-card>
    </div>

    <div class="hunt-map" v-if="currentClue && currentClue.verifyType === 1">
      <el-card>
        <template #header>
          <span>目标位置</span>
        </template>
        <div id="hunt-map" class="map-container" ref="mapRef"></div>
      </el-card>
    </div>

    <div class="complete-section" v-if="isAllCluesVerified">
      <el-card shadow="hover">
        <template #header>
          <span class="complete-title">确认找到宝物</span>
        </template>

        <div class="complete-content">
          <div class="complete-notice">
            <el-alert
              title="重要提示"
              type="warning"
              :closable="false"
            >
              <template #default>
                请确认您已经找到实际的藏宝宝物，并遵守藏宝准则：
                <ul>
                  <li>• 在原位置重新隐藏宝物</li>
                  <li>• 不要破坏周围环境</li>
                  <li>• 欢迎在日志中分享您的寻宝经历</li>
                </ul>
              </template>
            </el-alert>
          </div>

          <el-form :model="completeForm" label-width="100px">
            <el-form-item label="找到状态">
              <el-radio-group v-model="completeForm.status">
                <el-radio :value="1">成功找到</el-radio>
                <el-radio :value="2">未找到</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="寻宝日志">
              <el-input
                v-model="completeForm.logContent"
                type="textarea"
                :rows="4"
                placeholder="分享您的寻宝经历（选填）"
                :maxlength="1000"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="评分">
              <el-rate
                v-model="completeForm.rating"
                :max="5"
                show-score
              />
            </el-form-item>
          </el-form>

          <div class="complete-actions">
            <el-button @click="showDNFReason" v-if="completeForm.status === 2">
              记录未找到原因
            </el-button>
            <el-button type="primary" @click="completeHunt" :loading="completing">
              完成寻宝
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <div class="action-bar">
      <el-button @click="abandonHunt" type="danger" plain>
        放弃寻宝
      </el-button>
    </div>

    <div class="dnf-dialog" v-if="showDNFReasonDialog">
      <el-dialog
        v-model="showDNFReasonDialog"
        title="记录未找到原因"
        width="90%"
      >
        <el-radio-group v-model="dnfReason">
          <el-radio :value="1">时间不够</el-radio>
          <el-radio :value="2">位置太难找</el-radio>
          <el-radio :value="3">宝物可能已被移走</el-radio>
          <el-radio :value="4">天气原因</el-radio>
          <el-radio :value="5">其他</el-radio>
        </el-radio-group>
        <el-input
          v-if="dnfReason === 5"
          v-model="dnfReasonText"
          type="textarea"
          :rows="2"
          placeholder="请描述原因"
          style="margin-top: 12px"
        />
        <template #footer>
          <el-button @click="showDNFReasonDialog = false">取消</el-button>
          <el-button type="primary" @click="submitDNFReason">确认</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useLocationStore } from '@/stores/location'
import {
  getHuntDetail,
  verifyClue,
  completeHunt as apiCompleteHunt,
  abandonHunt
} from '@/api/hunt'
import { getTreasureDetail } from '@/api/treasure'
import { loadMap, destroyMap, getCurrentPosition, calculateDistance, addGeofenceCircle } from '@/utils/map'
import { formatDistance, getDifficultyText } from '@/utils'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const locationStore = useLocationStore()

const huntId = computed(() => Number(route.params.id))
const treasure = ref<any>(null)
const huntInfo = ref<any>(null)
const currentLocation = ref<any>(null)
const checkingGPS = ref(false)
const submittingQR = ref(false)
const submittingAnswer = ref(false)
const completing = ref(false)
const refreshing = ref(false)

const qrCodeInput = ref('')
const answerInput = ref('')

const showDNFReasonDialog = ref(false)
const dnfReason = ref(1)
const dnfReasonText = ref('')

const completeForm = reactive({
  status: 1,
  logContent: '',
  rating: 5
})

const currentClue = computed(() => {
  if (!huntInfo.value?.clues) return null
  const unlockedClues = huntInfo.value.clues.filter((c: any) => c.isUnlocked)
  const activeClue = unlockedClues.find((c: any) => !c.isVerified)
  return activeClue || unlockedClues[unlockedClues.length - 1]
})

const isLastClue = computed(() => {
  if (!huntInfo.value?.clues || !currentClue.value) return false
  return currentClue.value.level === huntInfo.value.clues.length
})

const isAllCluesVerified = computed(() => {
  if (!huntInfo.value?.clues) return false
  return huntInfo.value.clues.every((c: any) => c.isVerified)
})

const distanceToClue = computed(() => {
  if (!currentClue.value || !currentLocation.value) return undefined
  if (currentClue.value.verifyType !== 1) return undefined
  return calculateDistance(
    currentLocation.value.longitude,
    currentLocation.value.latitude,
    currentClue.value.longitude,
    currentClue.value.latitude
  )
})

const isNearTarget = computed(() => {
  if (distanceToClue.value === undefined) return false
  const radius = currentClue.value?.radius || 30
  return distanceToClue.value <= radius
})

const getDifficultyTagType = (difficulty: number) => {
  const types: Record<number, string> = {
    1: 'success',
    2: 'success',
    3: 'warning',
    4: 'danger',
    5: 'danger'
  }
  return types[difficulty] || 'info'
}

const getVerifyTypeTag = (type: number) => {
  const tags: Record<number, string> = {
    1: 'primary',
    2: 'success',
    3: 'warning'
  }
  return tags[type] || 'info'
}

const getVerifyTypeText = (type: number) => {
  const texts: Record<number, string> = {
    1: 'GPS位置',
    2: '二维码',
    3: '密码/答案'
  }
  return texts[type] || '未知'
}

const formatCoordinate = (lat?: number, lng?: number) => {
  if (!lat || !lng) return '获取中...'
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`
}

const loadHuntDetail = async () => {
  try {
    const res = await getHuntDetail(huntId.value)
    huntInfo.value = res.data

    if (huntInfo.value.treasureId) {
      const treasureRes = await getTreasureDetail(huntInfo.value.treasureId)
      treasure.value = treasureRes.data
    }

    await refreshLocation()
    initHuntMap()
  } catch (error: any) {
    ElMessage.error(error.message || '加载寻宝信息失败')
    router.back()
  }
}

const refreshLocation = async () => {
  refreshing.value = true
  try {
    const position = await getCurrentPosition()
    currentLocation.value = position
    locationStore.setLocation(position.longitude, position.latitude, position.address)
  } catch (error: any) {
    console.error('定位失败:', error)
  } finally {
    refreshing.value = false
  }
}

const initHuntMap = async () => {
  if (!currentClue.value || currentClue.value.verifyType !== 1) return

  try {
    const map = await loadMap('hunt-map', {
      center: [currentClue.value.longitude, currentClue.value.latitude],
      zoom: 17
    })

    if (map && currentClue.value) {
      addGeofenceCircle(
        currentClue.value.longitude,
        currentClue.value.latitude,
        currentClue.value.radius || 30
      )
    }
  } catch (error) {
    console.error('初始化地图失败:', error)
  }
}

const checkGPS = async () => {
  if (!currentLocation.value) {
    ElMessage.warning('请先获取当前位置')
    return
  }

  checkingGPS.value = true
  try {
    await refreshLocation()

    const res = await verifyClue({
      huntId: huntId.value,
      clueId: currentClue.value!.id,
      verifyType: 1,
      latitude: currentLocation.value.latitude,
      longitude: currentLocation.value.longitude
    })

    if (res.data) {
      ElMessage.success('GPS验证通过！')
      loadHuntDetail()
    } else {
      ElMessage.warning('您还未到达目标位置，请继续靠近')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '验证失败')
  } finally {
    checkingGPS.value = false
  }
}

const submitQRCode = async () => {
  if (!qrCodeInput.value.trim()) {
    ElMessage.warning('请输入验证码')
    return
  }

  submittingQR.value = true
  try {
    const res = await verifyClue({
      huntId: huntId.value,
      clueId: currentClue.value!.id,
      verifyType: 2,
      qrCode: qrCodeInput.value.trim()
    })

    if (res.data) {
      ElMessage.success('二维码验证通过！')
      qrCodeInput.value = ''
      loadHuntDetail()
    } else {
      ElMessage.warning('验证码不正确')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '验证失败')
  } finally {
    submittingQR.value = false
  }
}

const submitAnswer = async () => {
  if (!answerInput.value.trim()) {
    ElMessage.warning('请输入答案')
    return
  }

  submittingAnswer.value = true
  try {
    const res = await verifyClue({
      huntId: huntId.value,
      clueId: currentClue.value!.id,
      verifyType: 3,
      answer: answerInput.value.trim()
    })

    if (res.data) {
      ElMessage.success('答案正确！')
      answerInput.value = ''
      loadHuntDetail()
    } else {
      ElMessage.warning('答案不正确')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '验证失败')
  } finally {
    submittingAnswer.value = false
  }
}

const showDNFReason = () => {
  showDNFReasonDialog.value = true
}

const submitDNFReason = () => {
  completeForm.status = 2
  showDNFReasonDialog.value = false
  ElMessage.success('已记录未找到原因')
}

const completeHunt = async () => {
  await ElMessageBox.confirm(
    completeForm.status === 1
      ? '确认已找到宝物并完成寻宝？'
      : '确认记录未找到并结束寻宝？',
    '完成寻宝',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )

  completing.value = true
  try {
    await apiCompleteHunt(huntId.value, {
      status: completeForm.status,
      logContent: completeForm.logContent,
      rating: completeForm.rating,
      dnfReason: completeForm.status === 2 ? dnfReason.value : undefined,
      dnfReasonText: completeForm.status === 2 && dnfReason.value === 5 ? dnfReasonText.value : undefined
    })

    ElMessage.success(completeForm.status === 1 ? '恭喜完成寻宝！' : '已记录未找到')
    router.push('/user/hunts')
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  } finally {
    completing.value = false
  }
}

const abandonHunt = async () => {
  await ElMessageBox.confirm(
    '确定要放弃本次寻宝吗？',
    '放弃寻宝',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )

  try {
    await abandonHunt(huntId.value)
    ElMessage.success('已放弃寻宝')
    router.push('/map')
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadHuntDetail()
})

onUnmounted(() => {
  destroyMap()
})
</script>

<style lang="scss" scoped>
.treasure-hunt-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 80px;
}

.hunt-header {
  background: #fff;
  border-bottom: 1px solid #eee;

  .header-content {
    display: flex;
    align-items: center;
    gap: 12px;

    .header-title {
      font-size: 16px;
      font-weight: 600;
    }
  }
}

.treasure-info-bar {
  background: #fff;
  padding: 16px;
  margin-bottom: 10px;

  .treasure-basic {
    display: flex;
    gap: 12px;

    .treasure-cover {
      width: 64px;
      height: 64px;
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

    .treasure-detail {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;

      .treasure-title {
        font-size: 16px;
        font-weight: 600;
        margin: 0 0 8px 0;
      }

      .treasure-meta {
        display: flex;
        align-items: center;
        gap: 8px;

        .distance {
          font-size: 13px;
          color: #409eff;
        }
      }
    }
  }
}

.clue-progress {
  background: #fff;
  padding: 16px;
  margin-bottom: 10px;

  .progress-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 12px;
    color: #303133;
  }

  .progress-steps {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 8px;

    .step-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;

      .step-icon {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #f5f7fa;
        color: #909399;
        font-size: 14px;
        margin-bottom: 4px;
        transition: all 0.3s;
      }

      .step-label {
        font-size: 12px;
        color: #909399;
      }

      &.completed .step-icon {
        background: #67c23a;
        color: #fff;
      }

      &.active .step-icon {
        background: #409eff;
        color: #fff;
        transform: scale(1.1);
      }

      &.active .step-label {
        color: #409eff;
        font-weight: 600;
      }
    }
  }
}

.current-clue-section {
  padding: 0 16px;
  margin-bottom: 10px;

  .clue-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .clue-title {
      font-weight: 600;
    }
  }

  .clue-content {
    font-size: 15px;
    line-height: 1.8;
    color: #303133;
    margin-bottom: 12px;
  }

  .clue-hint {
    display: flex;
    gap: 8px;
    padding: 12px;
    background: #fdf6ec;
    border-radius: 8px;
    color: #e6a23c;
    font-size: 14px;
  }

  .verify-section {
    h4 {
      font-size: 14px;
      font-weight: 600;
      margin: 0 0 12px 0;
    }

    .verify-info {
      background: #f5f7fa;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 12px;

      .info-item {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid #e4e7ed;

        &:last-child {
          border-bottom: none;
        }

        .info-label {
          color: #909399;
        }

        .info-value {
          color: #303133;

          &.near {
            color: #67c23a;
          }

          .status-success {
            margin-left: 8px;
            color: #67c23a;
          }

          .status-pending {
            margin-left: 8px;
            color: #e6a23c;
          }
        }
      }
    }

    .verify-actions {
      display: flex;
      gap: 12px;
    }

    .qrcode-verify {
      .qrcode-area {
        margin-bottom: 16px;

        .qrcode-placeholder {
          width: 180px;
          height: 180px;
          margin: 0 auto;
          border: 2px dashed #dcdfe6;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #909399;
          cursor: pointer;
          transition: all 0.3s;

          &:hover {
            border-color: #409eff;
            color: #409eff;
          }

          p {
            margin-top: 12px;
            font-size: 14px;
          }
        }
      }
    }

    .password-verify {
      .input-hint {
        font-size: 12px;
        color: #909399;
        margin-top: 8px;
      }
    }
  }

  .verify-success {
    text-align: center;
    padding: 24px;

    h3 {
      margin: 12px 0 8px 0;
      color: #67c23a;
    }

    p {
      color: #909399;
      font-size: 14px;
      margin: 0;
    }
  }
}

.hunt-map {
  padding: 0 16px;
  margin-bottom: 10px;

  .map-container {
    width: 100%;
    height: 250px;
    border-radius: 8px;
    overflow: hidden;
  }
}

.complete-section {
  padding: 0 16px;
  margin-bottom: 10px;

  .complete-title {
    font-weight: 600;
    color: #e6a23c;
  }

  .complete-notice {
    margin-bottom: 16px;
  }

  .complete-actions {
    display: flex;
    justify-content: space-between;
    margin-top: 16px;
  }
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 100;
}
</style>
