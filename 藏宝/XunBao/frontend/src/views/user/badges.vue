<template>
  <div class="badges-container">
    <div class="badges-stats">
      <el-card shadow="hover">
        <div class="stats-content">
          <div class="stat-item">
            <span class="stat-value">{{ userStore.userInfo?.badgeCount || 0 }}</span>
            <span class="stat-label">已获得</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ totalBadges }}</span>
            <span class="stat-label">总计徽章</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ completionRate }}%</span>
            <span class="stat-label">完成率</span>
          </div>
        </div>
      </el-card>
    </div>

    <div class="badges-tabs">
      <el-tabs v-model="activeTab" type="card" @tab-change="handleTabChange">
        <el-tab-pane label="已获得" name="unlocked">
          <template #label>
            <span>已获得</span>
            <el-badge :value="unlockedBadges.length" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
        <el-tab-pane label="未获得" name="locked">
          <template #label>
            <span>未获得</span>
            <el-badge :value="lockedBadges.length" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div class="badges-grid">
      <el-empty v-if="currentBadges.length === 0 && !loading" :description="activeTab === 'unlocked' ? '暂无徽章' : '已获得全部徽章'" />

      <div v-for="badge in currentBadges" :key="badge.id" class="badge-item">
        <el-card shadow="hover" :class="{ locked: !badge.isUnlocked }">
          <div class="badge-content">
            <div class="badge-icon" :class="{ unlocked: badge.isUnlocked }">
              <el-icon :size="48">
                <Medal />
              </el-icon>
            </div>
            <h3 class="badge-name">{{ badge.name }}</h3>
            <p class="badge-desc">{{ badge.description }}</p>
            <div class="badge-meta">
              <span class="badge-level">
                <el-rate v-model="badge.rarity" disabled :max="5" />
              </span>
              <span class="badge-points">+{{ badge.pointsReward }}积分</span>
            </div>
            <div class="badge-progress" v-if="!badge.isUnlocked && badge.progress">
              <el-progress
                :percentage="badge.progress.percent"
                :format="() => `${badge.progress.current}/${badge.progress.total}`"
              />
            </div>
            <div class="badge-unlock-time" v-if="badge.isUnlocked">
              获得时间: {{ badge.unlockedTime }}
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getUserBadges, getAllBadges } from '@/api/user'

const userStore = useUserStore()

const activeTab = ref('unlocked')
const loading = ref(false)
const userBadges = ref<any[]>([])
const allBadges = ref<any[]>([])

const totalBadges = computed(() => allBadges.value.length)
const completionRate = computed(() => {
  if (totalBadges.value === 0) return 0
  return Math.round((userBadges.value.length / totalBadges.value) * 100)
})

const unlockedBadges = computed(() =>
  userBadges.value.filter(b => b.isUnlocked)
)

const lockedBadges = computed(() =>
  allBadges.value.filter(b => !userBadges.value.some(ub => ub.id === b.id))
)

const currentBadges = computed(() =>
  activeTab.value === 'unlocked' ? unlockedBadges.value : lockedBadges.value
)

const loadBadges = async () => {
  loading.value = true
  try {
    const [userRes, allRes] = await Promise.all([
      getUserBadges(userStore.userInfo!.id),
      getAllBadges()
    ])

    userBadges.value = (userRes.data || []).map(b => ({
      ...b,
      isUnlocked: true
    }))

    allBadges.value = allRes.data || []
  } catch (error: any) {
    ElMessage.error(error.message || '加载徽章数据失败')
    // 使用模拟数据
    userBadges.value = [
      { id: 1, name: '初次寻宝', description: '完成第一次寻宝', rarity: 1, pointsReward: 50, isUnlocked: true, unlockedTime: '2024-01-15' },
      { id: 2, name: '探险家', description: '累计找到10个藏宝', rarity: 2, pointsReward: 100, isUnlocked: true, unlockedTime: '2024-01-16' }
    ]
    allBadges.value = [
      { id: 1, name: '初次寻宝', description: '完成第一次寻宝', rarity: 1, pointsReward: 50 },
      { id: 2, name: '探险家', description: '累计找到10个藏宝', rarity: 2, pointsReward: 100 },
      { id: 3, name: '藏宝大师', description: '发布50个藏宝', rarity: 3, pointsReward: 200 },
      { id: 4, name: '连续签到30天', description: '连续签到30天', rarity: 4, pointsReward: 300 }
    ]
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  // 切换标签
}

onMounted(() => {
  loadBadges()
})
</script>

<style lang="scss" scoped>
.badges-container {
  padding-bottom: 20px;
}

.badges-stats {
  margin-bottom: 16px;
  padding: 0 16px;

  .stats-content {
    display: flex;
    justify-content: space-around;
    padding: 8px 0;

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #409eff;
      }

      .stat-label {
        font-size: 13px;
        color: #909399;
        margin-top: 4px;
      }
    }
  }
}

.badges-tabs {
  padding: 0 16px;
  margin-bottom: 16px;
}

.badges-grid {
  padding: 0 16px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;

  .badge-item {
    .el-card {
      height: 100%;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-4px);
      }

      &.locked {
        opacity: 0.7;

        .badge-icon {
          filter: grayscale(100%);
          background: #f5f7fa;
        }
      }
    }

    .badge-content {
      text-align: center;

      .badge-icon {
        width: 80px;
        height: 80px;
        margin: 0 auto 12px;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;

        &.unlocked {
          animation: pulse 2s infinite;
        }
      }

      @keyframes pulse {
        0%, 100% {
          box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4);
        }
        50% {
          box-shadow: 0 0 0 10px rgba(102, 126, 234, 0);
        }
      }

      .badge-name {
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 8px 0;
      }

      .badge-desc {
        font-size: 12px;
        color: #909399;
        margin: 0 0 12px 0;
        line-height: 1.5;
      }

      .badge-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .badge-level {
          :deep(.el-rate__icon) {
            font-size: 14px;
          }
        }

        .badge-points {
          font-size: 12px;
          color: #e6a23c;
        }
      }

      .badge-progress {
        margin-bottom: 8px;
      }

      .badge-unlock-time {
        font-size: 12px;
        color: #67c23a;
      }
    }
  }
}
</style>
