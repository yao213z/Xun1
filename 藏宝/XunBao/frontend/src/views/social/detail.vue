<template>
  <div class="social-detail-page">
    <NavBar title="帖子详情" show-back />

    <div class="social-detail-page__content" v-if="loading">
      <Loading />
    </div>

    <div class="social-detail-page__content" v-else-if="!post">
      <Empty icon="❌" text="帖子不存在或已删除">
        <router-link to="/social" class="social-detail-page__go-back">返回广场</router-link>
      </Empty>
    </div>

    <div class="social-detail-page__content" v-else>
      <div class="social-detail-page__post">
        <div class="social-detail-page__post-header">
          <div class="social-detail-page__post-author" @click="goToUserHome(post.authorId)">
            <img
              v-if="post.author?.avatar"
              :src="post.author.avatar"
              class="social-detail-page__post-avatar"
            />
            <div
              v-else
              class="social-detail-page__post-avatar social-detail-page__post-avatar--placeholder"
            >
              {{ post.author?.nickname?.charAt(0) || 'U' }}
            </div>
            <div class="social-detail-page__post-info">
              <span class="social-detail-page__post-name">
                {{ post.author?.nickname }}
              </span>
              <span class="social-detail-page__post-time">
                {{ formatRelativeTime(post.createdTime) }}
              </span>
            </div>
          </div>
          <div
            class="social-detail-page__post-report"
            @click="showReportPopup"
          >
            <span class="social-detail-page__report-icon">⋮</span>
          </div>
        </div>

        <div class="social-detail-page__post-content">
          <h1 class="social-detail-page__post-title">{{ post.title }}</h1>
          <p class="social-detail-page__post-desc">{{ post.content }}</p>

          <div v-if="post.images?.length" class="social-detail-page__post-images">
            <img
              v-for="(img, index) in post.images"
              :key="index"
              :src="img"
              class="social-detail-page__post-image"
              @click="previewImage(index)"
            />
          </div>

          <div v-if="post.relatedTreasure" class="social-detail-page__post-treasure" @click="goToTreasureDetail">
            <div class="social-detail-page__treasure-icon">📍</div>
            <div class="social-detail-page__treasure-info">
              <span class="social-detail-page__treasure-title">
                {{ post.relatedTreasure.title }}
              </span>
              <span class="social-detail-page__treasure-tag">
                {{ getDifficultyText(post.relatedTreasure.difficulty) }}
              </span>
            </div>
            <span class="social-detail-page__treasure-arrow">›</span>
          </div>
        </div>

        <div class="social-detail-page__post-stats">
          <span class="social-detail-page__stat">
            👁 {{ formatCount(post.viewCount) }} 浏览
          </span>
          <span class="social-detail-page__stat">
            💬 {{ formatCount(post.commentCount) }} 评论
          </span>
        </div>
      </div>

      <div class="social-detail-page__comments">
        <div class="social-detail-page__comments-header">
          <h3 class="social-detail-page__comments-title">全部评论 ({{ commentCount }})</h3>
          <div class="social-detail-page__sort-btn" @click="toggleSort">
            {{ sortType === 'new' ? '最新' : '热门' }}
          </div>
        </div>

        <div v-if="loadingComments" class="social-detail-page__comments-loading">
          <Loading />
        </div>

        <div v-else-if="comments.length === 0" class="social-detail-page__comments-empty">
          <Empty icon="💬" text="暂无评论，快来抢沙发吧" />
        </div>

        <div v-else class="social-detail-page__comment-list">
          <div
            v-for="comment in comments"
            :key="comment.id"
            class="social-detail-page__comment"
          >
            <div class="social-detail-page__comment-header">
              <img
                v-if="comment.user?.avatar"
                :src="comment.user.avatar"
                class="social-detail-page__comment-avatar"
                @click="goToUserHome(comment.userId)"
              />
              <div
                v-else
                class="social-detail-page__comment-avatar social-detail-page__comment-avatar--placeholder"
                @click="goToUserHome(comment.userId)"
              >
                {{ comment.user?.nickname?.charAt(0) || 'U' }}
              </div>
              <div class="social-detail-page__comment-info">
                <span class="social-detail-page__comment-name">
                  {{ comment.user?.nickname }}
                </span>
                <span class="social-detail-page__comment-time">
                  {{ formatRelativeTime(comment.createdTime) }}
                </span>
              </div>
              <div class="social-detail-page__comment-actions">
                <span
                  class="social-detail-page__comment-action"
                  :class="{ active: comment.isLiked }"
                  @click="toggleCommentLike(comment)"
                >
                  {{ comment.isLiked ? '❤️' : '🤍' }} {{ comment.likeCount }}
                </span>
                <span class="social-detail-page__comment-action" @click="showReplyInput(comment)">
                  💬 回复
                </span>
              </div>
            </div>
            <p class="social-detail-page__comment-text">
              <span v-if="comment.replyUser" class="social-detail-page__reply-to">
                回复 @{{ comment.replyUser.nickname }}：
              </span>
              {{ comment.content }}
            </p>

            <div v-if="comment.children?.length" class="social-detail-page__comment-replies">
              <div
                v-for="reply in comment.children"
                :key="reply.id"
                class="social-detail-page__comment-reply"
              >
                <span class="social-detail-page__reply-name" @click="goToUserHome(reply.userId)">
                  {{ reply.user?.nickname }}
                </span>
                <span v-if="reply.replyUser" class="social-detail-page__reply-to">
                  回复 @{{ reply.replyUser.nickname }}
                </span>
                <span class="social-detail-page__reply-text">：{{ reply.content }}</span>
                <span class="social-detail-page__reply-actions">
                  <span
                    class="social-detail-page__reply-action"
                    :class="{ active: reply.isLiked }"
                    @click="toggleCommentLike(reply)"
                  >
                    {{ reply.isLiked ? '❤️' : '🤍' }}
                  </span>
                  <span class="social-detail-page__reply-action" @click="showReplyInput(reply)">
                    回复
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="social-detail-page__bottom-bar">
      <div class="social-detail-page__input-area" @click="showCommentInput">
        <span class="social-detail-page__input-placeholder">说点什么...</span>
      </div>
      <div class="social-detail-page__action-btns">
        <div
          class="social-detail-page__action-btn"
          :class="{ active: post?.isLiked }"
          @click="toggleLike"
        >
          <span class="social-detail-page__btn-icon">
            {{ post?.isLiked ? '❤️' : '🤍' }}
          </span>
          <span class="social-detail-page__btn-text">{{ post?.likeCount }}</span>
        </div>
        <div class="social-detail-page__action-btn" @click="showCommentInput">
          <span class="social-detail-page__btn-icon">💬</span>
          <span class="social-detail-page__btn-text">{{ post?.commentCount }}</span>
        </div>
        <div class="social-detail-page__action-btn" @click="sharePost">
          <span class="social-detail-page__btn-icon">📤</span>
          <span class="social-detail-page__btn-text">分享</span>
        </div>
      </div>
    </div>

    <van-popup v-model:show="showCommentPopup" position="bottom" round>
      <div class="comment-popup">
        <div class="comment-popup__header">
          <span class="comment-popup__title">
            {{ replyTarget ? `回复 @${replyTarget?.user?.nickname}` : '发表评论' }}
          </span>
          <span class="comment-popup__close" @click="showCommentPopup = false">✕</span>
        </div>
        <div class="comment-popup__content">
          <textarea
            v-model="commentContent"
            :placeholder="replyTarget ? `回复 @${replyTarget?.user?.nickname}...` : '说点什么...'"
            class="comment-popup__textarea"
            rows="4"
            autofocus
          />
        </div>
        <div class="comment-popup__footer">
          <button
            class="comment-popup__btn"
            :disabled="!commentContent.trim()"
            @click="submitComment"
          >
            发送
          </button>
        </div>
      </div>
    </van-popup>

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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getSocialPostDetail, SocialPostVO, toggleLike as toggleLikeApi } from '@/api/social'
import { getComments, createComment, toggleLike } from '@/api/comment'
import { createReport } from '@/api/social'
import { formatCount, formatRelativeTime, getDifficultyText } from '@/utils/format'
import { useUserStore } from '@/stores/user'
import NavBar from '@/components/NavBar.vue'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const postId = computed(() => Number(route.params.id))
const loading = ref(true)
const loadingComments = ref(false)
const post = ref<SocialPostVO | null>(null)
const comments = ref<any[]>([])
const commentCount = ref(0)

const sortType = ref<'new' | 'hot'>('new')

const showCommentPopup = ref(false)
const commentContent = ref('')
const replyTarget = ref<any>(null)

const showReportDialog = ref(false)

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

const loadPost = async () => {
  loading.value = true
  try {
    const res = await getSocialPostDetail(postId.value)
    post.value = res.data
    loadComments()
  } catch (error) {
    console.error('加载帖子失败:', error)
  } finally {
    loading.value = false
  }
}

const loadComments = async () => {
  loadingComments.value = true
  try {
    const res = await getComments(1, postId.value)
    comments.value = res.data
  } catch (error) {
    console.error('加载评论失败:', error)
  } finally {
    loadingComments.value = false
  }
}

const toggleSort = () => {
  sortType.value = sortType.value === 'new' ? 'hot' : 'new'
  loadComments()
}

const goToUserHome = (userId: number) => {
  router.push(`/user/${userId}`)
}

const goToTreasureDetail = () => {
  if (post.value?.relatedTreasure?.id) {
    router.push(`/treasure/${post.value.relatedTreasure.id}`)
  }
}

const toggleLike = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  if (!post.value) return

  try {
    await toggleLikeApi(1, post.value.id)
    post.value.isLiked = !post.value.isLiked
    post.value.likeCount += post.value.isLiked ? 1 : -1
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

const toggleCommentLike = async (comment: any) => {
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
    console.error('点赞失败:', error)
  }
}

const showCommentInput = () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  replyTarget.value = null
  commentContent.value = ''
  showCommentPopup.value = true
}

const showReplyInput = (comment: any) => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  replyTarget.value = comment
  commentContent.value = ''
  showCommentPopup.value = true
}

const submitComment = async () => {
  if (!commentContent.value.trim()) return

  try {
    await createComment({
      targetType: 1,
      targetId: postId.value,
      parentId: replyTarget.value?.parentId === 0 ? replyTarget.value?.id : replyTarget.value?.parentId,
      replyUserId: replyTarget.value?.user?.id,
      content: commentContent.value.trim()
    })
    ElMessage.success('发送成功')
    showCommentPopup.value = false
    commentContent.value = ''
    replyTarget.value = null

    if (post.value) {
      post.value.commentCount++
      commentCount.value++
    }
    loadComments()
  } catch (error) {
    console.error('发送评论失败:', error)
  }
}

const showReportPopup = () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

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
      targetId: postId.value,
      reasonType: reportForm.reason,
      description: reportForm.description
    })
    ElMessage.success('举报已提交')
    showReportDialog.value = false
  } catch (error) {
    console.error('举报失败:', error)
  }
}

const previewImage = (index: number) => {
  ElMessage.info('图片预览功能实现中')
}

const sharePost = () => {
  ElMessage.info('分享功能实现中')
}

onMounted(() => {
  loadPost()
})
</script>

<style scoped lang="scss">
.social-detail-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 70px;

  &__content {
    flex: 1;
  }

  &__post {
    background: #fff;
    padding: 16px;
    margin-bottom: 12px;
  }

  &__post-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  &__post-author {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
  }

  &__post-avatar {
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
    margin-bottom: 16px;
  }

  &__post-title {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin: 0 0 12px 0;
    line-height: 1.4;
  }

  &__post-desc {
    font-size: 15px;
    color: #333;
    margin: 0 0 16px 0;
    line-height: 1.8;
  }

  &__post-images {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin-bottom: 16px;
  }

  &__post-image {
    width: 100%;
    aspect-ratio: 1;
    border-radius: 8px;
    object-fit: cover;
    cursor: pointer;

    &:active {
      opacity: 0.8;
    }
  }

  &__post-treasure {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px;
    background: #f9f9f9;
    border-radius: 8px;
    cursor: pointer;

    &:active {
      background: #f0f0f0;
    }
  }

  &__treasure-icon {
    font-size: 24px;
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

  &__post-stats {
    display: flex;
    gap: 16px;
    padding-top: 12px;
    border-top: 1px solid #f0f0f0;
  }

  &__stat {
    font-size: 13px;
    color: #999;
  }

  &__comments {
    background: #fff;
    padding: 16px;
  }

  &__comments-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  &__comments-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
  }

  &__sort-btn {
    font-size: 13px;
    color: #667eea;
    padding: 4px 12px;
    background: rgba(102, 126, 234, 0.1);
    border-radius: 12px;
    cursor: pointer;
  }

  &__comments-loading,
  &__comments-empty {
    padding: 20px 0;
  }

  &__comment-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  &__comment {
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
  }

  &__comment-header {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 8px;
  }

  &__comment-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
    cursor: pointer;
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
    flex: 1;
    min-width: 0;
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

  &__comment-actions {
    display: flex;
    gap: 12px;
  }

  &__comment-action {
    font-size: 12px;
    color: #999;
    cursor: pointer;

    &.active {
      color: #f56c6c;
    }
  }

  &__comment-text {
    font-size: 14px;
    color: #333;
    margin: 0 0 8px 0;
    line-height: 1.6;
    padding-left: 46px;
  }

  &__reply-to {
    color: #667eea;
  }

  &__comment-replies {
    margin-left: 46px;
    margin-top: 8px;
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
    color: #667eea;
    font-weight: 500;
    cursor: pointer;
  }

  &__reply-text {
    color: #333;
  }

  &__reply-actions {
    margin-left: 8px;
    color: #999;
  }

  &__reply-action {
    margin-left: 8px;
    cursor: pointer;

    &.active {
      color: #f56c6c;
    }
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
    align-items: center;
    gap: 12px;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
    z-index: 100;
  }

  &__input-area {
    flex: 1;
    padding: 10px 16px;
    background: #f5f5f5;
    border-radius: 20px;
    cursor: pointer;
  }

  &__input-placeholder {
    font-size: 14px;
    color: #999;
  }

  &__action-btns {
    display: flex;
    gap: 16px;
  }

  &__action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    cursor: pointer;

    &.active .social-detail-page__btn-icon {
      color: #f56c6c;
    }
  }

  &__btn-icon {
    font-size: 18px;
  }

  &__btn-text {
    font-size: 11px;
    color: #666;
  }

  &__go-back {
    margin-top: 12px;
    padding: 8px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    text-decoration: none;
    border-radius: 20px;
    font-size: 14px;
  }
}

.comment-popup {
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

  &__textarea {
    width: 100%;
    height: 100px;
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
    background: #f56c6c;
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
