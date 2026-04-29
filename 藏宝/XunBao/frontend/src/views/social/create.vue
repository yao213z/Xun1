<template>
  <div class="create-post-page">
    <div class="create-post-page__header">
      <div class="create-post-page__back" @click="router.back()">
        <span class="create-post-page__back-icon">←</span>
      </div>
      <div class="create-post-page__title">发布帖子</div>
      <button
        class="create-post-page__publish-btn"
        :disabled="!canPublish || submitting"
        @click="submitPost"
      >
        {{ submitting ? '发布中...' : '发布' }}
      </button>
    </div>

    <div class="create-post-page__content">
      <div class="create-post-page__form-item">
        <textarea
          v-model="form.title"
          class="create-post-page__title-input"
          placeholder="请输入标题，让更多人看到你的帖子"
          maxlength="50"
        />
        <div class="create-post-page__word-limit">{{ form.title.length }}/50</div>
      </div>

      <div class="create-post-page__form-item">
        <textarea
          v-model="form.content"
          class="create-post-page__content-input"
          placeholder="分享你的故事、经验、感想..."
          maxlength="1000"
          rows="8"
        />
        <div class="create-post-page__word-limit">{{ form.content.length }}/1000</div>
      </div>

      <div class="create-post-page__form-item">
        <div class="create-post-page__section-header">
          <span class="create-post-page__section-title">添加图片</span>
          <span class="create-post-page__section-hint">最多9张</span>
        </div>
        <div class="create-post-page__upload-area">
          <div
            v-for="(image, index) in form.images"
            :key="index"
            class="create-post-page__uploaded-image"
          >
            <img :src="image" class="create-post-page__image" />
            <div class="create-post-page__image-overlay" @click="removeImage(index)">
              <span class="create-post-page__remove-icon">✕</span>
            </div>
          </div>
          <div
            class="create-post-page__upload-btn"
            v-if="form.images.length < 9"
            @click="selectImage"
          >
            <span class="create-post-page__upload-icon">📷</span>
            <span class="create-post-page__upload-text">添加图片</span>
          </div>
        </div>
        <p class="create-post-page__hint">支持JPG、PNG格式，单张不超过10MB</p>
      </div>

      <div class="create-post-page__form-item">
        <div class="create-post-page__section-header">
          <span class="create-post-page__section-title">关联藏宝</span>
          <span class="create-post-page__section-hint">可选</span>
        </div>
        <div
          v-if="!form.treasureId"
          class="create-post-page__treasure-select"
          @click="showTreasurePicker = true"
        >
          <span class="create-post-page__treasure-icon">📍</span>
          <span class="create-post-page__treasure-placeholder">
            选择关联的藏宝（可选）
          </span>
          <span class="create-post-page__treasure-arrow">›</span>
        </div>
        <div
          v-else
          class="create-post-page__treasure-selected"
          @click="showTreasurePicker = true"
        >
          <div class="create-post-page__treasure-icon">📍</div>
          <div class="create-post-page__treasure-info">
            <span class="create-post-page__treasure-name">
              {{ selectedTreasure?.title }}
            </span>
            <span class="create-post-page__treasure-tag">
              {{ getDifficultyText(selectedTreasure?.difficulty || 2) }}
            </span>
          </div>
          <div
            class="create-post-page__treasure-remove"
            @click.stop="clearTreasure"
          >
            ✕
          </div>
        </div>
      </div>

      <div class="create-post-page__form-item">
        <div class="create-post-page__section-header">
          <span class="create-post-page__section-title">谁可以看</span>
        </div>
        <div class="create-post-page__visibility-list">
          <div
            v-for="item in visibilityOptions"
            :key="item.value"
            class="create-post-page__visibility-item"
            :class="{ active: form.visibility === item.value }"
            @click="form.visibility = item.value"
          >
            <span class="create-post-page__visibility-icon">{{ item.icon }}</span>
            <div class="create-post-page__visibility-info">
              <span class="create-post-page__visibility-name">{{ item.label }}</span>
              <span class="create-post-page__visibility-desc">{{ item.desc }}</span>
            </div>
            <span class="create-post-page__visibility-check" v-if="form.visibility === item.value">
              ✓
            </span>
          </div>
        </div>
      </div>
    </div>

    <van-popup
      v-model:show="showTreasurePicker"
      position="bottom"
      round
      :style="{ height: '60%' }"
    >
      <div class="treasure-picker">
        <div class="treasure-picker__header">
          <span class="treasure-picker__title">选择藏宝</span>
          <span class="treasure-picker__close" @click="showTreasurePicker = false">
            ✕
          </span>
        </div>

        <div class="treasure-picker__search">
          <div class="treasure-picker__search-bar">
            <span class="treasure-picker__search-icon">🔍</span>
            <input
              v-model="treasureSearch"
              type="text"
              placeholder="搜索藏宝名称"
              class="treasure-picker__search-input"
              @keyup.enter="searchTreasures"
            />
          </div>
        </div>

        <div class="treasure-picker__content">
          <div v-if="loadingTreasures" class="treasure-picker__loading">
            <Loading />
          </div>

          <div v-else-if="treasures.length === 0" class="treasure-picker__empty">
            <Empty icon="🗺️" text="暂无可选的藏宝" />
          </div>

          <div v-else class="treasure-picker__list">
            <div
              v-for="treasure in treasures"
              :key="treasure.id"
              class="treasure-picker__item"
              :class="{ selected: form.treasureId === treasure.id }"
              @click="selectTreasure(treasure)"
            >
              <div class="treasure-picker__item-image" v-if="treasure.coverImage">
                <img :src="treasure.coverImage" />
              </div>
              <div
                v-else
                class="treasure-picker__item-image treasure-picker__item-image--placeholder"
              >
                <span>📍</span>
              </div>
              <div class="treasure-picker__item-info">
                <span class="treasure-picker__item-title">
                  {{ treasure.title }}
                </span>
                <div class="treasure-picker__item-tags">
                  <span class="treasure-picker__item-tag">
                    {{ getDifficultyText(treasure.difficulty) }}
                  </span>
                  <span class="treasure-picker__item-tag">
                    {{ treasure.address || '未知位置' }}
                  </span>
                </div>
              </div>
              <span class="treasure-picker__item-check" v-if="form.treasureId === treasure.id">
                ✓
              </span>
            </div>
          </div>
        </div>

        <div class="treasure-picker__footer">
          <button class="treasure-picker__btn" @click="confirmTreasure">
            确定
          </button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createSocialPost } from '@/api/social'
import { getUserTreasures, TreasureSimpleVO } from '@/api/user'
import { getDifficultyText } from '@/utils/format'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'

const router = useRouter()

const submitting = ref(false)
const showTreasurePicker = ref(false)
const loadingTreasures = ref(false)
const treasureSearch = ref('')
const treasures = ref<TreasureSimpleVO[]>([])
const selectedTreasure = ref<TreasureSimpleVO | null>(null)

const visibilityOptions = [
  { value: 1, label: '所有人可见', icon: '🌐', desc: '所有用户都可以看到' },
  { value: 2, label: '仅关注者可见', icon: '👥', desc: '只有关注你的人可以看到' },
  { value: 3, label: '仅自己可见', icon: '🔒', desc: '只有你自己可以看到' }
]

const form = reactive({
  title: '',
  content: '',
  images: [] as string[],
  treasureId: null as number | null,
  visibility: 1
})

const canPublish = computed(() => {
  return form.title.trim().length > 0 && form.content.trim().length > 0
})

const loadTreasures = async () => {
  loadingTreasures.value = true
  try {
    const res = await getUserTreasures(0, { pageNum: 1, pageSize: 50 })
    treasures.value = res.data.list
  } catch (error) {
    console.error('加载藏宝失败:', error)
  } finally {
    loadingTreasures.value = false
  }
}

const searchTreasures = async () => {
  if (!treasureSearch.value.trim()) {
    loadTreasures()
    return
  }

  loadingTreasures.value = true
  try {
    const res = await getUserTreasures(0, {
      pageNum: 1,
      pageSize: 50,
      keyword: treasureSearch.value
    })
    treasures.value = res.data.list
  } catch (error) {
    console.error('搜索失败:', error)
  } finally {
    loadingTreasures.value = false
  }
}

const selectTreasure = (treasure: TreasureSimpleVO) => {
  form.treasureId = treasure.id
  selectedTreasure.value = treasure
}

const clearTreasure = () => {
  form.treasureId = null
  selectedTreasure.value = null
}

const confirmTreasure = () => {
  showTreasurePicker.value = false
}

const selectImage = () => {
  ElMessage.info('图片上传功能需配合后端实现')
}

const removeImage = (index: number) => {
  form.images.splice(index, 1)
}

const submitPost = async () => {
  if (!canPublish.value) {
    ElMessage.warning('请填写标题和内容')
    return
  }

  submitting.value = true
  try {
    await createSocialPost({
      title: form.title.trim(),
      content: form.content.trim(),
      images: form.images,
      treasureId: form.treasureId,
      visibility: form.visibility
    })
    ElMessage.success('发布成功')
    router.push('/social')
  } catch (error) {
    console.error('发布失败:', error)
  } finally {
    submitting.value = false
  }
}

watch(showTreasurePicker, (val) => {
  if (val) {
    loadTreasures()
  }
})

onMounted(() => {
  loadTreasures()
})
</script>

<style scoped lang="scss">
.create-post-page {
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
    z-index: 10;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  }

  &__back {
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

  &__title {
    font-size: 17px;
    font-weight: 600;
    color: #333;
  }

  &__publish-btn {
    padding: 8px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  &__content {
    flex: 1;
    padding: 12px;
  }

  &__form-item {
    background: #fff;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 12px;
  }

  &__title-input {
    width: 100%;
    font-size: 18px;
    font-weight: 600;
    color: #333;
    border: none;
    outline: none;
    resize: none;
    font-family: inherit;

    &::placeholder {
      color: #bbb;
      font-weight: 400;
    }
  }

  &__content-input {
    width: 100%;
    font-size: 15px;
    color: #333;
    border: none;
    outline: none;
    resize: none;
    font-family: inherit;

    &::placeholder {
      color: #bbb;
    }
  }

  &__word-limit {
    text-align: right;
    font-size: 12px;
    color: #999;
    margin-top: 8px;
  }

  &__section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  &__section-title {
    font-size: 15px;
    font-weight: 500;
    color: #333;
  }

  &__section-hint {
    font-size: 12px;
    color: #999;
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
  }

  &__remove-icon {
    font-size: 20px;
    color: #fff;
  }

  &__upload-btn {
    width: 80px;
    height: 80px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    background: #f9f9f9;
    border: 1px dashed #e0e0e0;
    border-radius: 8px;
    cursor: pointer;

    &:active {
      transform: scale(0.95);
    }
  }

  &__upload-icon {
    font-size: 24px;
  }

  &__upload-text {
    font-size: 12px;
    color: #999;
  }

  &__hint {
    font-size: 12px;
    color: #999;
    margin: 8px 0 0 0;
  }

  &__treasure-select {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
    cursor: pointer;
    border: 1px dashed #e0e0e0;
  }

  &__treasure-icon {
    font-size: 20px;
  }

  &__treasure-placeholder {
    flex: 1;
    font-size: 14px;
    color: #999;
    margin-left: 10px;
  }

  &__treasure-arrow {
    color: #ccc;
    font-size: 18px;
  }

  &__treasure-selected {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    border-radius: 8px;
    cursor: pointer;
    border: 1px solid rgba(102, 126, 234, 0.3);
  }

  &__treasure-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__treasure-name {
    font-size: 14px;
    font-weight: 500;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__treasure-tag {
    font-size: 11px;
    padding: 2px 8px;
    background: #e8f4ff;
    color: #409eff;
    border-radius: 4px;
    align-self: flex-start;
  }

  &__treasure-remove {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.1);
    border-radius: 50%;
    font-size: 14px;
    color: #666;
    cursor: pointer;
  }

  &__visibility-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__visibility-item {
    display: flex;
    align-items: center;
    gap: 12px;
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

  &__visibility-icon {
    font-size: 24px;
  }

  &__visibility-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__visibility-name {
    font-size: 14px;
    font-weight: 500;
    color: #333;
  }

  &__visibility-desc {
    font-size: 12px;
    color: #999;
  }

  &__visibility-check {
    color: #667eea;
    font-size: 18px;
    font-weight: 500;
  }
}

.treasure-picker {
  height: 100%;
  display: flex;
  flex-direction: column;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 50px;
    padding: 0 16px;
    border-bottom: 1px solid #f0f0f0;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }

  &__close {
    font-size: 20px;
    color: #999;
    cursor: pointer;
  }

  &__search {
    padding: 12px 16px;
    border-bottom: 1px solid #f0f0f0;
  }

  &__search-bar {
    display: flex;
    align-items: center;
    background: #f5f5f5;
    border-radius: 20px;
    padding: 8px 16px;
  }

  &__search-icon {
    font-size: 16px;
    margin-right: 8px;
  }

  &__search-input {
    flex: 1;
    border: none;
    outline: none;
    font-size: 14px;
    background: transparent;

    &::placeholder {
      color: #bbb;
    }
  }

  &__content {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
  }

  &__loading,
  &__empty {
    padding: 40px 0;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
    cursor: pointer;
    border: 2px solid transparent;

    &.selected {
      border-color: #667eea;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    }
  }

  &__item-image {
    width: 56px;
    height: 56px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-size: 24px;
    }
  }

  &__item-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__item-title {
    font-size: 14px;
    font-weight: 500;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__item-tags {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  &__item-tag {
    font-size: 11px;
    padding: 2px 6px;
    background: #f0f0f0;
    color: #666;
    border-radius: 4px;
    max-width: 120px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__item-check {
    color: #667eea;
    font-size: 18px;
    font-weight: 500;
  }

  &__footer {
    padding: 12px 16px;
    padding-bottom: calc(12px + env(safe-area-inset-bottom));
    border-top: 1px solid #f0f0f0;
  }

  &__btn {
    width: 100%;
    height: 44px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 22px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
  }
}
</style>
