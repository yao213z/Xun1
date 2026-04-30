<template>
  <div class="hunts-container">
    <div class="hunt-tabs">
      <el-tabs v-model="activeTab" type="card" @tab-change="handleTabChange">
        <el-tab-pane label="进行中" name="active">
          <template #label>
            <span>进行中</span>
            <el-badge :value="tabCounts.active" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
        <el-tab-pane label="已完成" name="completed">
          <template #label>
            <span>已完成</span>
            <el-badge :value="tabCounts.completed" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
        <el-tab-pane label="未找到" name="dnf">
          <template #label>
            <span>未找到</span>
            <el-badge :value="tabCounts.dnf" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div class="hunt-list">
      <el-empty v-if="huntList.length === 0 && !loading" description="暂无寻宝记录" />

      <el-card
        v-for="hunt in huntList"
        :key="hunt.id"
        class="hunt-card"
        shadow="hover"
      >
        <div class="hunt-content" @click="goToHunt(hunt)">
          <div class="hunt-cover">
            <img
              v-if="hunt.treasure?.images?.length"
              :src="hunt.treasure?.images[0]?.thumbnailUrl || hunt.treasure?.images[0]?.imageUrl"
              :alt="hunt.treasure?.title"
            />
            <div class="no-image" v-else>
              <el-icon size="32"><Picture /></el-icon>
            </div>
          </div>

          <div class="hunt-info">
            <div class="hunt-header">
              <h3 class="hunt-title">{{ hunt.treasure?.title || '未知藏宝' }}</h3>
              <el-tag :type="getStatusTagType(hunt.huntStatus)" size="small">
                {{ getStatusText(hunt.huntStatus) }}
              </el-tag>
            </div>

            <div class="hunt-meta">
              <span class="meta-item">
                <el-icon size="12"><Compass /></el-icon>
                进度: {{ hunt.currentClueLevel || 0 }} / {{ hunt.totalClues || 0 }} 层线索
              </span>
              <span class="meta-item" v-if="hunt.pointsEarned">
                <el-icon size="12"><Coin /></el-icon>
                获得 {{ hunt.pointsEarned }} 积分
              </span>
            </div>

            <div class="hunt-time">
              <span>开始时间: {{ hunt.startTime }}</span>
              <span v-if="hunt.endTime">结束时间: {{ hunt.endTime }}</span>
            </div>

            <div class="hunt-rating" v-if="hunt.rating && hunt.huntStatus === 1">
              <el-rate v-model="hunt.rating" disabled :max="5" />
            </div>
          </div>
        </div>

        <div class="hunt-actions" @click.stop>
          <el-button
            v-if="hunt.huntStatus === 0"
            type="primary"
            size="small"
            @click="continueHunt(hunt)"
          >
            继续寻宝
          </el-button>
          <el-button
            v-if="hunt.huntStatus === 0"
            size="small"
            type="danger"
            @click="abandonHunt(hunt)"
          >
            放弃
          </el-button>
          <el-button
            v-if="hunt.huntStatus !== 0"
            size="small"
            @click="viewLog(hunt)"
          >
            查看日志
          </el-button>
        </div>
      </el-card>
    </div>

    <div class="load-more" v-if="hasMore">
      <el-button @click="loadMoreHunts" :loading="loading">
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
import { getUserHunts, abandonHunt as apiAbandonHunt } from '@/api/hunt'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('active')
const huntList = ref<any[]>([])
const loading = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = 10

const tabCounts = ref({
  active: 0,
  completed: 0,
  dnf: 0
})

const getStatusMap = () => ({
  active: [0],
  completed: [1],
  dnf: [2]
})

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    0: '进行中',
    1: '已完成',
    2: '未找到'
  }
  return texts[status] || '未知'
}

const getStatusTagType = (status: number) => {
  const types: Record<number, string> = {
    0: 'warning',
    1: 'success',
    2: 'info'
  }
  return types[status] || 'info'
}

const loadHunts = async (reset: boolean = true) => {
  if (loading.value) return

  if (reset) {
    page.value = 1
    huntList.value = []
    hasMore.value = true
  }

  loading.value = true
  try {
    const statuses = getStatusMap()[activeTab.value as keyof ReturnType<typeof getStatusMap>]
    const res = await getUserHunts(userStore.userInfo!.id, page.value, pageSize, statuses)
    const data = res.data || {}

    if (reset) {
      tabCounts.value = {
        active: data.activeCount || 0,
        completed: data.completedCount || 0,
        dnf: data.dnfCount || 0
      }
    }

    const items = data.items || []
    huntList.value = [...huntList.value, ...items]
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
  loadHunts(true)
}

const loadMoreHunts = () => {
  loadHunts(false)
}

const goToHunt = (hunt: any) => {
  if (hunt.huntStatus === 0) {
    router.push(`/treasure/hunt/${hunt.id}`)
  } else if (hunt.treasureId) {
    router.push(`/treasure/${hunt.treasureId}`)
  }
}

const continueHunt = (hunt: any) => {
  router.push(`/treasure/hunt/${hunt.id}`)
}

const abandonHunt = async (hunt: any) => {
  await ElMessageBox.confirm('确定要放弃本次寻宝吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    await apiAbandonHunt(hunt.id)
    ElMessage.success('已放弃寻宝')
    loadHunts()
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const viewLog = (hunt: any) => {
  ElMessage.info('日志详情功能开发中')
}

onMounted(() => {
  loadHunts()
})
</script>

<style lang="scss" scoped>
.hunts-container {
  padding-bottom: 20px;
}

.hunt-tabs {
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

.hunt-card {
  margin-bottom: 12px;

  .hunt-content {
    display: flex;
    gap: 16px;
    cursor: pointer;
  }

  .hunt-cover {
    width: 100px;
    height: 75px;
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

  .hunt-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;

    .hunt-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 8px;

      .hunt-title {
        flex: 1;
        font-size: 15px;
        font-weight: 600;
        margin: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .hunt-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 8px;
      font-size: 13px;
      color: #606266;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }

    .hunt-time {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 12px;
      color: #909399;
      margin-bottom: 8px;
    }
  }

  .hunt-actions {
    display: flex;
    gap: 12px;
    padding-top: 12px;
    border-top: 1px solid #f5f7fa;
    margin-top: 12px;
  }
}

.load-more {
  text-align: center;
  padding: 16px;
}
</style>
