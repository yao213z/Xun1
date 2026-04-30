<template>
  <div class="treasure-detail-container">
    <div class="detail-header" v-if="treasure">
      <van-swipe class="image-swipe" :indicators="true">
        <van-swipe-item v-for="(img, idx) in imageList" :key="idx">
          <img :src="img.imageUrl || img.thumbnailUrl" :alt="treasure.title" class="detail-image" />
        </van-swipe-item>
      </van-swipe>

      <div class="header-actions">
        <el-button type="primary" size="small" @click="startHunt" :loading="huntLoading" v-if="!isOwner && !hasActiveHunt">
          <el-icon><Compass /></el-icon>
          开始寻宝
        </el-button>
        <el-button size="small" @click="continueHunt" v-else-if="hasActiveHunt">
          继续寻宝
        </el-button>
        <el-button :type="isFavorited ? 'danger' : 'default'" size="small" @click="toggleFavorite">
          <el-icon><Star :fill="isFavorited" /></el-icon>
          {{ isFavorited ? '已收藏' : '收藏' }}
        </el-button>
        <el-button size="small" @click="shareTreasure">
          <el-icon><Share /></el-icon>
          分享
        </el-button>
      </div>
    </div>

    <div class="detail-content" v-if="treasure">
      <div class="info-section">
        <h1 class="treasure-title">{{ treasure.title }}</h1>
        
        <div class="treasure-meta">
          <div class="meta-item">
            <span class="meta-label">难度</span>
            <el-rate v-model="difficulty" disabled show-text :texts="difficultyTexts" />
          </div>
          <div class="meta-item">
            <span class="meta-label">地形</span>
            <el-rate v-model="terrain" disabled show-text :texts="terrainTexts" />
          </div>
          <div class="meta-item">
            <span class="meta-label">类型</span>
            <el-tag>{{ getTreasureTypeText(treasure.treasureType) }}</el-tag>
          </div>
          <div class="meta-item">
            <span class="meta-label">大小</span>
            <el-tag type="info">{{ getSizeTypeText(treasure.sizeType) }}</el-tag>
          </div>
        </div>

        <div class="treasure-location">
          <el-icon><Location /></el-icon>
          <span>{{ treasure.address || '未知位置' }}</span>
          <span class="distance" v-if="treasure.distance !== undefined">
            ({{ formatDistance(treasure.distance) }})
          </span>
        </div>

        <div class="treasure-stats">
          <div class="stat-item">
            <span class="stat-value">{{ treasure.viewCount }}</span>
            <span class="stat-label">浏览</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ treasure.foundCount }}</span>
            <span class="stat-label">已找到</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ treasure.dnfCount }}</span>
            <span class="stat-label">未找到</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ treasure.favoriteCount }}</span>
            <span class="stat-label">收藏</span>
          </div>
        </div>
      </div>

      <el-divider />

      <div class="desc-section">
        <h3 class="section-title">藏宝描述</h3>
        <p class="treasure-desc">{{ treasure.description || '暂无描述' }}</p>
      </div>

      <el-divider v-if="treasure.hints" />

      <div class="hints-section" v-if="treasure.hints">
        <h3 class="section-title">提示</h3>
        <div class="hints-content">
          <el-icon><Lightbulb /></el-icon>
          <span>{{ treasure.hints }}</span>
        </div>
      </div>

      <el-divider />

      <div class="publisher-section">
        <h3 class="section-title">发布者</h3>
        <div class="publisher-info" @click="goToUserHome">
          <el-avatar :size="48" :src="treasure.publisher?.avatar">
            <el-icon><User /></el-icon>
          </el-avatar>
          <div class="publisher-detail">
            <span class="publisher-name">{{ treasure.publisher?.nickname || treasure.publisher?.username }}</span>
            <span class="publisher-stats">
              Lv.{{ treasure.publisher?.level }} | 
              {{ treasure.publisher?.createdTreasureCount }}个藏宝 | 
              {{ treasure.publisher?.foundTreasureCount }}个发现
            </span>
          </div>
        </div>
      </div>

      <el-divider />

      <div class="comments-section">
        <h3 class="section-title">评论 ({{ commentList.length }})</h3>

        <div class="comment-input-area" v-if="userStore.isLoggedIn">
          <el-input
            v-model="commentContent"
            type="textarea"
            :rows="3"
            placeholder="说点什么..."
          />
          <div class="comment-actions">
            <el-button type="primary" size="small" @click="submitComment" :loading="commentLoading">
              发表评论
            </el-button>
          </div>
        </div>

        <div class="comment-list">
          <div v-if="commentList.length === 0" class="empty-comments">
            <el-empty description="暂无评论" />
          </div>

          <div v-else class="comment-item" v-for="comment in commentList" :key="comment.id">
            <div class="comment-header">
              <el-avatar :size="32" :src="comment.user?.avatar">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="comment-user-info">
                <span class="comment-username">{{ comment.user?.nickname || comment.user?.username }}</span>
                <span class="comment-time">{{ formatRelativeTime(comment.createdTime) }}</span>
              </div>
            </div>
            <div class="comment-content">{{ comment.content }}</div>
            <div class="comment-footer">
              <span class="comment-action" @click="toggleCommentLike(comment)">
                <el-icon><HandThumbUp :fill="comment.isLiked" /></el-icon>
                <span>{{ comment.likeCount || 0 }}</span>
              </span>
              <span class="comment-action" @click="replyToComment(comment)" v-if="userStore.isLoggedIn">
                回复
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="detail-loading" v-else-if="loading">
      <el-empty description="加载中..." />
    </div>

    <div class="detail-error" v-else>
      <el-empty description="藏宝不存在" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useLocationStore } from '@/stores/location'
import { getTreasureDetail, startHunt as apiStartHunt, toggleFavorite } from '@/api/treasure'
import { getComments, createComment, toggleLike as apiToggleLike } from '@/api/social'
import { formatDistance, formatRelativeTime, getTreasureTypeText, getSizeTypeText } from '@/utils'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const locationStore = useLocationStore()

const treasureId = computed(() => Number(route.params.id))
const treasure = ref<any>(null)
const loading = ref(true)
const huntLoading = ref(false)
const isFavorited = ref(false)

const commentList = ref<any[]>([])
const commentContent = ref('')
const commentLoading = ref(false)

const imageList = computed(() => treasure.value?.images || [])
const difficulty = computed(() => treasure.value?.difficulty || 3)
const terrain = computed(() => treasure.value?.terrain || 3)
const isOwner = computed(() => userStore.userInfo?.id === treasure.value?.userId)
const hasActiveHunt = computed(() => treasure.value?.huntStatus?.huntStatus === 0)

const difficultyTexts = ['', '非常简单', '简单', '普通', '困难', '非常困难']
const terrainTexts = ['', '非常平坦', '平坦', '普通', '困难', '非常困难']

const loadTreasureDetail = async () => {
  loading.value = true
  try {
    const res = await getTreasureDetail(treasureId.value, userStore.userInfo?.id)
    treasure.value = res.data
    isFavorited.value = res.data?.isFavorited || false

    if (treasure.value.distance === undefined && locationStore.hasLocation) {
      const mapUtils = await import('@/utils/map')
      treasure.value.distance = mapUtils.calculateDistance(
        locationStore.longitude,
        locationStore.latitude,
        treasure.value.longitude,
        treasure.value.latitude
      )
    }

    await loadComments()
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const loadComments = async () => {
  try {
    const res = await getComments(1, treasureId.value)
    commentList.value = res.data || []
  } catch (error) {
    console.error('加载评论失败:', error)
  }
}

const startHunt = async () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }

  huntLoading.value = true
  try {
    const res = await apiStartHunt(treasureId.value)
    ElMessage.success('开始寻宝！')
    router.push(`/treasure/hunt/${res.data.id}`)
  } catch (error: any) {
    ElMessage.error(error.message || '开始寻宝失败')
  } finally {
    huntLoading.value = false
  }
}

const continueHunt = () => {
  if (treasure.value.huntStatus) {
    router.push(`/treasure/hunt/${treasure.value.huntStatus.huntId}`)
  }
}

const toggleFavorite = async () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }

  try {
    await toggleFavorite(treasureId.value, userStore.userInfo!.id)
    isFavorited.value = !isFavorited.value
    if (isFavorited.value && treasure.value) {
      treasure.value.favoriteCount++
    } else if (treasure.value) {
      treasure.value.favoriteCount = Math.max(0, treasure.value.favoriteCount - 1)
    }
    ElMessage.success(isFavorited.value ? '已收藏' : '已取消收藏')
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const submitComment = async () => {
  if (!commentContent.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  commentLoading.value = true
  try {
    await createComment({
      targetType: 1,
      targetId: treasureId.value,
      content: commentContent.value.trim()
    })
    ElMessage.success('评论成功')
    commentContent.value = ''
    await loadComments()
  } catch (error: any) {
    ElMessage.error(error.message || '评论失败')
  } finally {
    commentLoading.value = false
  }
}

const toggleCommentLike = async (comment: any) => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }

  try {
    await apiToggleLike(3, comment.id)
    comment.isLiked = !comment.isLiked
    comment.likeCount = comment.isLiked ? (comment.likeCount || 0) + 1 : Math.max(0, (comment.likeCount || 0) - 1)
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const replyToComment = (comment: any) => {
  ElMessage.info('回复功能开发中')
}

const shareTreasure = () => {
  ElMessage.info('分享功能开发中')
}

const goToUserHome = () => {
  if (treasure.value.publisher) {
    router.push(`/user/${treasure.value.publisher.id}`)
  }
}

onMounted(() => {
  loadTreasureDetail()
})
</script>

<style lang="scss" scoped>
.treasure-detail-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 20px;
}

.detail-header {
  background: #fff;
  margin-bottom: 10px;

  .image-swipe {
    width: 100%;
    height: 280px;

    .detail-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .header-actions {
    display: flex;
    gap: 12px;
    padding: 16px;
    border-top: 1px solid #eee;
  }
}

.detail-content {
  background: #fff;
  padding: 16px;

  .info-section {
    .treasure-title {
      font-size: 20px;
      font-weight: bold;
      color: #303133;
      margin: 0 0 16px 0;
    }

    .treasure-meta {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      margin-bottom: 16px;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 8px;

        .meta-label {
          color: #909399;
          font-size: 14px;
          white-space: nowrap;
        }
      }
    }

    .treasure-location {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      color: #606266;
      margin-bottom: 16px;

      .distance {
        color: #409eff;
      }
    }

    .treasure-stats {
      display: flex;
      justify-content: space-around;
      padding: 16px 0;
      background: #f5f7fa;
      border-radius: 8px;

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .stat-value {
          font-size: 20px;
          font-weight: bold;
          color: #409eff;
        }

        .stat-label {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 12px 0;
  }

  .desc-section {
    .treasure-desc {
      font-size: 14px;
      color: #606266;
      line-height: 1.8;
      margin: 0;
    }
  }

  .hints-section {
    .hints-content {
      display: flex;
      gap: 8px;
      padding: 12px 16px;
      background: #fdf6ec;
      border-radius: 8px;
      color: #e6a23c;
      font-size: 14px;

      .el-icon {
        flex-shrink: 0;
      }
    }
  }

  .publisher-section {
    .publisher-info {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      padding: 8px;
      border-radius: 8px;
      transition: background 0.3s;

      &:hover {
        background: #f5f7fa;
      }

      .publisher-detail {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .publisher-name {
          font-size: 15px;
          font-weight: 500;
          color: #303133;
        }

        .publisher-stats {
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }

  .comments-section {
    .comment-input-area {
      margin-bottom: 16px;

      .comment-actions {
        display: flex;
        justify-content: flex-end;
        margin-top: 8px;
      }
    }

    .comment-list {
      .comment-item {
        padding: 12px 0;
        border-bottom: 1px solid #eee;

        &:last-child {
          border-bottom: none;
        }

        .comment-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;

          .comment-user-info {
            display: flex;
            flex-direction: column;
            gap: 2px;

            .comment-username {
              font-size: 14px;
              font-weight: 500;
              color: #303133;
            }

            .comment-time {
              font-size: 12px;
              color: #909399;
            }
          }
        }

        .comment-content {
          font-size: 14px;
          color: #606266;
          line-height: 1.6;
          margin-bottom: 8px;
        }

        .comment-footer {
          display: flex;
          gap: 20px;
          font-size: 12px;
          color: #909399;

          .comment-action {
            display: flex;
            align-items: center;
            gap: 4px;
            cursor: pointer;
            transition: color 0.3s;

            &:hover {
              color: #409eff;
            }
          }
        }
      }
    }
  }
}
</style>
