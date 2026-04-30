<template>
  <div class="log-detail-container">
    <div class="page-header">
      <el-page-header @back="goBack">
        <template #content>
          <span class="page-title">动态详情</span>
        </template>
      </el-page-header>
    </div>

    <div class="log-detail-content" v-if="logDetail">
      <el-card class="log-card">
        <div class="log-header" @click="goToUserHome(logDetail.user?.id)">
          <el-avatar :size="48" :src="logDetail.user?.avatar">
            <el-icon><User /></el-icon>
          </el-avatar>
          <div class="log-user-info">
            <div class="user-name-row">
              <span class="user-name">{{ logDetail.user?.nickname || logDetail.user?.username }}</span>
              <el-tag v-if="logDetail.logType !== 3" :type="getLogTypeTagType(logDetail.logType)" size="small">
                {{ getLogTypeText(logDetail.logType) }}
              </el-tag>
            </div>
            <span class="post-time">{{ formatRelativeTime(logDetail.createdTime) }}</span>
          </div>
          <div class="log-actions" @click.stop>
            <el-dropdown @command="handleLogAction">
              <el-icon><MoreFilled /></el-icon>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="report" v-if="userStore.isLoggedIn && userStore.userInfo?.id !== logDetail.userId">
                    举报
                  </el-dropdown-item>
                  <el-dropdown-item command="copy">复制链接</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>

        <div class="log-body">
          <p class="log-content">{{ logDetail.content }}</p>

          <div class="log-images" v-if="logDetail.images?.length">
            <el-image
              v-for="(img, idx) in logDetail.images"
              :key="idx"
              :src="img.imageUrl || img.thumbnailUrl"
              :preview-src-list="logDetail.images.map((i: any) => i.imageUrl || i.thumbnailUrl)"
              fit="cover"
              class="log-image"
            />
          </div>

          <div class="log-treasure" v-if="logDetail.targetTreasure">
            <div class="treasure-link" @click="goToTreasure(logDetail.targetTreasure.id)">
              <el-icon><Box /></el-icon>
              <span class="treasure-label">关联藏宝:</span>
              <span class="treasure-name">{{ logDetail.targetTreasure.title }}</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </div>

        <div class="log-footer">
          <div class="log-stats">
            <div class="stat-item" @click="toggleLike" :class="{ liked: logDetail.isLiked }">
              <el-icon><HandThumbUp :fill="logDetail.isLiked" /></el-icon>
              <span>{{ logDetail.likeCount || 0 }}</span>
            </div>
            <div class="stat-item">
              <el-icon><ChatDotRound /></el-icon>
              <span>{{ logDetail.commentCount || 0 }}</span>
            </div>
            <div class="stat-item" @click="shareLog">
              <el-icon><Share /></el-icon>
              <span>分享</span>
            </div>
          </div>
        </div>
      </el-card>

      <div class="comments-section">
        <h3 class="section-title">评论 ({{ comments.length }})</h3>

        <div class="comment-input-area" v-if="userStore.isLoggedIn">
          <el-avatar :size="32" :src="userStore.userInfo?.avatar">
            <el-icon><User /></el-icon>
          </el-avatar>
          <el-input
            v-model="commentContent"
            type="textarea"
            :rows="2"
            placeholder="说点什么..."
            :maxlength="500"
          />
          <el-button type="primary" size="small" @click="submitComment" :loading="commentLoading">
            发表
          </el-button>
        </div>

        <div class="comment-list">
          <el-empty v-if="comments.length === 0" description="暂无评论" />

          <div v-for="comment in comments" :key="comment.id" class="comment-item">
            <el-avatar :size="32" :src="comment.user?.avatar" @click="goToUserHome(comment.user?.id)">
              <el-icon><User /></el-icon>
            </el-avatar>
            <div class="comment-content">
              <div class="comment-header">
                <span class="comment-username" @click="goToUserHome(comment.user?.id)">
                  {{ comment.user?.nickname || comment.user?.username }}
                </span>
                <span class="comment-time">{{ formatRelativeTime(comment.createdTime) }}</span>
              </div>
              <p class="comment-text">{{ comment.content }}</p>
              <div class="comment-actions">
                <div class="action-item" @click="toggleCommentLike(comment)" :class="{ liked: comment.isLiked }">
                  <el-icon size="14"><HandThumbUp :fill="comment.isLiked" /></el-icon>
                  <span>{{ comment.likeCount || 0 }}</span>
                </div>
                <div class="action-item" @click="replyToComment(comment)" v-if="userStore.isLoggedIn">
                  回复
                </div>
                <div class="action-item" v-if="userStore.isLoggedIn && userStore.userInfo?.id !== comment.userId" @click="reportComment(comment)">
                  举报
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="loading-state" v-else-if="loading">
      <el-empty description="加载中..." />
    </div>

    <div class="error-state" v-else>
      <el-empty description="动态不存在或已被删除" />
    </div>

    <div class="report-dialog">
      <el-dialog
        v-model="reportDialogVisible"
        title="举报"
        width="90%"
      >
        <el-radio-group v-model="reportReason">
          <el-radio :value="1">违规内容</el-radio>
          <el-radio :value="2">广告信息</el-radio>
          <el-radio :value="3">垃圾内容</el-radio>
          <el-radio :value="4">其他</el-radio>
        </el-radio-group>
        <el-input
          v-if="reportReason === 4"
          v-model="reportReasonText"
          type="textarea"
          :rows="2"
          placeholder="请描述举报原因"
          style="margin-top: 12px"
        />
        <template #footer>
          <el-button @click="reportDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitReport" :loading="reportLoading">提交</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getLogDetail, getComments, createComment, toggleLike, reportLog as apiReportLog } from '@/api/social'
import { formatRelativeTime } from '@/utils'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const logId = computed(() => Number(route.params.id))
const logDetail = ref<any>(null)
const comments = ref<any[]>([])
const loading = ref(false)
const commentContent = ref('')
const commentLoading = ref(false)

const reportDialogVisible = ref(false)
const reportReason = ref(1)
const reportReasonText = ref('')
const reportLoading = ref(false)
const reportTarget = ref<any>(null)
const reportTargetType = ref<number>(2)

const getLogTypeText = (type: number) => {
  const texts: Record<number, string> = {
    1: '寻宝日志',
    2: '藏宝分享',
    3: '心情吐槽'
  }
  return texts[type] || '其他'
}

const getLogTypeTagType = (type: number) => {
  const types: Record<number, string> = {
    1: 'primary',
    2: 'success',
    3: 'warning'
  }
  return types[type] || 'info'
}

const loadLogDetail = async () => {
  loading.value = true
  try {
    const res = await getLogDetail(logId.value)
    logDetail.value = res.data

    // 加载评论
    await loadComments()
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const loadComments = async () => {
  try {
    const res = await getComments(2, logId.value)
    comments.value = res.data || []
  } catch (error) {
    console.error('加载评论失败:', error)
  }
}

const toggleLike = async () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }

  try {
    await toggleLike(2, logId.value)
    logDetail.value.isLiked = !logDetail.value.isLiked
    logDetail.value.likeCount = logDetail.value.isLiked
      ? (logDetail.value.likeCount || 0) + 1
      : Math.max(0, (logDetail.value.likeCount || 0) - 1)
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
      targetType: 2,
      targetId: logId.value,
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
    await toggleLike(3, comment.id)
    comment.isLiked = !comment.isLiked
    comment.likeCount = comment.isLiked
      ? (comment.likeCount || 0) + 1
      : Math.max(0, (comment.likeCount || 0) - 1)
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const replyToComment = (comment: any) => {
  ElMessage.info('回复功能开发中')
}

const handleLogAction = (command: string) => {
  switch (command) {
    case 'report':
      reportTarget.value = logDetail.value
      reportTargetType.value = 3
      reportReason.value = 1
      reportReasonText.value = ''
      reportDialogVisible.value = true
      break
    case 'copy':
      navigator.clipboard.writeText(window.location.href).then(() => {
        ElMessage.success('链接已复制')
      }).catch(() => {
        ElMessage.warning('复制失败，请手动复制')
      })
      break
  }
}

const reportComment = (comment: any) => {
  reportTarget.value = comment
  reportTargetType.value = 4
  reportReason.value = 1
  reportReasonText.value = ''
  reportDialogVisible.value = true
}

const submitReport = async () => {
  if (reportReason.value === 4 && !reportReasonText.value.trim()) {
    ElMessage.warning('请输入举报原因')
    return
  }

  reportLoading.value = true
  try {
    await apiReportLog({
      reportType: reportTargetType.value,
      targetId: reportTarget.value.id,
      reason: reportReason.value === 4 ? reportReasonText.value : `举报类型: ${reportReason.value}`
    })
    ElMessage.success('举报已提交')
    reportDialogVisible.value = false
  } catch (error: any) {
    ElMessage.error(error.message || '举报失败')
  } finally {
    reportLoading.value = false
  }
}

const shareLog = () => {
  ElMessage.info('分享功能开发中')
}

const goToTreasure = (id: number) => {
  router.push(`/treasure/${id}`)
}

const goToUserHome = (userId?: number) => {
  if (userId) {
    router.push(`/user/${userId}`)
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadLogDetail()
})
</script>

<style lang="scss" scoped>
.log-detail-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 20px;
}

.page-header {
  background: #fff;
  border-bottom: 1px solid #eee;

  .page-title {
    font-size: 16px;
    font-weight: 600;
  }
}

.log-detail-content {
  padding: 12px;
}

.log-card {
  margin-bottom: 12px;

  .log-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid #f5f7fa;
    margin-bottom: 12px;

    .log-user-info {
      flex: 1;
      min-width: 0;

      .user-name-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;

        .user-name {
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;

          &:hover {
            color: #409eff;
          }
        }
      }

      .post-time {
        font-size: 12px;
        color: #909399;
      }
    }

    .log-actions {
      cursor: pointer;
      color: #909399;

      &:hover {
        color: #606266;
      }
    }
  }

  .log-body {
    .log-content {
      font-size: 15px;
      color: #303133;
      line-height: 1.8;
      margin: 0 0 16px 0;
    }

    .log-images {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;

      .log-image {
        width: calc(33.33% - 6px);
        padding-top: calc(33.33% - 6px);
        position: relative;
        border-radius: 4px;
        overflow: hidden;

        :deep(img) {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }
    }

    .log-treasure {
      .treasure-link {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px;
        background: #ecf5ff;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: #d9ecff;
        }

        .treasure-label {
          font-size: 13px;
          color: #909399;
        }

        .treasure-name {
          flex: 1;
          font-size: 14px;
          color: #409eff;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }

  .log-footer {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid #f5f7fa;

    .log-stats {
      display: flex;
      gap: 24px;

      .stat-item {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 14px;
        color: #606266;
        cursor: pointer;
        transition: color 0.3s;

        &:hover {
          color: #409eff;
        }

        &.liked {
          color: #f56c6c;
        }
      }
    }
  }
}

.comments-section {
  .section-title {
    font-size: 15px;
    font-weight: 600;
    margin: 0 0 12px 0;
    padding-left: 8px;
    border-left: 3px solid #409eff;
  }

  .comment-input-area {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
    padding: 12px;
    background: #fff;
    border-radius: 8px;

    :deep(.el-textarea) {
      flex: 1;
    }
  }

  .comment-list {
    .comment-item {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
      padding: 12px;
      background: #fff;
      border-radius: 8px;

      .comment-content {
        flex: 1;
        min-width: 0;

        .comment-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;

          .comment-username {
            font-size: 14px;
            font-weight: 500;
            color: #303133;
            cursor: pointer;

            &:hover {
              color: #409eff;
            }
          }

          .comment-time {
            font-size: 12px;
            color: #909399;
          }
        }

        .comment-text {
          font-size: 14px;
          color: #606266;
          line-height: 1.6;
          margin: 0 0 8px 0;
        }

        .comment-actions {
          display: flex;
          gap: 16px;

          .action-item {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 12px;
            color: #909399;
            cursor: pointer;
            transition: color 0.3s;

            &:hover {
              color: #409eff;
            }

            &.liked {
              color: #f56c6c;
            }
          }
        }
      }
    }
  }
}

.loading-state,
.error-state {
  padding: 40px 16px;
}
</style>
