<template>
  <div class="log-container">
    <div class="log-header">
      <div class="header-title">
        <h2>社交广场</h2>
        <p>分享寻宝故事，交流藏宝心得</p>
      </div>
      <el-button type="primary" @click="goToCreate" v-if="userStore.isLoggedIn">
        <el-icon><Edit /></el-icon>
        发布动态
      </el-button>
    </div>

    <div class="log-tabs">
      <el-tabs v-model="activeTab" type="card" @tab-change="handleTabChange">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="寻宝日志" name="hunt" />
        <el-tab-pane label="藏宝分享" name="treasure" />
        <el-tab-pane label="心情吐槽" name="mood" />
      </el-tabs>
    </div>

    <div class="log-list">
      <el-empty v-if="logList.length === 0 && !loading" description="暂无动态" />

      <el-card
        v-for="log in logList"
        :key="log.id"
        class="log-card"
        shadow="hover"
      >
        <div class="log-header-info" @click="goToLogDetail(log)">
          <el-avatar :size="40" :src="log.user?.avatar">
            <el-icon><User /></el-icon>
          </el-avatar>
          <div class="log-user-info">
            <div class="user-name-row">
              <span class="user-name">{{ log.user?.nickname || log.user?.username }}</span>
              <el-tag v-if="log.targetTreasure" :type="getLogTypeTagType(log.logType)" size="small">
                {{ getLogTypeText(log.logType) }}
              </el-tag>
            </div>
            <span class="post-time">{{ formatRelativeTime(log.createdTime) }}</span>
          </div>
        </div>

        <div class="log-content" @click="goToLogDetail(log)">
          <p class="log-text">{{ log.content }}</p>

          <div class="log-images" v-if="log.images?.length">
            <div
              v-for="(img, idx) in log.images.slice(0, 9)"
              :key="idx"
              class="log-image"
              :class="{ single: log.images.length === 1 }"
            >
              <img :src="img.imageUrl || img.thumbnailUrl" :alt="`图片${idx + 1}`" />
            </div>
            <div v-if="log.images.length > 9" class="more-images">
              +{{ log.images.length - 9 }}
            </div>
          </div>

          <div class="log-treasure" v-if="log.targetTreasure">
            <div class="treasure-link" @click.stop="goToTreasure(log.targetTreasure.id)">
              <el-icon><Box /></el-icon>
              <span>{{ log.targetTreasure.title }}</span>
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </div>

        <div class="log-footer">
          <div class="log-actions">
            <div class="action-item" @click="toggleLike(log)" :class="{ liked: log.isLiked }">
              <el-icon><HandThumbUp :fill="log.isLiked" /></el-icon>
              <span>{{ log.likeCount || 0 }}</span>
            </div>
            <div class="action-item" @click="goToLogDetail(log)">
              <el-icon><ChatDotRound /></el-icon>
              <span>{{ log.commentCount || 0 }}</span>
            </div>
            <div class="action-item" @click="shareLog(log)">
              <el-icon><Share /></el-icon>
              <span>分享</span>
            </div>
            <div class="action-item" @click="reportLog(log)">
              <el-icon><Warning /></el-icon>
              <span>举报</span>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="load-more" v-if="hasMore">
      <el-button @click="loadMoreLogs" :loading="loading">
        {{ loading ? '加载中...' : '加载更多' }}
      </el-button>
    </div>

    <Tabbar />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getLogs, toggleLike, reportLog as apiReportLog } from '@/api/social'
import { formatRelativeTime } from '@/utils'
import Tabbar from '@/components/TabBar.vue'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('all')
const logList = ref<any[]>([])
const loading = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = 10

const getLogTypeMap = () => ({
  all: undefined,
  hunt: 1,
  treasure: 2,
  mood: 3
})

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

const loadLogs = async (reset: boolean = true) => {
  if (loading.value) return

  if (reset) {
    page.value = 1
    logList.value = []
    hasMore.value = true
  }

  loading.value = true
  try {
    const logType = getLogTypeMap()[activeTab.value as keyof ReturnType<typeof getLogTypeMap>]
    const res = await getLogs(page.value, pageSize, logType)
    const data = res.data || {}

    const items = data.items || []
    logList.value = [...logList.value, ...items]
    hasMore.value = items.length === pageSize

    if (hasMore.value) {
      page.value++
    }
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  loadLogs(true)
}

const loadMoreLogs = () => {
  loadLogs(false)
}

const goToCreate = () => {
  router.push('/log/create')
}

const goToLogDetail = (log: any) => {
  router.push(`/log/${log.id}`)
}

const goToTreasure = (treasureId: number) => {
  router.push(`/treasure/${treasureId}`)
}

const toggleLike = async (log: any) => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }

  try {
    await toggleLike(2, log.id)
    log.isLiked = !log.isLiked
    log.likeCount = log.isLiked ? (log.likeCount || 0) + 1 : Math.max(0, (log.likeCount || 0) - 1)
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const shareLog = (log: any) => {
  ElMessage.info('分享功能开发中')
}

const reportLog = async (log: any) => {
  await ElMessageBox.prompt('请输入举报原因：', '举报', {
    confirmButtonText: '提交',
    cancelButtonText: '取消',
    inputPattern: /.+/,
    inputErrorMessage: '请输入举报原因'
  }).then(async ({ value }) => {
    try {
      await apiReportLog({
        reportType: 3,
        targetId: log.id,
        reason: value
      })
      ElMessage.success('举报已提交')
    } catch (error: any) {
      ElMessage.error(error.message || '举报失败')
    }
  }).catch(() => {
    // 用户取消
  })
}

onMounted(() => {
  loadLogs()
})
</script>

<style lang="scss" scoped>
.log-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 70px;
}

.log-header {
  background: #fff;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;

  .header-title {
    h2 {
      margin: 0 0 4px 0;
      font-size: 18px;
      color: #303133;
    }

    p {
      margin: 0;
      font-size: 12px;
      color: #909399;
    }
  }
}

.log-tabs {
  background: #fff;
  padding: 0 16px;
  margin-bottom: 10px;

  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
}

.log-list {
  padding: 0 16px;

  .log-card {
    margin-bottom: 12px;

    .log-header-info {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;
      cursor: pointer;

      .log-user-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;

        .user-name-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;

          .user-name {
            font-size: 15px;
            font-weight: 500;
            color: #303133;
          }
        }

        .post-time {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .log-content {
      cursor: pointer;

      .log-text {
        font-size: 14px;
        color: #303133;
        line-height: 1.6;
        margin: 0 0 12px 0;
      }

      .log-images {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-bottom: 12px;

        .log-image {
          width: calc(33.33% - 3px);
          padding-top: calc(33.33% - 3px);
          position: relative;
          border-radius: 4px;
          overflow: hidden;

          &.single {
            width: 60%;
            padding-top: 60%;
          }

          img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }

        .more-images {
          position: absolute;
          bottom: 0;
          right: 0;
          background: rgba(0, 0, 0, 0.6);
          color: #fff;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 14px;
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
          color: #409eff;
          cursor: pointer;
          transition: background 0.3s;

          &:hover {
            background: #d9ecff;
          }

          span {
            flex: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }

    .log-footer {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #f5f7fa;

      .log-actions {
        display: flex;
        gap: 20px;

        .action-item {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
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
}

.load-more {
  text-align: center;
  padding: 16px;
}
</style>
