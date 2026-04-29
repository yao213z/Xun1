<template>
  <div class="social-page">
    <div class="social-page__header">
      <div class="social-page__title">社交广场</div>
      <div class="social-page__action" @click="goToCreate">
        <span class="social-page__action-icon">✏️</span>
      </div>
    </div>

    <div class="social-page__tabs">
      <div
        v-for="tab in tabs"
        :key="tab.value"
        class="social-page__tab"
        :class="{ active: activeTab === tab.value }"
        @click="activeTab = tab.value"
      >
        <span class="social-page__tab-label">{{ tab.label }}</span>
        <span v-if="activeTab === tab.value" class="social-page__tab-indicator"></span>
      </div>
    </div>

    <div class="social-page__content">
      <div v-if="loading" class="social-page__loading">
        <Loading />
      </div>

      <div v-else-if="posts.length === 0" class="social-page__empty">
        <Empty icon="📝" text="暂无帖子">
          <button class="social-page__create-btn" @click="goToCreate">
            发布第一个帖子
          </button>
        </Empty>
      </div>

      <div v-else class="social-page__posts">
        <div
          v-for="post in posts"
          :key="post.id"
          class="social-page__post"
          @click="goToDetail(post.id)"
        >
          <div class="social-page__post-header">
            <div class="social-page__post-author" @click.stop="goToUserHome(post.authorId)">
              <img
                v-if="post.author?.avatar"
                :src="post.author.avatar"
                class="social-page__post-avatar"
              />
              <div
                v-else
                class="social-page__post-avatar social-page__post-avatar--placeholder"
              >
                {{ post.author?.nickname?.charAt(0) || 'U' }}
              </div>
              <div class="social-page__post-info">
                <span class="social-page__post-name">
                  {{ post.author?.nickname }}
                </span>
                <span class="social-page__post-time">
                  {{ formatRelativeTime(post.createdTime) }}
                </span>
              </div>
            </div>
            <div
              class="social-page__post-report"
              @click.stop="showReportPopup(post)"
            >
              <span class="social-page__report-icon">⋮</span>
            </div>
          </div>

          <div class="social-page__post-content">
            <h3 class="social-page__post-title">{{ post.title }}</h3>
            <p class="social-page__post-desc">{{ post.content }}</p>

            <div v-if="post.images?.length" class="social-page__post-images">
              <img
                v-for="(img, index) in post.images.slice(0, maxImages)"
                :key="index"
                :src="img"
                class="social-page__post-image"
                :class="{
                  'single': post.images.length === 1,
                  'double': post.images.length === 2,
                  'triple': post.images.length >= 3
                }"
              />
              <div
                v-if="post.images.length > maxImages"
                class="social-page__more-images"
              >
                <span>+{{ post.images.length - maxImages }}</span>
              </div>
            </div>

            <div v-if="post.relatedTreasure" class="social-page__post-treasure">
              <div class="social-page__treasure-icon">📍</div>
              <div class="social-page__treasure-info">
                <span class="social-page__treasure-title">
                  {{ post.relatedTreasure.title }}
                </span>
                <span class="social-page__treasure-tag">
                  {{ getDifficultyText(post.relatedTreasure.difficulty) }}
                </span>
              </div>
              <span class="social-page__treasure-arrow">›</span>
            </div>
          </div>

          <div class="social-page__post-footer">
            <div
              class="social-page__post-action"
              :class="{ active: post.isLiked }"
              @click.stop="toggleLike(post)"
            >
              <span class="social-page__action-icon">
                {{ post.isLiked ? '❤️' : '🤍' }}
              </span>
              <span class="social-page__action-count">{{ post.likeCount }}</span>
            </div>
            <div class="social-page__post-action">
              <span class="social-page__action-icon">💬</span>
              <span class="social-page__action-count">{{ post.commentCount }}</span>
            </div>
            <div class="social-page__post-action">
              <span class="social-page__action-icon">👁</span>
              <span class="social-page__action-count">{{ post.viewCount }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <van-popup
      v-model:show="showReportDialog"
      position="bottom"
      round
    >
      <div class="report-popup">
        <div class="report-popup__header">
          <span class="report-popup__title">举报</span>
          <span class="report-popup__close" @click="showReportDialog = false">✕</span>
        </div>
        <div class="report-popup__content">
          <div
            v-for="reason in reportReasons"
            :key="reason.value"
            class="report-popup__reason"
            :class="{ active: reportForm.reason === reason.value }"
            @click="reportForm.reason = reason.value"
          >
            <span class="report-popup__reason-label">{{ reason.label }}</span>
            <span class="report-popup__reason-check" v-if="reportForm.reason === reason.value">
              ✓
            </span>
          </div>
          <textarea
            v-model="reportForm.description"
            class="report-popup__textarea"
            placeholder="请描述举报原因（选填）"
            rows="3"
          />
        </div>
        <div class="report-popup__footer">
          <button
            class="report-popup__btn"
            :disabled="!reportForm.reason"
            @click="submitReport"
          >
            提交举报
          </button>
        </div>
      </div>
    </van-popup>

    <TabBar />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getSocialPosts, SocialPostVO, toggleLike as toggleLikeApi } from '@/api/social'
import { createReport } from '@/api/social'
import { formatCount, formatRelativeTime, getDifficultyText } from '@/utils/format'
import { useUserStore } from '@/stores/user'
import TabBar from '@/components/TabBar.vue'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const activeTab = ref('hot')
const posts = ref<SocialPostVO[]>([])
const maxImages = 3

const tabs = [
  { value: 'hot', label: '热门' },
  { value: 'new', label: '最新' },
  { value: 'follow', label: '关注' }
]

const showReportDialog = ref(false)
const currentReportPost = ref<SocialPostVO | null>(null)

const reportReasons = [
  { value: 1, label: '色情低俗' },
  { value: 2, label: '违法违规' },
  { value: 3, label: '虚假信息' },
  { value: 4, label: '辱骂攻击' },
  { value: 5, label: '广告垃圾' },
  { value: 6, label: '其他' }
]

const reportForm = reactive({
  reason: 0,
  description: ''
})

const loadPosts = async () => {
  loading.value = true
  try {
    const res = await getSocialPosts({
      type: activeTab.value,
      pageNum: 1,
      pageSize: 20
    })
    posts.value = res.data.list
  } catch (error) {
    console.error('加载帖子失败:', error)
  } finally {
    loading.value = false
  }
}

const goToCreate = () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  router.push('/social/create')
}

const goToDetail = (id: number) => {
  router.push(`/social/${id}`)
}

const goToUserHome = (userId: number) => {
  router.push(`/user/${userId}`)
}

const toggleLike = async (post: SocialPostVO) => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  try {
    await toggleLikeApi(1, post.id)
    post.isLiked = !post.isLiked
    post.likeCount += post.isLiked ? 1 : -1
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

const showReportPopup = (post: SocialPostVO) => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  currentReportPost.value = post
  reportForm.reason = 0
  reportForm.description = ''
  showReportDialog.value = true
}

const submitReport = async () => {
  if (!reportForm.reason) {
    ElMessage.warning('请选择举报原因')
    return
  }

  try {
    await createReport({
      targetType: 1,
      targetId: currentReportPost.value?.id || 0,
      reasonType: reportForm.reason,
      description: reportForm.description
    })
    ElMessage.success('举报已提交')
    showReportDialog.value = false
  } catch (error) {
    console.error('举报失败:', error)
  }
}

onMounted(() => {
  loadPosts()
})
</script>

<style scoped lang="scss">
.social-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 70px;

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

  &__title {
    font-size: 18px;
    font-weight: 600;
    color: #333;
  }

  &__action {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    cursor: pointer;
  }

  &__action-icon {
    font-size: 16px;
    color: #fff;
  }

  &__tabs {
    display: flex;
    background: #fff;
    margin-bottom: 12px;
  }

  &__tab {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 14px 0;
    cursor: pointer;
    position: relative;
  }

  &__tab-label {
    font-size: 15px;
    color: #666;
    transition: color 0.2s;

    .social-page__tab.active & {
      color: #667eea;
      font-weight: 600;
    }
  }

  &__tab-indicator {
    position: absolute;
    bottom: 0;
    width: 40px;
    height: 3px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 3px 3px 0 0;
  }

  &__content {
    padding: 0 12px;
  }

  &__loading,
  &__empty {
    padding: 40px 0;
  }

  &__create-btn {
    margin-top: 12px;
    padding: 8px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 20px;
    font-size: 14px;
    cursor: pointer;
  }

  &__posts {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-bottom: 12px;
  }

  &__post {
    background: #fff;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;

    &:active {
      transform: scale(0.99);
    }
  }

  &__post-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin margin-bottom: 12px;
  }

  &__post-author {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__post-avatar {
    width: 40px;
    height: 40px;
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

  &__post-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__post-name {
    font-size: 15px;
    font-weight: 500;
    color: #333;
  }

  &__post-time {
    font-size: 12px;
    color: #999;
  }

  &__post-report {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  &__report-icon {
    font-size: 20px;
    color: #999;
  }

  &__post-content {
    margin-bottom: 12px;
  }

  &__post-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0 0 8px 0;
    line-height: 1.4;
  }

  &__post-desc {
    font-size: 14px;
    color: #666;
    margin: 0 0 12px 0;
    line-height: 1.6;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
  }

  &__post-images {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
    margin-bottom: 12px;
    position: relative;

    .social-page__post-image.single {
      grid-column: span 3;
      max-height: 240px;
    }

    .social-page__post-image.double {
      grid-column: span 2;
      height: 140px;
    }

    .social-page__post-image.triple {
      height: 100px;
    }
  }

  &__post-image {
    width: 100%;
    height: 100px;
    border-radius: 6px;
    object-fit: cover;
  }

  &__more-images {
    position: absolute;
    right: 0;
    bottom: 0;
    width: calc(33.33% - 4px);
    height: 100px;
    background: rgba(0, 0, 0, 0.6);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;

    span {
      font-size: 24px;
      font-weight: 500;
      color: #fff;
    }
  }

  &__post-treasure {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px;
    background: #f9f9f9;
    border-radius: 8px;
    margin-bottom: 12px;
  }

  &__treasure-icon {
    font-size: 20px;
  }

  &__treasure-info {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__treasure-title {
    font-size: 14px;
    color: #333;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 1;
    min-width: 0;
  }

  &__treasure-tag {
    font-size: 11px;
    padding: 2px 8px;
    background: #e8f4ff;
    color: #409eff;
    border-radius: 4px;
    flex-shrink: 0;
  }

  &__treasure-arrow {
    color: #ccc;
    font-size: 18px;
  }

  &__post-footer {
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding-top: 12px;
    border-top: 1px solid #f0f0f0;
  }

  &__post-action {
    display: flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;

    &.active .social-page__action-icon {
      color: #f56c6c;
    }
  }

  &__action-icon {
    font-size: 16px;
  }

  &__action-count {
    font-size: 13px;
    color: #999;
  }
}

.report-popup {
  padding: 0 16px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));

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

  &__reason {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;
    cursor: pointer;

    &.active .report-popup__reason-label {
      color: #667eea;
    }
  }

  &__reason-label {
    font-size: 14px;
    color: #333;
  }

  &__reason-check {
    color: #667eea;
    font-size: 16px;
    font-weight: 500;
  }

  &__textarea {
    width: 100%;
    height: 80px;
    margin-top: 16px;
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
