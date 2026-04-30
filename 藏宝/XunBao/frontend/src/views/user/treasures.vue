<template>
  <div class="treasures-container">
    <div class="treasure-tabs">
      <el-tabs v-model="activeTab" type="card" @tab-change="handleTabChange">
        <el-tab-pane label="全部" name="all">
          <template #label>
            <span>全部</span>
            <el-badge :value="tabCounts.all" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
        <el-tab-pane label="草稿" name="draft">
          <template #label>
            <span>草稿</span>
            <el-badge :value="tabCounts.draft" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
        <el-tab-pane label="审核中" name="pending">
          <template #label>
            <span>审核中</span>
            <el-badge :value="tabCounts.pending" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
        <el-tab-pane label="已发布" name="published">
          <template #label>
            <span>已发布</span>
            <el-badge :value="tabCounts.published" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
        <el-tab-pane label="已下线" name="offline">
          <template #label>
            <span>已下线</span>
            <el-badge :value="tabCounts.offline" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div class="treasure-list">
      <el-empty v-if="treasureList.length === 0 && !loading" description="暂无藏宝" />

      <el-card
        v-for="treasure in treasureList"
        :key="treasure.id"
        class="treasure-card"
        shadow="hover"
        @click="goToDetail(treasure)"
      >
        <div class="treasure-content">
          <div class="treasure-cover">
            <img
              v-if="treasure.images?.length"
              :src="treasure.images[0]?.thumbnailUrl || treasure.images[0]?.imageUrl"
              :alt="treasure.title"
            />
            <div class="no-image" v-else>
              <el-icon size="32"><Picture /></el-icon>
            </div>
          </div>

          <div class="treasure-info">
            <div class="treasure-header">
              <h3 class="treasure-title">{{ treasure.title }}</h3>
              <el-tag :type="getStatusTagType(treasure.status)" size="small">
                {{ getStatusText(treasure.status) }}
              </el-tag>
            </div>

            <div class="treasure-meta">
              <el-tag :type="getDifficultyTagType(treasure.difficulty)" size="small">
                {{ getDifficultyText(treasure.difficulty) }}
              </el-tag>
              <span class="meta-item">
                <el-icon size="12"><Location /></el-icon>
                {{ treasure.address || '未知位置' }}
              </span>
            </div>

            <div class="treasure-stats">
              <span class="stat-item">
                <el-icon size="12"><View /></el-icon>
                {{ treasure.viewCount || 0 }}
              </span>
              <span class="stat-item">
                <el-icon size="12"><Star /></el-icon>
                {{ treasure.favoriteCount || 0 }}
              </span>
              <span class="stat-item">
                <el-icon size="12"><Medal /></el-icon>
                {{ treasure.foundCount || 0 }}人找到
              </span>
            </div>

            <div class="treasure-footer">
              <span class="create-time">发布于: {{ treasure.createdTime }}</span>
              <div class="card-actions" @click.stop>
                <el-button
                  v-if="treasure.status === 0"
                  type="primary"
                  size="small"
                  @click="submitForAudit(treasure)"
                >
                  提交审核
                </el-button>
                <el-button
                  v-if="treasure.status === 0 || treasure.status === 5"
                  size="small"
                  @click="editTreasure(treasure)"
                >
                  编辑
                </el-button>
                <el-button
                  v-if="treasure.status === 2"
                  size="small"
                  type="danger"
                  @click="offlineTreasure(treasure)"
                >
                  下线
                </el-button>
                <el-button
                  size="small"
                  @click="deleteTreasure(treasure)"
                  type="danger"
                  plain
                >
                  删除
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="load-more" v-if="hasMore">
      <el-button @click="loadMoreTreasures" :loading="loading">
        {{ loading ? '加载中...' : '加载更多' }}
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getUserTreasures, updateTreasureStatus, deleteTreasure as apiDeleteTreasure } from '@/api/treasure'
import { getDifficultyText, formatDistance } from '@/utils'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('all')
const treasureList = ref<any[]>([])
const loading = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = 10

const tabCounts = ref({
  all: 0,
  draft: 0,
  pending: 0,
  published: 0,
  offline: 0
})

const getStatusMap = () => ({
  all: undefined,
  draft: 0,
  pending: 1,
  published: 2,
  offline: 5
})

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    0: '草稿',
    1: '审核中',
    2: '已发布',
    3: '审核不通过',
    5: '已下线'
  }
  return texts[status] || '未知'
}

const getStatusTagType = (status: number) => {
  const types: Record<number, string> = {
    0: 'info',
    1: 'warning',
    2: 'success',
    3: 'danger',
    5: 'info'
  }
  return types[status] || 'info'
}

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

const loadTreasures = async (reset: boolean = true) => {
  if (loading.value) return

  if (reset) {
    page.value = 1
    treasureList.value = []
    hasMore.value = true
  }

  loading.value = true
  try {
    const status = getStatusMap()[activeTab.value as keyof ReturnType<typeof getStatusMap>]
    const res = await getUserTreasures(userStore.userInfo!.id, page.value, pageSize, status)
    const data = res.data || {}

    if (reset) {
      tabCounts.value = {
        all: data.total || 0,
        draft: data.draftCount || 0,
        pending: data.pendingCount || 0,
        published: data.publishedCount || 0,
        offline: data.offlineCount || 0
      }
    }

    const items = data.items || []
    treasureList.value = [...treasureList.value, ...items]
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
  loadTreasures(true)
}

const loadMoreTreasures = () => {
  loadTreasures(false)
}

const goToDetail = (treasure: any) => {
  router.push(`/treasure/${treasure.id}`)
}

const editTreasure = (treasure: any) => {
  ElMessage.info('编辑功能开发中')
}

const submitForAudit = async (treasure: any) => {
  await ElMessageBox.confirm('确定要提交审核吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    await updateTreasureStatus(treasure.id, 1)
    ElMessage.success('已提交审核')
    loadTreasures()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const offlineTreasure = async (treasure: any) => {
  await ElMessageBox.confirm('确定要下线此藏宝吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    await updateTreasureStatus(treasure.id, 5)
    ElMessage.success('已下线')
    loadTreasures()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const deleteTreasure = async (treasure: any) => {
  await ElMessageBox.confirm('确定要删除此藏宝吗？此操作不可恢复。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    await apiDeleteTreasure(treasure.id)
    ElMessage.success('已删除')
    loadTreasures()
  } catch (error: any) {
    ElMessage.error(error.message || '删除失败')
  }
}

onMounted(() => {
  loadTreasures()
})
</script>

<style lang="scss" scoped>
.treasures-container {
  padding-bottom: 20px;
}

.treasure-tabs {
  margin-bottom: 16px;

  :deep(.el-tabs__header) {
    margin-bottom: 12px;
  }

  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }

  :deep(.el-tabs__item) {
    padding: 0 20px;
    height: 40px;
    line-height: 40px;

    .tab-badge {
      margin-left: 8px;
    }
  }
}

.treasure-card {
  margin-bottom: 12px;
  cursor: pointer;

  .treasure-content {
    display: flex;
    gap: 16px;
  }

  .treasure-cover {
    width: 120px;
    height: 90px;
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

  .treasure-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;

    .treasure-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 8px;

      .treasure-title {
        flex: 1;
        font-size: 15px;
        font-weight: 600;
        margin: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .treasure-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
      font-size: 13px;
      color: #909399;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .treasure-stats {
      display: flex;
      gap: 16px;
      margin-bottom: 8px;
      font-size: 13px;
      color: #909399;

      .stat-item {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }

    .treasure-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;

      .create-time {
        font-size: 12px;
        color: #c0c4cc;
      }

      .card-actions {
        display: flex;
        gap: 8px;
      }
    }
  }
}

.load-more {
  text-align: center;
  padding: 16px;
}
</style>
