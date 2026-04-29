<template>
  <div class="create-treasure-page">
    <NavBar title="发布藏宝" show-back />

    <van-steps v-model:active="currentStep" active-color="#667eea">
      <van-step>基本信息</van-step>
      <van-step>地图选点</van-step>
      <van-step>设置线索</van-step>
    </van-steps>

    <div class="create-treasure-page__content">
      <div v-show="currentStep === 0" class="create-treasure-page__step">
        <div class="create-treasure-page__form-item">
          <label class="create-treasure-page__label">
            藏宝标题 <span class="create-treasure-page__required">*</span>
          </label>
          <van-field
            v-model="form.title"
            placeholder="请输入藏宝标题，吸引人眼球"
            maxlength="50"
            :show-word-limit="true"
          />
        </div>

        <div class="create-treasure-page__form-item">
          <label class="create-treasure-page__label">
            藏宝描述 <span class="create-treasure-page__required">*</span>
          </label>
          <textarea
            v-model="form.description"
            class="create-treasure-page__textarea"
            placeholder="详细描述这个藏宝的背景故事、位置特点等信息..."
            rows="4"
            maxlength="500"
          />
          <div class="create-treasure-page__word-limit">{{ form.description.length }}/500</div>
        </div>

        <div class="create-treasure-page__form-item">
          <label class="create-treasure-page__label">难度等级</label>
          <div class="create-treasure-page__difficulty-list">
            <div
              v-for="item in difficultyOptions"
              :key="item.value"
              class="create-treasure-page__difficulty-item"
              :class="{ active: form.difficulty === item.value }"
              @click="form.difficulty = item.value"
            >
              <span class="create-treasure-page__difficulty-icon">{{ item.icon }}</span>
              <span class="create-treasure-page__difficulty-name">{{ item.label }}</span>
              <span class="create-treasure-page__difficulty-desc">{{ item.desc }}</span>
            </div>
          </div>
        </div>

        <div class="create-treasure-page__form-item">
          <label class="create-treasure-page__label">宝物大小</label>
          <div class="create-treasure-page__size-list">
            <div
              v-for="item in sizeOptions"
              :key="item.value"
              class="create-treasure-page__size-item"
              :class="{ active: form.sizeType === item.value }"
              @click="form.sizeType = item.value"
            >
              <span class="create-treasure-page__size-icon">{{ item.icon }}</span>
              <span class="create-treasure-page__size-name">{{ item.label }}</span>
            </div>
          </div>
        </div>

        <div class="create-treasure-page__form-item">
          <label class="create-treasure-page__label">藏宝类型</label>
          <div class="create-treasure-page__type-list">
            <div
              v-for="item in typeOptions"
              :key="item.value"
              class="create-treasure-page__type-item"
              :class="{ active: form.treasureType === item.value }"
              @click="form.treasureType = item.value"
            >
              <span class="create-treasure-page__type-icon">{{ item.icon }}</span>
              <span class="create-treasure-page__type-name">{{ item.label }}</span>
            </div>
          </div>
        </div>

        <div class="create-treasure-page__form-item">
          <label class="create-treasure-page__label">藏宝图片</label>
          <div class="create-treasure-page__upload-area">
            <div
              v-for="(image, index) in form.images"
              :key="index"
              class="create-treasure-page__uploaded-image"
            >
              <img :src="image.imageUrl" class="create-treasure-page__image" />
              <div class="create-treasure-page__image-overlay" @click="removeImage(index)">
                <span class="create-treasure-page__remove-icon">✕</span>
              </div>
              <div class="create-treasure-page__image-type" v-if="image.imageType === 1">
                封面
              </div>
            </div>
            <div
              class="create-treasure-page__upload-btn"
              v-if="form.images.length < 9"
              @click="selectImage"
            >
              <span class="create-treasure-page__upload-icon">📷</span>
              <span class="create-treasure-page__upload-text">添加图片</span>
              <span class="create-treasure-page__upload-hint">{{ form.images.length }}/9</span>
            </div>
          </div>
          <p class="create-treasure-page__hint">建议上传实景照片，第一张将作为封面</p>
        </div>

        <div class="create-treasure-page__form-item">
          <label class="create-treasure-page__label">通用提示（可选）</label>
          <textarea
            v-model="form.hints"
            class="create-treasure-page__textarea"
            placeholder="给寻宝者一些通用的提示或建议，帮助他们更好地完成寻宝..."
            rows="3"
            maxlength="200"
          />
          <div class="create-treasure-page__word-limit">{{ form.hints.length }}/200</div>
        </div>
      </div>

      <div v-show="currentStep === 1" class="create-treasure-page__step">
        <div class="create-treasure-page__map-tips">
          <span class="create-treasure-page__tip-icon">📍</span>
          <span class="create-treasure-page__tip-text">
            请在地图上标记宝物的精确位置，系统将生成地理围栏
          </span>
        </div>

        <div class="create-treasure-page__map-container">
          <div id="create-map" class="create-treasure-page__map"></div>
          <div class="create-treasure-page__map-marker">
            <div class="create-treasure-page__marker-pin">
              <span class="create-treasure-page__marker-icon">📍</span>
            </div>
          </div>
        </div>

        <div class="create-treasure-page__location-info" v-if="form.address">
          <div class="create-treasure-page__location-header">
            <span class="create-treasure-page__location-icon">🏠</span>
            <span class="create-treasure-page__location-title">当前位置</span>
          </div>
          <p class="create-treasure-page__location-address">{{ form.address }}</p>
          <p class="create-treasure-page__location-coords">
            坐标: {{ form.latitude.toFixed(6) }}, {{ form.longitude.toFixed(6) }}
          </p>
        </div>

        <div class="create-treasure-page__form-item">
          <label class="create-treasure-page__label">地理围栏半径</label>
          <van-slider
            v-model="form.geofenceRadius"
            :min="10"
            :max="200"
            :step="10"
            active-color="#667eea"
          >
            <template #right>
              <span class="create-treasure-page__radius-value">{{ form.geofenceRadius }}米</span>
            </template>
          </van-slider>
          <p class="create-treasure-page__hint">
            寻宝者需要进入此半径范围内才能提交找到
          </p>
        </div>

        <div class="create-treasure-page__map-actions">
          <button class="create-treasure-page__map-btn" @click="locateToCurrent">
            <span class="create-treasure-page__map-btn-icon">📍</span>
            当前位置
          </button>
          <button class="create-treasure-page__map-btn" @click="showSearchInput = true">
            <span class="create-treasure-page__map-btn-icon">🔍</span>
            搜索地点
          </button>
        </div>
      </div>

      <div v-show="currentStep === 2" class="create-treasure-page__step">
        <div class="create-treasure-page__clues-tips">
          <span class="create-treasure-page__tip-icon">🔍</span>
          <span class="create-treasure-page__tip-text">
            添加多级线索，引导寻宝者逐步接近目标。可设置GPS解锁或直接解锁
          </span>
        </div>

        <div class="create-treasure-page__clue-list">
          <div
            v-for="(clue, index) in form.clues"
            :key="index"
            class="create-treasure-page__clue-card"
          >
            <div class="create-treasure-page__clue-header">
              <span class="create-treasure-page__clue-number">线索 {{ index + 1 }}</span>
              <span
                class="create-treasure-page__clue-delete"
                @click="removeClue(index)"
                v-if="form.clues.length > 1"
              >
                删除
              </span>
            </div>

            <div class="create-treasure-page__clue-field">
              <label class="create-treasure-page__clue-label">线索类型</label>
              <van-picker
                :columns="clueTypeOptions"
                v-model:show="clue.showPickerType"
                @confirm="(v: { text: string; value: number }) => { clue.clueType = v.value }"
              >
                <van-field
                  v-model="clue.clueTypeText"
                  readonly
                  label="线索类型"
                  placeholder="选择类型"
                  @click="clue.showPickerType = true"
                />
              </van-picker>
            </div>

            <div class="create-treasure-page__clue-field">
              <label class="create-treasure-page__clue-label">
                线索内容 <span class="create-treasure-page__required">*</span>
              </label>
              <textarea
                v-model="clue.content"
                class="create-treasure-page__clue-textarea"
                placeholder="输入线索内容..."
                rows="3"
                maxlength="300"
              />
            </div>

            <div class="create-treasure-page__clue-field">
              <label class="create-treasure-page__clue-label">线索提示（可选）</label>
              <textarea
                v-model="clue.hint"
                class="create-treasure-page__clue-textarea"
                placeholder="额外的提示信息..."
                rows="2"
                maxlength="150"
              />
            </div>

            <div class="create-treasure-page__clue-field">
              <label class="create-treasure-page__clue-label">解锁方式</label>
              <div class="create-treasure-page__unlock-options">
                <div
                  class="create-treasure-page__unlock-option"
                  :class="{ active: clue.unlockType === 0 }"
                  @click="clue.unlockType = 0"
                >
                  <span class="create-treasure-page__unlock-icon">🔓</span>
                  <span class="create-treasure-page__unlock-text">直接解锁</span>
                </div>
                <div
                  class="create-treasure-page__unlock-option"
                  :class="{ active: clue.unlockType === 1 }"
                  @click="clue.unlockType = 1"
                >
                  <span class="create-treasure-page__unlock-icon">📍</span>
                  <span class="create-treasure-page__unlock-text">GPS解锁</span>
                </div>
              </div>
            </div>

            <div v-if="clue.unlockType === 1" class="create-treasure-page__clue-field">
              <label class="create-treasure-page__clue-label">解锁位置</label>
              <div class="create-treasure-page__location-select" @click="selectClueLocation(clue, index)">
                <span v-if="clue.unlockLatitude" class="create-treasure-page__location-text">
                  已设置: {{ clue.unlockLatitude?.toFixed(4) }}, {{ clue.unlockLongitude?.toFixed(4) }}
                </span>
                <span v-else class="create-treasure-page__location-placeholder">
                  点击选择解锁位置
                </span>
              </div>
            </div>
          </div>
        </div>

        <button class="create-treasure-page__add-clue" @click="addClue">
          <span class="create-treasure-page__add-icon">➕</span>
          添加线索
        </button>

        <div class="create-treasure-page__final-tips">
          <div class="create-treasure-page__tip-item">
            <span class="create-treasure-page__tip-icon">ℹ️</span>
            <span class="create-treasure-page__tip-text">
              发布后需要管理员审核通过才能显示在地图上
            </span>
          </div>
          <div class="create-treasure-page__tip-item">
            <span class="create-treasure-page__tip-icon">⭐</span>
            <span class="create-treasure-page__tip-text">
              优质的藏宝描述和线索将获得更多关注和积分奖励
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="create-treasure-page__footer">
      <button
        v-if="currentStep > 0"
        class="create-treasure-page__footer-btn create-treasure-page__footer-btn--secondary"
        @click="prevStep"
      >
        上一步
      </button>
      <button
        v-if="currentStep < 2"
        class="create-treasure-page__footer-btn create-treasure-page__footer-btn--primary"
        :disabled="!canGoNext"
        @click="nextStep"
      >
        下一步
      </button>
      <button
        v-if="currentStep === 2"
        class="create-treasure-page__footer-btn create-treasure-page__footer-btn--primary"
        :disabled="submitting"
        @click="submitTreasure"
      >
        {{ submitting ? '提交中...' : '发布藏宝' }}
      </button>
    </div>

    <van-popup v-model:show="showSearchInput" position="bottom" round>
      <div class="search-location-popup">
        <div class="search-location-popup__header">
          <div class="search-location-popup__search-bar">
            <span class="search-location-popup__icon">🔍</span>
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="搜索地点名称"
              class="search-location-popup__input"
              @keyup.enter="searchLocation"
            />
          </div>
          <span class="search-location-popup__cancel" @click="showSearchInput = false">取消</span>
        </div>
        <div class="search-location-popup__results">
          <div v-if="searchingLocation" class="search-location-popup__loading">
            <Loading />
          </div>
          <div v-else-if="searchResults.length > 0">
            <div
              v-for="(result, index) in searchResults"
              :key="index"
              class="search-location-popup__result"
              @click="selectSearchResult(result)"
            >
              <span class="search-location-popup__result-icon">📍</span>
              <div class="search-location-popup__result-info">
                <span class="search-location-popup__result-name">{{ result.name }}</span>
                <span class="search-location-popup__result-address">{{ result.address }}</span>
              </div>
            </div>
          </div>
          <div v-else-if="searchKeyword">
            <Empty icon="🔍" text="未找到相关地点" />
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createTreasure } from '@/api/treasure'
import NavBar from '@/components/NavBar.vue'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'
import { loadMap, createMap, getMapInstance, getCurrentLocation, geocode, searchPOI } from '@/utils/map'

const router = useRouter()

let mapInstance: any = null
let selectingClueIndex: number | null = null

const currentStep = ref(0)
const submitting = ref(false)
const showSearchInput = ref(false)
const searchKeyword = ref('')
const searchingLocation = ref(false)
const searchResults = ref<any[]>([])

const difficultyOptions = [
  { value: 1, label: '简单', icon: '😊', desc: '适合新手' },
  { value: 2, label: '普通', icon: '🙂', desc: '需要一点耐心' },
  { value: 3, label: '中等', icon: '🤔', desc: '有一定挑战' },
  { value: 4, label: '困难', icon: '😤', desc: '需要仔细寻找' },
  { value: 5, label: '专家', icon: '🔥', desc: '极具挑战性' }
]

const sizeOptions = [
  { value: 1, label: '微型', icon: '🔹' },
  { value: 2, label: '小型', icon: '🔵' },
  { value: 3, label: '普通', icon: '🔷' },
  { value: 4, label: '大型', icon: '⭕' }
]

const typeOptions = [
  { value: 1, label: '传统', icon: '📦' },
  { value: 2, label: '多阶段', icon: '🔗' },
  { value: 3, label: '谜题', icon: '🧩' },
  { value: 4, label: '虚拟', icon: '🌐' },
  { value: 5, label: '活动', icon: '🎉' }
]

const clueTypeOptions = [
  { text: '文本', value: 1 },
  { text: '图片', value: 2 },
  { text: '坐标', value: 3 },
  { text: '谜题', value: 4 },
  { text: '语音', value: 5 }
]

const form = reactive({
  title: '',
  description: '',
  difficulty: 2,
  sizeType: 3,
  treasureType: 1,
  images: [] as any[],
  hints: '',
  latitude: 0,
  longitude: 0,
  address: '',
  geofenceRadius: 50,
  clues: [
    {
      clueType: 1,
      clueTypeText: '文本',
      content: '',
      hint: '',
      unlockType: 0,
      unlockLatitude: null as number | null,
      unlockLongitude: null as number | null,
      showPickerType: false
    }
  ]
})

const canGoNext = computed(() => {
  switch (currentStep.value) {
    case 0:
      return form.title.trim().length > 0 && form.description.trim().length > 0
    case 1:
      return form.latitude !== 0 && form.longitude !== 0
    default:
      return true
  }
})

const initMap = async () => {
  try {
    await loadMap()
    mapInstance = await createMap('create-map', {
      zoom: 15,
      center: [116.397428, 39.90923]
    })

    mapInstance.on('moveend', async () => {
      const center = mapInstance.getCenter()
      form.latitude = center.lat
      form.longitude = center.lng

      try {
        const result = await geocode(center.lng, center.lat)
        form.address = result.address
      } catch (e) {
        console.error('逆地理编码失败:', e)
      }
    })

    locateToCurrent()
  } catch (error) {
    console.error('地图初始化失败:', error)
  }
}

const locateToCurrent = async () => {
  try {
    const location = await getCurrentLocation()
    if (mapInstance) {
      mapInstance.setCenter([location.longitude, location.latitude])
      mapInstance.setZoom(17)
    }
  } catch (error) {
    console.error('定位失败:', error)
  }
}

const searchLocation = async () => {
  if (!searchKeyword.value.trim()) return

  searchingLocation.value = true
  try {
    const results = await searchPOI(searchKeyword.value)
    searchResults.value = results
  } catch (error) {
    console.error('搜索失败:', error)
    searchResults.value = []
  } finally {
    searchingLocation.value = false
  }
}

const selectSearchResult = (result: any) => {
  if (selectingClueIndex !== null && form.clues[selectingClueIndex]) {
    const clue = form.clues[selectingClueIndex]
    clue.unlockLatitude = result.latitude
    clue.unlockLongitude = result.longitude
    selectingClueIndex = null
  } else {
    form.latitude = result.latitude
    form.longitude = result.longitude
    form.address = result.address
    if (mapInstance) {
      mapInstance.setCenter([result.longitude, result.latitude])
      mapInstance.setZoom(17)
    }
  }
  showSearchInput.value = false
}

const selectClueLocation = (clue: any, index: number) => {
  selectingClueIndex = index
  showSearchInput.value = true
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const nextStep = () => {
  if (currentStep.value === 0 && !canGoNext.value) {
    ElMessage.warning('请填写标题和描述')
    return
  }
  if (currentStep.value === 1 && !canGoNext.value) {
    ElMessage.warning('请先在地图上选择位置')
    return
  }
  if (currentStep.value < 2) {
    currentStep.value++
  }
}

const addClue = () => {
  if (form.clues.length >= 10) {
    ElMessage.warning('最多添加10条线索')
    return
  }
  form.clues.push({
    clueType: 1,
    clueTypeText: '文本',
    content: '',
    hint: '',
    unlockType: 0,
    unlockLatitude: null,
    unlockLongitude: null,
    showPickerType: false
  })
}

const removeClue = (index: number) => {
  form.clues.splice(index, 1)
}

const selectImage = () => {
  ElMessage.info('图片上传功能需配合后端实现')
}

const removeImage = (index: number) => {
  form.images.splice(index, 1)
}

const submitTreasure = async () => {
  const validClues = form.clues.filter((c) => c.content.trim().length > 0)
  if (validClues.length === 0) {
    ElMessage.warning('请至少添加一条有效线索')
    return
  }

  submitting.value = true
  try {
    await createTreasure({
      title: form.title,
      description: form.description,
      difficulty: form.difficulty,
      sizeType: form.sizeType,
      treasureType: form.treasureType,
      hints: form.hints,
      latitude: form.latitude,
      longitude: form.longitude,
      address: form.address,
      geofenceRadius: form.geofenceRadius,
      clues: validClues.map((c) => ({
        clueType: c.clueType,
        content: c.content,
        hint: c.hint,
        unlockType: c.unlockType,
        unlockLatitude: c.unlockLatitude,
        unlockLongitude: c.unlockLongitude
      }))
    })
    ElMessage.success('发布成功，等待审核')
    router.push('/home')
  } catch (error) {
    console.error('发布失败:', error)
  } finally {
    submitting.value = false
  }
}

watch(() => currentStep.value, (val) => {
  if (val === 1) {
    setTimeout(() => {
      if (mapInstance) {
        mapInstance.resize()
      }
    }, 100)
  }
})

onMounted(() => {
  initMap()
})
</script>

<style scoped lang="scss">
.create-treasure-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 70px;

  .van-steps {
    background: #fff;
    padding: 16px;
  }

  &__content {
    padding: 12px;
  }

  &__step {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__form-item {
    background: #fff;
    border-radius: 12px;
    padding: 16px;
  }

  &__label {
    display: block;
    font-size: 15px;
    font-weight: 500;
    color: #333;
    margin-bottom: 12px;
  }

  &__required {
    color: #f56c6c;
  }

  &__textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    line-height: 1.6;
    resize: none;
    outline: none;
    font-family: inherit;

    &:focus {
      border-color: #667eea;
    }
  }

  &__word-limit {
    text-align: right;
    font-size: 12px;
    color: #999;
    margin-top: 4px;
  }

  &__difficulty-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  &__difficulty-item {
    flex: 1;
    min-width: 100px;
    padding: 12px 8px;
    background: #f9f9f9;
    border-radius: 8px;
    text-align: center;
    cursor: pointer;
    border: 2px solid transparent;
    transition: all 0.2s;

    &.active {
      border-color: #667eea;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    }
  }

  &__difficulty-icon {
    font-size: 24px;
    display: block;
    margin-bottom: 4px;
  }

  &__difficulty-name {
    font-size: 14px;
    font-weight: 500;
    color: #333;
    display: block;
  }

  &__difficulty-desc {
    font-size: 11px;
    color: #999;
    display: block;
    margin-top: 2px;
  }

  &__size-list,
  &__type-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  &__size-item,
  &__type-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 70px;
    height: 70px;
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

  &__size-icon,
  &__type-icon {
    font-size: 24px;
    margin-bottom: 4px;
  }

  &__size-name,
  &__type-name {
    font-size: 12px;
    color: #333;
  }

  &__upload-area {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  &__uploaded-image {
    width: 80px;
    height: 80px;
    position: relative;
    border-radius: 8px;
    overflow: hidden;
  }

  &__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__image-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.2s;

    &:hover {
      opacity: 1;
    }
  }

  &__remove-icon {
    font-size: 20px;
    color: #fff;
  }

  &__image-type {
    position: absolute;
    top: 4px;
    left: 4px;
    padding: 2px 6px;
    background: rgba(102, 126, 234, 0.9);
    color: #fff;
    font-size: 10px;
    border-radius: 4px;
  }

  &__upload-btn {
    width: 80px;
    height: 80px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #f9f9f9;
    border: 1px dashed #e0e0e0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;

    &:active {
      transform: scale(0.95);
    }
  }

  &__upload-icon {
    font-size: 24px;
    margin-bottom: 4px;
  }

  &__upload-text {
    font-size: 12px;
    color: #666;
  }

  &__upload-hint {
    font-size: 11px;
    color: #999;
  }

  &__hint {
    font-size: 12px;
    color: #999;
    margin-top: 8px;
    line-height: 1.5;
  }

  &__map-tips,
  &__clues-tips {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 12px;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    border-radius: 8px;
    border-left: 3px solid #667eea;
  }

  &__tip-icon {
    font-size: 18px;
    flex-shrink: 0;
  }

  &__tip-text {
    font-size: 13px;
    color: #666;
    line-height: 1.5;
  }

  &__map-container {
    height: 260px;
    border-radius: 12px;
    overflow: hidden;
    position: relative;
  }

  &__map {
    width: 100%;
    height: 100%;
  }

  &__map-marker {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
    z-index: 10;
  }

  &__marker-pin {
    width: 48px;
    height: 48px;
    background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
    border-radius: 50% 50% 50% 10%;
    transform: rotate(-45deg);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }

  &__marker-icon {
    transform: rotate(45deg);
    font-size: 24px;
  }

  &__location-info {
    background: #fff;
    border-radius: 12px;
    padding: 16px;
  }

  &__location-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  &__location-icon {
    font-size: 18px;
  }

  &__location-title {
    font-size: 14px;
    font-weight: 500;
    color: #333;
  }

  &__location-address {
    font-size: 14px;
    color: #333;
    margin: 0 0 4px 0;
    line-height: 1.5;
  }

  &__location-coords {
    font-size: 12px;
    color: #999;
    margin: 0;
  }

  &__radius-value {
    font-size: 14px;
    font-weight: 500;
    color: #667eea;
    min-width: 50px;
    text-align: center;
  }

  &__map-actions {
    display: flex;
    gap: 12px;
  }

  &__map-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 44px;
    background: #fff;
    border: 1px solid #e0e0e0;
    border-radius: 22px;
    font-size: 14px;
    color: #333;
    cursor: pointer;
    transition: all 0.2s;

    &:active {
      transform: scale(0.98);
    }
  }

  &__map-btn-icon {
    font-size: 16px;
  }

  &__clue-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__clue-card {
    background: #fff;
    border-radius: 12px;
    padding: 16px;
  }

  &__clue-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #f0f0f0;
  }

  &__clue-number {
    font-size: 15px;
    font-weight: 600;
    color: #333;
  }

  &__clue-delete {
    font-size: 13px;
    color: #f56c6c;
    cursor: pointer;
  }

  &__clue-field {
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  &__clue-label {
    display: block;
    font-size: 14px;
    color: #666;
    margin-bottom: 8px;
  }

  &__clue-textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    line-height: 1.6;
    resize: none;
    outline: none;
    font-family: inherit;

    &:focus {
      border-color: #667eea;
    }
  }

  &__unlock-options {
    display: flex;
    gap: 12px;
  }

  &__unlock-option {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 16px 12px;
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

  &__unlock-icon {
    font-size: 28px;
  }

  &__unlock-text {
    font-size: 13px;
    color: #333;
  }

  &__location-select {
    width: 100%;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
    font-size: 13px;
    color: #666;
    cursor: pointer;
    border: 1px dashed #e0e0e0;
    text-align: center;
  }

  &__location-text {
    color: #667eea;
  }

  &__location-placeholder {
    color: #999;
  }

  &__add-clue {
    width: 100%;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: #fff;
    border: 1px dashed #667eea;
    border-radius: 12px;
    font-size: 14px;
    color: #667eea;
    cursor: pointer;
    transition: all 0.2s;

    &:active {
      transform: scale(0.98);
    }
  }

  &__add-icon {
    font-size: 16px;
  }

  &__final-tips {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__tip-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 12px;
    background: #fff7e6;
    border-radius: 8px;
  }

  &__footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #fff;
    padding: 12px 16px;
    padding-bottom: calc(12px + env(safe-area-inset-bottom));
    display: flex;
    gap: 12px;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
    z-index: 100;
  }

  &__footer-btn {
    flex: 1;
    height: 48px;
    border: none;
    border-radius: 24px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;

    &:active {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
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
}

.search-location-popup {
  min-height: 60vh;
  display: flex;
  flex-direction: column;

  &__header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-bottom: 1px solid #f0f0f0;
  }

  &__search-bar {
    flex: 1;
    display: flex;
    align-items: center;
    background: #f5f5f5;
    border-radius: 20px;
    padding: 8px 16px;
  }

  &__icon {
    font-size: 16px;
    margin-right: 8px;
  }

  &__input {
    flex: 1;
    border: none;
    outline: none;
    font-size: 14px;
    background: transparent;

    &::placeholder {
      color: #bbb;
    }
  }

  &__cancel {
    font-size: 14px;
    color: #666;
    cursor: pointer;
    flex-shrink: 0;
  }

  &__results {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
  }

  &__loading {
    padding: 40px 0;
  }

  &__result {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-bottom: 1px solid #f0f0f0;
    cursor: pointer;

    &:active {
      background: #f9f9f9;
    }
  }

  &__result-icon {
    font-size: 20px;
  }

  &__result-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__result-name {
    font-size: 14px;
    font-weight: 500;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__result-address {
    font-size: 12px;
    color: #999;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
