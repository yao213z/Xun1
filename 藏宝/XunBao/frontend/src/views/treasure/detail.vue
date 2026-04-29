<template>
  <div class="treasure-detail-page">
    <NavBar title="藏宝详情" show-back />

    <div class="treasure-detail-page__content" v-if="loading">
      <Loading />
    </div>

    <div class="treasure-detail-page__content" v-else-if="!treasure">
      <Empty icon="❌" text="藏宝不存在或已删除">
        <router-link to="/home" class="treasure-detail-page__go-home">
          返回首页
        </router-link>
      </Empty>
    </div>

    <div class="treasure-detail-page__content" v-else>
      <div class="treasure-detail-page__images" v-if="treasure.images?.length">
        <van-swipe :autoplay="3000">
          <van-swipe-item v-for="(image, index) in treasure.images" :key="index">
            <img :src="image.imageUrl" class="treasure-detail-page__image" />
          </van-swipe-item>
        </van-swipe>
      </div>

      <div class="treasure-detail-page__info">
        <h1 class="treasure-detail-page__title">{{ treasure.title }}</h1>

        <div class="treasure-detail-page__tags">
          <span
            class="treasure-detail-page__tag"
            :style="{ backgroundColor: difficultyColor }"
          >
            {{ getDifficultyText(treasure.difficulty) }}
          </span>
          <span class="treasure-detail-page__tag treasure-detail-page__tag--gray">
            {{ getSizeText(treasure.sizeType) }}
          </span>
          <span class="treasure-detail-page__tag treasure-detail-page__tag--gray">
            {{ getTreasureTypeText(treasure.treasureType) }}
          </span>
        </div>

        <div class="treasure-detail-page__publisher" v-if="treasure.publisher">
          <div class="treasure-detail-page__publisher-info" @click="goToUserHome(treasure.publisher.id)">
            <img
              v-if="treasure.publisher.avatar"
              :src="treasure.publisher.avatar"
              class="treasure-detail-page__publisher-avatar"
            />
            <div
              v-else
              class="treasure-detail-page__publisher-avatar treasure-detail-page__publisher-avatar--placeholder"
            >
              {{ treasure.publisher.nickname?.charAt(0) || 'U' }}
            </div>
            <div class="treasure-detail-page__publisher-detail">
              <span class="treasure-detail-page__publisher-name">
                {{ treasure.publisher.nickname }}
              </span>
              <span class="treasure-detail-page__publisher-level">
                Lv.{{ treasure.publisher.level }}
              </span>
            </div>
          </div>
          <button
            class="treasure-detail-page__favorite-btn"
            :class="{ active: treasure.isFavorited }"
            @click="toggleFavorite"
          >
            <span class="treasure-detail-page__favorite-icon">
              {{ treasure.isFavorited ? '❤️' : '🤍' }}
            </span>
            <span>{{ treasure.favoriteCount }}</span>
          </button>
        </div>

        <div class="treasure-detail-page__desc">
          <h3 class="treasure-detail-page__subtitle">藏宝描述</h3>
          <p class="treasure-detail-page__text">{{ treasure.description }}</p>
        </div>

        <div class="treasure-detail-page__hints" v-if="treasure.hints">
          <h3 class="treasure-detail-page__subtitle">通用提示</h3>
          <div class="treasure-detail-page__hint-box">
            <span class="treasure-detail-page__hint-icon">💡</span>
            <p class="treasure-detail-page__text">{{ treasure.hints }}</p>
          </div>
        </div>

        <div class="treasure-detail-page__location" v-if="treasure.address">
          <h3 class="treasure-detail-page__subtitle">大致位置</h3>
          <div class="treasure-detail-page__location-info">
            <span class="treasure-detail-page__location-icon">📍</span>
            <span class="treasure-detail-page__location-text">{{ treasure.address }}</span>
          </div>
          <div class="treasure-detail-page__location-map" @click="goToMap">
            <div class="treasure-detail-page__map-placeholder">
              <span class="treasure-detail-page__map-icon">🗺️</span>
              <span class="treasure-detail-page__map-text">点击查看地图位置</span>
            </div>
          </div>
        </div>

        <div class="treasure-detail-page__clues" v-if="treasure.clues?.length">
          <h3 class="treasure-detail-page__subtitle">线索列表</h3>
          <div class="treasure-detail-page__clue-list">
            <div
              v-for="(clue, index) in treasure.clues"
              :key="clue.id"
              class="treasure-detail-page__clue-item"
              :class="{ unlocked: clue.isUnlocked }"
            >
              <div class="treasure-detail-page__clue-number">
                {{ index + 1 }}
              </div>
              <div class="treasure-detail-page__clue-content">
                <div class="treasure-detail-page__clue-header">
                  <span class="treasure-detail-page__clue-type">
                    {{ getClueTypeText(clue.clueType) }}
                  </span>
                  <span class="treasure-detail-page__clue-status">
                    {{ clue.isUnlocked ? '已解锁' : '🔒 未解锁' }}
                  </span>
                </div>
                <p class="treasure-detail-page__clue-text" :class="{ locked: !clue.isUnlocked }">
                  {{ clue.isUnlocked ? clue.content : '线索未解锁' }}
                </p>
                <p class="treasure-detail-page__clue-hint" v-if="clue.isUnlocked && clue.hint">
                  💡 提示: {{ clue.hint }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="treasure-detail-page__stats">
          <div class="treasure-detail-page__stat">
            <span class="treasure-detail-page__stat-value">{{ formatCount(treasure.viewCount) }}</span>
            <span class="treasure-detail-page__stat-label">浏览</span>
          </div>
          <div class="treasure-detail-page__stat">
            <span class="treasure-detail-page__stat-value">{{ formatCount(treasure.foundCount) }}</span>
            <span class="treasure-detail-page__stat-label">已找到</span>
          </div>
          <div class="treasure-detail-page__stat">
            <span class="treasure-detail-page__stat-value">{{ formatCount(treasure.dnfCount) }}</span>
            <span class="treasure-detail-page__stat-label">未找到</span>
          </div>
        </div>

        <div class="treasure-detail-page__comments">
          <div class="treasure-detail-page__comments-header">
            <h3 class="treasure-detail-page__subtitle">评论</h3>
          </div>

          <div v-if="loadingComments" class="treasure-detail-page__comments-loading">
            <Loading />
          </div>

          <div v-else-if="comments.length === 0" class="treasure-detail-page__comments-empty">
            <Empty icon="💬" text="暂无评论，快来抢沙发吧" />
          </div>

          <div v-else class="treasure-detail-page__comment-list">
            <div
              v-for="comment in comments"
              :key="comment.id"
              class="treasure-detail-page__comment"
            >
              <div class="treasure-detail-page__comment-header">
                <img
                  v-if="comment.user?.avatar"
                  :src="comment.user.avatar"
                  class="treasure-detail-page__comment-avatar"
                />
                <div
                  v-else
                  class="treasure-detail-page__comment-avatar treasure-detail-page__comment-avatar--placeholder"
                >
                  {{ comment.user?.nickname?.charAt(0) || 'U' }}
                </div>
                <div class="treasure-detail-page__comment-info">
                  <span class="treasure-detail-page__comment-name">
                    {{ comment.user?.nickname }}
                  </span>
                  <span class="treasure-detail-page__comment-time">
                    {{ formatRelativeTime(comment.createdTime) }}
                  </span>
                </div>
              </div>
              <p class="treasure-detail-page__comment-text">
                <span v-if="comment.replyUser" class="treasure-detail-page__reply-to">
                  回复 @{{ comment.replyUser.nickname }}：
                </span>
                {{ comment.content }}
              </p>
              <div class="treasure-detail-page__comment-actions">
                <span
                  class="treasure-detail-page__comment-action"
                  :class="{ active: comment.isLiked }"
                  @click="toggleLikeComment(comment)"
                >
                  {{ comment.isLiked ? '❤️' : '🤍' }} {{ comment.likeCount }}
                </span>
                <span
                  class="treasure-detail-page__comment-action"
                  @click="showReplyInput(comment)"
                >
                  💬 回复
                </span>
              </div>

              <div v-if="comment.children?.length" class="treasure-detail-page__comment-replies">
                <div
                  v-for="reply in comment.children"
                  :key="reply.id"
                  class="treasure-detail-page__comment-reply"
                >
                  <span class="treasure-detail-page__reply-name">
                    {{ reply.user?.nickname }}
                  </span>
                  <span v-if="reply.replyUser" class="treasure-detail-page__reply-to">
                    回复 @{{ reply.replyUser.nickname }}
                  </span>
                  <span class="treasure-detail-page__reply-text">：{{ reply.content }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="treasure-detail-page__bottom-bar">
        <button
          class="treasure-detail-page__btn treasure-detail-page__btn--secondary"
          @click="goToMap"
        >
          🗺️ 在地图中查看
        </button>
        <button
          v-if="huntStatus?.huntStatus === 0"
          class="treasure-detail-page__btn treasure-detail-page__btn--primary"
          @click="goToHunt"
        >
          🔍 继续追踪
        </button>
        <button
          v-else-if="huntStatus?.huntStatus === 1"
          class="treasure-detail-page__btn treasure-detail-page__btn--success"
        >
          ✅ 已找到
        </button>
        <button
          v-else
          class="treasure-detail-page__btn treasure-detail-page__btn--primary"
          @click="startHunt"
        >
          🔍 开始寻宝
        </button>
      </div>
    </div>

    <van-popup
      v-model:show="showReplyPopup"
      position="bottom"
      round
    >
      <div class="reply-popup">
        <div class="reply-popup__header">
          <span class="reply-popup__title">
            回复{{ replyTarget?.user?.nickname ? ' @' + replyTarget?.user?.nickname : '' }}
          </span>
          <span class="reply-popup__close" @click="showReplyPopup = false">✕</span>
        </div>
        <div class="reply-popup__content">
          <textarea
            v-model="replyContent"
            placeholder="说点什么..."
            class="reply-popup__textarea"
          />
        </div>
        <div class="reply-popup__footer">
          <button
            class="reply-popup__btn"
            :disabled="!replyContent.trim()"
            @click="submitReply"
          >
            发送
          </button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getTreasureDetail, toggleFavorite as toggleFavoriteApi, TreasureVO } from '@/api/treasure'
import { startHunt as startHuntApi } from '@/api/hunt'
import { getComments, createComment, toggleLike } from '@/api/comment'
import { CommentVO } from '@/api/comment'
import { formatCount, formatRelativeTime, getDifficultyText, getSizeText, getTreasureTypeText } from '@/utils/format'
import NavBar from '@/components/NavBar.vue'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'
import { useUserStore } from '@/stores/user'
import { Constant } from '@/api/comment'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const treasureId = computed(() => Number(route.params.id))
const treasure = ref<TreasureVO | null>(null)
const loading = ref(true)
const loadingComments = ref(false)
const comments = ref<CommentVO[]>([])

const showReplyPopup = ref(false)
const replyTarget = ref<CommentVO | null>(null)
const replyContent = ref('')

const difficultyColor = computed(() => {
  if (!treasure.value) return '#999'
  const colors: Record<number, string> = {
    1: '#67c23a',
    2: '#909399',
    3: '#e6a23c',
    4: '#f56c6c',
    5: '#c23531'
  }
  return colors[treasure.value.difficulty] || '#999'
})

const huntStatus = computed(() => treasure.value?.huntStatus || null)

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

const loadTreasure = async () => {
  loading.value = true
  try {
    const res = await getTreasureDetail(treasureId.value)
    treasure.value = res.data
    loadComments()
  } catch (error) {
    console.error('加载藏宝详情失败:', error)
  } finally {
    loading.value = false
  }
}

const loadComments = async () => {
  loadingComments.value = true
  try {
    const res = await getComments(1, treasureId.value)
    comments.value = res.data
  } catch (error) {
    console.error('加载评论失败:', error)
  } finally {
    loadingComments.value = false
  }
}

const toggleFavorite = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  try {
    await toggleFavoriteApi(treasureId.value)
    if (treasure.value) {
      treasure.value.isFavorited = !treasure.value.isFavorited
      treasure.value.favoriteCount += treasure.value.isFavorited ? 1 : -1
    }
    ElMessage.success(treasure.value?.isFavorited ? '已收藏' : '已取消收藏')
  } catch (error) {
    console.error('收藏操作失败:', error)
  }
}

const startHunt = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  try {
    await startHuntApi(treasureId.value)
    ElMessage.success('开始追踪')
    router.push(`/treasure/hunt/${treasureId.value}`)
  } catch (error) {
    console.error('开始追踪失败:', error)
  }
}

const goToHunt = () => {
  if (huntStatus.value?.huntId) {
    router.push(`/hunt/${huntStatus.value.huntId}`)
  }
}

const goToMap = () => {
  router.push({
    path: '/map',
    query: {
      treasureId: treasureId.value.toString(),
      lat: treasure.value?.latitude.toString() || '',
      lng: treasure.value?.longitude.toString() || ''
    }
  })
}

const goToUserHome = (userId: number) => {
  router.push(`/user/${userId}`)
}

const showReplyInput = (comment: CommentVO) => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  replyTarget.value = comment
  replyContent.value = ''
  showReplyPopup.value = true
}

const submitReply = async () => {
  if (!replyContent.value.trim()) return

  try {
    await createComment({
      targetType: 1,
      targetId: treasureId.value,
      parentId: replyTarget.value?.parentId === 0 ? replyTarget.value?.id : replyTarget.value?.parentId,
      replyUserId: replyTarget.value?.user?.id,
      content: replyContent.value.trim()
    })
    ElMessage.success('发送成功')
    showReplyPopup.value = false
    loadComments()
  } catch (error) {
    console.error('发送评论失败:', error)
  }
}

const toggleLikeComment = async (comment: CommentVO) => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  try {
    await toggleLike(3, comment.id)
    comment.isLiked = !comment.isLiked
    comment.likeCount += comment.isLiked ? 1 : -1
  } catch (error) {
    console.error('点赞操作失败:', error)
  }
}

onMounted(() => {
  loadTreasure()
})
</script>

<style scoped lang="scss">
.treasure-detail-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 80px;
  display: flex;
  flex-direction: column;

  &__content {
    flex: 1;
  }

  &__images {
    width: 100%;
    height: 260px;
    background: #000;
  }

  &__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__info {
    background: #fff;
    padding: 16px;
  }

  &__title {
    font-size: 20px;
    font-weight: 600;
    color: #333;
    margin: 0 0 12px 0;
    line-height: 1.4;
  }

  &__tags {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }

  &__tag {
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 12px;
    color: #fff;

    &--gray {
      background: #f0f0f0;
      color: #666;
    }
  }

  &__publisher {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
    margin-bottom: 16px;
  }

  &__publisher-info {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
  }

  &__publisher-avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    object-fit: cover;

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      font-size: 16px;
      font-weight: 500;
    }
  }

  &__publisher-detail {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__publisher-name {
    font-size: 15px;
    font-weight: 500;
    color: #333;
  }

  &__publisher-level {
    font-size: 12px;
    color: #999;
  }

  &__favorite-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 12px;
    background: transparent;
    border: 1px solid #e0e0e0;
    border-radius: 20px;
    font-size: 13px;
    color: #666;
    cursor: pointer;
    transition: all 0.2s;

    &.active {
      background: #fff0f0;
      border-color: #f56c6c;
      color: #f56c6c;
    }
  }

  &__favorite-icon {
    font-size: 16px;
  }

  &__subtitle {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0 0 10px 0;
  }

  &__desc,
  &__hints,
  &__location,
  &__clues,
  &__comments {
    margin-bottom: 20px;
  }

  &__text {
    font-size: 14px;
    color: #666;
    margin: 0;
    line-height: 1.8;
  }

  &__hint-box {
    display: flex;
    gap: 10px;
    padding: 12px;
    background: #fff7e6;
    border-radius: 8px;
  }

  &__hint-icon {
    font-size: 20px;
    flex-shrink: 0;
  }

  &__location-info {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px;
    background: #f0f7ff;
    border-radius: 8px;
    margin-bottom: 12px;
  }

  &__location-icon {
    font-size: 18px;
  }

  &__location-text {
    font-size: 14px;
    color: #333;
  }

  &__location-map {
    height: 160px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 8px;
    cursor: pointer;
    position: relative;
    overflow: hidden;

    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.2);
      opacity: 0;
      transition: opacity 0.2s;
    }

    &:active::after {
      opacity: 1;
    }
  }

  &__map-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #fff;
  }

  &__map-icon {
    font-size: 48px;
    margin-bottom: 8px;
  }

  &__map-text {
    font-size: 14px;
    opacity: 0.9;
  }

  &__clue-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__clue-item {
    display: flex;
    gap: 12px;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
    border-left: 3px solid #e0e0e0;
    transition: all 0.2s;

    &.unlocked {
      border-left-color: #67c23a;
      background: #f0f9eb;
    }
  }

  &__clue-number {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #e0e0e0;
    border-radius: 50%;
    font-size: 14px;
    font-weight: 500;
    color: #666;
    flex-shrink: 0;
  }

  &__clue-content {
    flex: 1;
    min-width: 0;
  }

  &__clue-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  &__clue-type {
    font-size: 12px;
    padding: 2px 8px;
    background: #e8f4ff;
    color: #409eff;
    border-radius: 4px;
  }

  &__clue-status {
    font-size: 12px;
    color: #999;
  }

  &__clue-text {
    font-size: 14px;
    color: #333;
    margin: 0 0 4px 0;
    line-height: 1.5;

    &.locked {
      color: #999;
      font-style: italic;
    }
  }

  &__clue-hint {
    font-size: 12px;
    color: #e6a23c;
    margin: 0;
  }

  &__stats {
    display: flex;
    justify-content: space-around;
    padding: 16px 0;
    border-top: 1px solid #f0f0f0;
    border-bottom: 1px solid #f0f0f0;
    margin-bottom: 20px;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  &__stat-value {
    font-size: 20px;
    font-weight: 600;
    color: #333;
  }

  &__stat-label {
    font-size: 12px;
    color: #999;
  }

  &__comments {
    padding-top: 8px;
  }

  &__comments-header {
    margin-bottom: 12px;
  }

  &__comments-loading,
  &__comments-empty {
    padding: 20px 0;
  }

  &__comment-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__comment {
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }
  }

  &__comment-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  &__comment-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      font-size: 14px;
      font-weight: 500;
    }
  }

  &__comment-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__comment-name {
    font-size: 14px;
    font-weight: 500;
    color: #333;
  }

  &__comment-time {
    font-size: 12px;
    color: #999;
  }

  &__comment-text {
    font-size: 14px;
    color: #333;
    margin: 0 0 8px 0;
    line-height: 1.6;
  }

  &__reply-to {
    color: #409eff;
  }

  &__comment-actions {
    display: flex;
    gap: 16px;
  }

  &__comment-action {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #999;
    cursor: pointer;

    &.active {
      color: #f56c6c;
    }
  }

  &__comment-replies {
    margin-top: 10px;
    padding: 10px;
    background: #f9f9f9;
    border-radius: 8px;
  }

  &__comment-reply {
    font-size: 13px;
    color: #666;
    margin-bottom: 8px;
    line-height: 1.5;

    &:last-child {
      margin-bottom: 0;
    }
  }

  &__reply-name {
    color: #409eff;
    font-weight: 500;
  }

  &__reply-text {
    color: #333;
  }

  &__bottom-bar {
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

  &__btn {
    flex: 1;
    height: 44px;
    border: none;
    border-radius: 22px;
    font-size: 15px;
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

    &--success {
      background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
      color: #fff;
    }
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

.reply-popup {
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
    font-weight: 500;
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

  &__textarea {
    width: 100%;
    height: 120px;
    padding: 12px;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    resize: none;
    outline: none;

    &:focus {
      border-color: #409eff;
    }
  }

  &__footer {
    padding-bottom: 16px;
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

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}
</style>
