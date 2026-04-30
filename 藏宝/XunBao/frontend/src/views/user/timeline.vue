<template>
  <div class="timeline-container">
    <div class="timeline-header">
      <h2>动态时间轴</h2>
      <p>记录您的每一次探索和发现</p>
    </div>

    <div class="timeline-content">
      <el-empty v-if="activities.length === 0 && !loading" description="暂无动态" />

      <el-timeline>
        <el-timeline-item
          v-for="activity in activities"
          :key="activity.id"
          :timestamp="activity.time"
          placement="top"
          :type="getActivityType(activity.type)"
          :color="getActivityColor(activity.type)"
        >
          <el-card shadow="hover">
            <div class="timeline-item-content">
              <div class="activity-header">
                <el-icon :size="20" :color="getActivityColor(activity.type)">
                  <component :is="getActivityIcon(activity.type)" />
                </el-icon>
                <span class="activity-title">{{ activity.title }}</span>
              </div>
              <div class="activity-body">
                <p class="activity-desc">{{ activity.description }}</p>
                <div class="activity-meta" v-if="activity.points || activity.badgeName">
                  <el-tag v-if="activity.points" type="success" size="small">
                    +{{ activity.points }} 积分
                  </el-tag>
                  <el-tag v-if="activity.badgeName" type="warning" size="small">
                    获得徽章: {{ activity.badgeName }}
                  </el-tag>
                </div>
                <div class="activity-link" v-if="activity.targetType && activity.targetId" @click="goToTarget(activity)">
                  <el-icon><ArrowRight /></el-icon>
                  查看详情
                </div>
              </div>
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </div>

    <div class="load-more" v-if="hasMore">
      <el-button @click="loadMoreActivities" :loading="loading">
        {{ loading ? '加载中...' : '加载更多' }}
      </el-button>
    </div>

    <Tabbar />
  </div>
</template>

<script setup lang="ts">
import { ref, h, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import Tabbar from '@/components/TabBar.vue'

const router = useRouter()
const userStore = useUserStore()

const activities = ref<any[]>([])
const loading = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = 10

const getActivityType = (type: string) => {
  const types: Record<string, string> = {
    treasure_create: 'primary',
    treasure_found: 'success',
    hunt_start: 'warning',
    badge_earned: 'danger',
    sign_in: 'info',
    social_post: 'primary',
    favorite: 'warning',
    follow: 'info'
  }
  return types[type] || 'primary'
}

const getActivityColor = (type: string) => {
  const colors: Record<string, string> = {
    treasure_create: '#409eff',
    treasure_found: '#67c23a',
    hunt_start: '#e6a23c',
    badge_earned: '#f56c6c',
    sign_in: '#909399',
    social_post: '#409eff',
    favorite: '#e6a23c',
    follow: '#909399'
  }
  return colors[type] || '#409eff'
}

const getActivityIcon = (type: string) => {
  const icons: Record<string, any> = {
    treasure_create: 'Box',
    treasure_found: 'Medal',
    hunt_start: 'Compass',
    badge_earned: 'Trophy',
    sign_in: 'Calendar',
    social_post: 'Edit',
    favorite: 'Star',
    follow: 'User'
  }
  return icons[type] || 'Clock'
}

const loadActivities = async (reset: boolean = true) => {
  if (loading.value) return

  if (reset) {
    page.value = 1
    activities.value = []
    hasMore.value = true
  }

  loading.value = true
  try {
    // 模拟数据
    if (reset) {
      activities.value = [
        {
          id: 1,
          type: 'treasure_found',
          title: '找到宝藏',
          description: '恭喜您成功找到「市中心公园宝藏探索」！',
          time: '2024-01-15 16:30',
          points: 150,
          targetType: 'treasure',
          targetId: 1
        },
        {
          id: 2,
          type: 'hunt_start',
          title: '开始寻宝',
          description: '您开始了寻宝「老城区胡同探秘」',
          time: '2024-01-15 14:20',
          targetType: 'treasure',
          targetId: 2
        },
        {
          id: 3,
          type: 'badge_earned',
          title: '获得徽章',
          description: '恭喜您获得「探险家」徽章！',
          time: '2024-01-14 18:00',
          badgeName: '探险家'
        },
        {
          id: 4,
          type: 'treasure_create',
          title: '发布藏宝',
          description: '您成功发布了新藏宝「校园神秘角落」',
          time: '2024-01-14 10:15',
          targetType: 'treasure',
          targetId: 3
        },
        {
          id: 5,
          type: 'sign_in',
          title: '每日签到',
          description: '连续签到第 7 天，获得额外奖励',
          time: '2024-01-14 08:00',
          points: 50
        },
        {
          id: 6,
          type: 'social_post',
          title: '发布动态',
          description: '您发布了新动态「今天的寻宝之旅太棒了！」',
          time: '2024-01-13 20:30'
        },
        {
          id: 7,
          type: 'favorite',
          title: '收藏藏宝',
          description: '您收藏了「博物馆探险」',
          time: '2024-01-13 15:45',
          targetType: 'treasure',
          targetId: 4
        }
      ]
    }
    hasMore.value = false
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const loadMoreActivities = () => {
  loadActivities(false)
}

const goToTarget = (activity: any) => {
  if (activity.targetType === 'treasure' && activity.targetId) {
    router.push(`/treasure/${activity.targetId}`)
  }
}

onMounted(() => {
  loadActivities()
})
</script>

<style lang="scss" scoped>
.timeline-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 70px;
}

.timeline-header {
  background: #fff;
  padding: 20px 16px;
  text-align: center;
  border-bottom: 1px solid #eee;

  h2 {
    margin: 0 0 8px 0;
    font-size: 18px;
    color: #303133;
  }

  p {
    margin: 0;
    font-size: 13px;
    color: #909399;
  }
}

.timeline-content {
  padding: 16px;
}

:deep(.el-timeline-item__timestamp.is-top) {
  margin-bottom: 8px;
  font-size: 12px;
  color: #909399;
}

:deep(.el-card) {
  margin-bottom: 16px;
}

.timeline-item-content {
  .activity-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;

    .activity-title {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
    }
  }

  .activity-body {
    padding-left: 32px;

    .activity-desc {
      font-size: 14px;
      color: #606266;
      margin: 0 0 12px 0;
      line-height: 1.6;
    }

    .activity-meta {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;
    }

    .activity-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      color: #409eff;
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

.load-more {
  text-align: center;
  padding: 16px;
}
</style>
