<template>
  <div class="user-home-container">
    <div class="page-header">
      <el-page-header @back="goBack">
        <template #content>
          <span class="page-title">用户主页</span>
        </template>
      </el-page-header>
    </div>

    <div class="user-header" v-if="userInfo">
      <div class="user-basic">
        <el-avatar :size="80" :src="userInfo.avatar">
          <el-icon size="48"><User /></el-icon>
        </el-avatar>
        <div class="user-detail">
          <h2 class="user-name">
            {{ userInfo.nickname || userInfo.username }}
            <el-tag v-if="userInfo.isVerified" type="success" size="small">已认证</el-tag>
            <el-tag v-if="userInfo.role === 1 || userInfo.role === 2" type="danger" size="small">管理员</el-tag>
          </h2>
          <div class="user-level">
            <el-rate v-model="userInfo.level" disabled :max="10" show-text />
            <span class="points">积分: {{ userInfo.points }}</span>
          </div>
          <p class="user-bio" v-if="userInfo.bio">{{ userInfo.bio }}</p>
          <div class="user-meta" v-if="userInfo.city || userInfo.createdTime">
            <span v-if="userInfo.city">
              <el-icon size="12"><Location /></el-icon>
              {{ userInfo.city }}
            </span>
            <span v-if="userInfo.createdTime">
              <el-icon size="12"><Clock /></el-icon>
              注册于 {{ userInfo.createdTime }}
            </span>
          </div>
        </div>
      </div>

      <div class="user-stats">
        <div class="stat-item">
          <span class="stat-value">{{ userInfo.createdTreasureCount || 0 }}</span>
          <span class="stat-label">发布藏宝</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ userInfo.foundTreasureCount || 0 }}</span>
          <span class="stat-label">发现藏宝</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ userInfo.badgeCount || 0 }}</span>
          <span class="stat-label">获得徽章</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ userInfo.followerCount || 0 }}</span>
          <span class="stat-label">粉丝</span>
        </div>
      </div>

      <div class="user-actions" v-if="userStore.isLoggedIn && userStore.userInfo?.id !== userId">
        <el-button :type="isFollowing ? 'default' : 'primary'" @click="toggleFollow" :loading="followingLoading">
          <el-icon><Connection /></el-icon>
          {{ isFollowing ? '取消关注' : '关注' }}
        </el-button>
        <el-button @click="sendMessage">
          <el-icon><ChatDotRound /></el-icon>
          私信
        </el-button>
      </div>
    </div>

    <div class="loading-state" v-else-if="loading">
      <el-empty description="加载中..." />
    </div>

    <div class="user-tabs" v-if="userInfo">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="藏宝作品" name="treasures">
          <div class="tab-content">
            <el-empty v-if="userTreasures.length === 0" description="暂无藏宝作品" />

            <div v-for="treasure in userTreasures" :key="treasure.id" class="treasure-item" @click="goToTreasure(treasure.id)">
              <el-card shadow="hover">
                <div class="treasure-content">
                  <div class="treasure-cover">
                    <img
                      v-if="treasure.images?.length"
                      :src="treasure.images[0]?.thumbnailUrl || treasure.images[0]?.imageUrl"
                      :alt="treasure.title"
                    />
                    <div class="no-image" v-else>
                      <el-icon size="24"><Picture /></el-icon>
                    </div>
                  </div>
                  <div class="treasure-info">
                    <h4 class="treasure-title">{{ treasure.title }}</h4>
                    <div class="treasure-meta">
                      <el-tag :type="getDifficultyTagType(treasure.difficulty)" size="small">
                        {{ getDifficultyText(treasure.difficulty) }}
                      </el-tag>
                      <span class="address">
                        <el-icon size="12"><Location /></el-icon>
                        {{ treasure.address || '未知位置' }}
                      </span>
                    </div>
                    <div class="treasure-stats">
                      <span>
                        <el-icon size="12"><View /></el-icon>
                        {{ treasure.viewCount || 0 }}
                      </span>
                      <span>
                        <el-icon size="12"><Star /></el-icon>
                        {{ treasure.favoriteCount || 0 }}
                      </span>
                      <span>
                        <el-icon size="12"><Medal /></el-icon>
                        {{ treasure.foundCount || 0 }}
                      </span>
                    </div>
                  </div>
                </div>
              </el-card>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="寻宝足迹" name="hunts">
          <div class="tab-content">
            <el-empty v-if="userHunts.length === 0" description="暂无寻宝记录" />

            <div v-for="hunt in userHunts" :key="hunt.id" class="hunt-item" @click="goToTreasure(hunt.treasureId)">
              <el-card shadow="hover">
                <div class="hunt-content">
                  <div class="hunt-title">
                    <span class="title">{{ hunt.treasure?.title || '未知藏宝' }}</span>
                    <el-tag :type="getHuntStatusTag(hunt.huntStatus)" size="small">
                      {{ getHuntStatusText(hunt.huntStatus) }}
                    </el-tag>
                  </div>
                  <div class="hunt-time">
                    <span>开始: {{ hunt.startTime }}</span>
                    <span v-if="hunt.endTime">结束: {{ hunt.endTime }}</span>
                  </div>
                  <div class="hunt-meta" v-if="hunt.pointsEarned || hunt.rating">
                    <span v-if="hunt.pointsEarned">获得 {{ hunt.pointsEarned }} 积分</span>
                    <span v-if="hunt.rating">
                      <el-rate v-model="hunt.rating" disabled :max="5" />
                    </span>
                  </div>
                </div>
              </el-card>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="成就徽章" name="badges">
          <div class="tab-content">
            <el-empty v-if="userBadges.length === 0" description="暂无徽章" />

            <div class="badges-grid">
              <div v-for="badge in userBadges" :key="badge.id" class="badge-item">
                <el-card shadow="hover">
                  <div class="badge-content">
                    <div class="badge-icon">
                      <el-icon size="40"><Medal /></el-icon>
                    </div>
                    <h4 class="badge-name">{{ badge.name }}</h4>
                    <p class="badge-desc">{{ badge.description }}</p>
                    <div class="badge-meta">
                      <el-rate v-model="badge.rarity" disabled :max="5" />
                      <span class="badge-time">{{ badge.unlockedTime }}</span>
                    </div>
                  </div>
                </el-card>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="动态" name="activities">
          <div class="tab-content">
            <el-empty v-if="userActivities.length === 0" description="暂无动态" />

            <div v-for="activity in userActivities" :key="activity.id" class="activity-item">
              <el-card shadow="never">
                <div class="activity-content">
                  <div class="activity-time">{{ activity.time }}</div>
                  <div class="activity-text">
                    <span class="action">{{ activity.action }}</span>
                    <span class="target" @click.stop="goToActivityTarget(activity)">{{ activity.target }}</span>
                  </div>
                </div>
              </el-card>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getUserDetail } from '@/api/user'
import { getDifficultyText } from '@/utils'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const userId = computed(() => Number(route.params.id))
const activeTab = ref('treasures')
const loading = ref(false)
const isFollowing = ref(false)
const followingLoading = ref(false)

const userInfo = ref<any>(null)
const userTreasures = ref<any[]>([])
const userHunts = ref<any[]>([])
const userBadges = ref<any[]>([])
const userActivities = ref<any[]>([])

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

const getHuntStatusText = (status: number) => {
  const texts: Record<number, string> = {
    0: '进行中',
    1: '已完成',
    2: '未找到'
  }
  return texts[status] || '未知'
}

const getHuntStatusTag = (status: number) => {
  const types: Record<number, string> = {
    0: 'warning',
    1: 'success',
    2: 'info'
  }
  return types[status] || 'info'
}

const loadUserInfo = async () => {
  loading.value = true
  try {
    const res = await getUserDetail(userId.value)
    userInfo.value = res.data

    // 模拟数据
    userTreasures.value = [
      {
        id: 1,
        title: '市中心公园宝藏探索',
        difficulty: 3,
        address: '北京市朝阳区奥林匹克公园',
        viewCount: 1256,
        favoriteCount: 89,
        foundCount: 45,
        images: []
      }
    ]

    userHunts.value = [
      {
        id: 1,
        treasureId: 100,
        treasure: { title: '老城区胡同探秘' },
        huntStatus: 1,
        startTime: '2024-01-10 14:30',
        endTime: '2024-01-10 16:45',
        pointsEarned: 150,
        rating: 4
      }
    ]

    userBadges.value = [
      { id: 1, name: '初次寻宝', description: '完成第一次寻宝', rarity: 1, unlockedTime: '2024-01-05' }
    ]

    userActivities.value = [
      { id: 1, time: '2024-01-15 14:30', action: '发布了藏宝', target: '市中心公园宝藏探索', targetType: 'treasure', targetId: 1 },
      { id: 2, time: '2024-01-14 09:15', action: '完成了寻宝', target: '老城区胡同探秘', targetType: 'treasure', targetId: 2 }
    ]
  } catch (error: any) {
    ElMessage.error(error.message || '加载用户信息失败')
  } finally {
    loading.value = false
  }
}

const toggleFollow = async () => {
  followingLoading.value = true
  try {
    // 模拟关注/取消关注操作
    isFollowing.value = !isFollowing.value
    ElMessage.success(isFollowing.value ? '关注成功' : '已取消关注')
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  } finally {
    followingLoading.value = false
  }
}

const sendMessage = () => {
  ElMessage.info('私信功能开发中')
}

const goToTreasure = (id: number) => {
  router.push(`/treasure/${id}`)
}

const goToActivityTarget = (activity: any) => {
  if (activity.targetType === 'treasure' && activity.targetId) {
    goToTreasure(activity.targetId)
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadUserInfo()
})
</script>

<style lang="scss" scoped>
.user-home-container {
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

.user-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 24px 16px;
  color: #fff;

  .user-basic {
    display: flex;
    gap: 16px;
    margin-bottom: 20px;

    .user-detail {
      flex: 1;
      min-width: 0;

      .user-name {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 20px;
        font-weight: 600;
        margin: 0 0 8px 0;
      }

      .user-level {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;

        .points {
          font-size: 13px;
          opacity: 0.9;
        }
      }

      .user-bio {
        font-size: 13px;
        opacity: 0.9;
        margin: 0 0 8px 0;
      }

      .user-meta {
        display: flex;
        gap: 16px;
        font-size: 12px;
        opacity: 0.8;

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
  }

  .user-stats {
    display: flex;
    justify-content: space-around;
    padding: 16px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
    margin-bottom: 16px;

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .stat-value {
        font-size: 24px;
        font-weight: 600;
      }

      .stat-label {
        font-size: 12px;
        opacity: 0.8;
        margin-top: 4px;
      }
    }
  }

  .user-actions {
    display: flex;
    justify-content: center;
    gap: 16px;
  }
}

.loading-state {
  padding: 40px 16px;
}

.user-tabs {
  padding: 16px;

  .tab-content {
    margin-top: 16px;
  }

  .treasure-item,
  .hunt-item {
    margin-bottom: 12px;
    cursor: pointer;

    .treasure-content {
      display: flex;
      gap: 12px;
    }

    .treasure-cover,
    .no-image {
      width: 80px;
      height: 60px;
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
        display: flex;
        align-items: center;
        justify-content: center;
        color: #c0c4cc;
      }
    }

    .treasure-info {
      flex: 1;
      min-width: 0;

      .treasure-title {
        font-size: 14px;
        font-weight: 600;
        margin: 0 0 6px 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .treasure-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;
        font-size: 12px;
        color: #606266;

        .address {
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
        gap: 12px;
        font-size: 12px;
        color: #909399;

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }

    .hunt-content {
      .hunt-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;

        .title {
          font-size: 14px;
          font-weight: 600;
        }
      }

      .hunt-time {
        display: flex;
        gap: 16px;
        font-size: 12px;
        color: #909399;
        margin-bottom: 8px;
      }

      .hunt-meta {
        display: flex;
        align-items: center;
        gap: 16px;
        font-size: 13px;
        color: #606266;
      }
    }
  }

  .badges-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 12px;

    .badge-item {
      .badge-content {
        text-align: center;

        .badge-icon {
          width: 64px;
          height: 64px;
          margin: 0 auto 8px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
        }

        .badge-name {
          font-size: 14px;
          font-weight: 600;
          margin: 0 0 4px 0;
        }

        .badge-desc {
          font-size: 12px;
          color: #909399;
          margin: 0 0 8px 0;
          line-height: 1.4;
        }

        .badge-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;

          .badge-time {
            color: #909399;
          }
        }
      }
    }
  }

  .activity-item {
    margin-bottom: 8px;

    .activity-content {
      .activity-time {
        font-size: 12px;
        color: #909399;
        margin-bottom: 4px;
      }

      .activity-text {
        font-size: 14px;
        color: #303133;

        .target {
          color: #409eff;
          cursor: pointer;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }
  }
}
</style>
