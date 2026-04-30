<template>
  <div class="home-container">
    <div class="home-header">
      <div class="header-top">
        <div class="logo-section">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="#409eff">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
          <span class="app-name">藏宝寻宝</span>
        </div>

        <div class="user-section" v-if="userStore.isLoggedIn">
          <div class="checkin-badge" @click="handleCheckin">
            <el-icon><Calendar /></el-icon>
            <span>签到</span>
            <div class="checkin-tip" v-if="checkinStatus?.todayChecked">已签到</div>
          </div>

          <div class="user-avatar" @click="$router.push('/user')">
            <el-avatar :size="36" :src="userStore.userInfo?.avatar">
              <el-icon><User /></el-icon>
            </el-avatar>
            <span class="user-nickname">{{ userStore.userInfo?.nickname || userStore.userInfo?.username }}</span>
          </div>
        </div>

        <div class="login-btn" v-else @click="$router.push('/login')">
          <el-button type="primary" size="small">登录</el-button>
        </div>
      </div>

      <div class="search-box" @click="$router.push('/map')">
        <el-icon><Search /></el-icon>
        <span class="search-text">搜索附近的藏宝...</span>
      </div>

      <div class="quick-actions">
        <div class="action-item" @click="$router.push('/map')">
          <div class="action-icon" style="background: linear-gradient(135deg, #67c23a 0%, #95d475 100%);">
            <el-icon><Location /></el-icon>
          </div>
          <span class="action-text">附近藏宝</span>
        </div>

        <div class="action-item" @click="handleCreateTreasure">
          <div class="action-icon" style="background: linear-gradient(135deg, #e6a23c 0%, #f3d19e 100%);">
            <el-icon><Plus /></el-icon>
          </div>
          <span class="action-text">发布藏宝</span>
        </div>

        <div class="action-item" @click="handleMyHunts">
          <div class="action-icon" style="background: linear-gradient(135deg, #f56c6c 0%, #fab6b6 100%);">
            <el-icon><Compass /></el-icon>
          </div>
          <span class="action-text">寻宝进行</span>
        </div>

        <div class="action-item" @click="$router.push('/log')">
          <div class="action-icon" style="background: linear-gradient(135deg, #909399 0%, #c0c4cc 100%);">
            <el-icon><ChatDotRound /></el-icon>
          </div>
          <span class="action-text">社交广场</span>
        </div>
      </div>
    </div>

    <div class="home-content">
      <div class="section-title">
        <span class="title-text">热门藏宝</span>
        <span class="more-btn" @click="$router.push('/map')">查看更多</span>
      </div>

      <div class="treasure-list" v-loading="loading">
        <div
          v-for="treasure in treasureList"
          :key="treasure.id"
          class="treasure-card"
          @click="$router.push(`/treasure/${treasure.id}`)"
        >
          <div class="treasure-image">
            <img
              v-if="treasure.images?.length"
              :src="treasure.images[0]?.imageUrl || treasure.images[0]?.thumbnailUrl"
              :alt="treasure.title"
            />
            <div class="no-image" v-else>
              <el-icon size="40"><Picture /></el-icon>
            </div>
            <div class="treasure-type">
              <el-tag :type="getTreasureTagType(treasure.difficulty)" size="small">
                {{ getDifficultyText(treasure.difficulty) }}
              </el-tag>
            </div>
            <div class="treasure-distance" v-if="treasure.distance !== undefined">
              {{ formatDistance(treasure.distance) }}
            </div>
          </div>

          <div class="treasure-info">
            <h3 class="treasure-title">{{ treasure.title }}</h3>
            <p class="treasure-desc">{{ treasure.description || '暂无描述' }}</p>

            <div class="treasure-footer">
              <div class="treasure-location">
                <el-icon><Location /></el-icon>
                <span>{{ treasure.address || '未知位置' }}</span>
              </div>

              <div class="treasure-stats">
                <span class="stat-item">
                  <el-icon><View /></el-icon>
                  {{ treasure.viewCount }}
                </span>
                <span class="stat-item">
                  <el-icon><Star /></el-icon>
                  {{ treasure.favoriteCount }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="!loading && treasureList.length === 0" class="empty-state">
          <el-empty description="暂无热门藏宝" />
        </div>
      </div>
    </div>

    <Tabbar />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useLocationStore } from '@/stores/location'
import Tabbar from '@/components/TabBar.vue'
import { getTreasureList, getNearbyTreasures } from '@/api/treasure'
import { getCheckinStatus, checkin } from '@/api/user'
import { formatDistance, getDifficultyText } from '@/utils'

const router = useRouter()
const userStore = useUserStore()
const locationStore = useLocationStore()

const loading = ref(false)
const treasureList = ref<any[]>([])
const checkinStatus = ref<any>(null)

const getTreasureTagType = (difficulty: number) => {
  const types: Record<number, string> = {
    1: 'success',
    2: 'success',
    3: 'warning',
    4: 'danger',
    5: 'danger'
  }
  return types[difficulty] || 'info'
}

const loadTreasures = async () => {
  loading.value = true
  try {
    if (locationStore.hasLocation) {
      const res = await getNearbyTreasures(
        locationStore.latitude,
        locationStore.longitude,
        5000,
        10
      )
      treasureList.value = res.data || []
    } else {
      const res = await getTreasureList({
        pageNum: 1,
        pageSize: 10
      })
      treasureList.value = res.data?.list || []
    }
  } catch (error) {
    console.error('加载藏宝列表失败:', error)
  } finally {
    loading.value = false
  }
}

const loadCheckinStatus = async () => {
  if (!userStore.isLoggedIn) return
  try {
    const res = await getCheckinStatus()
    checkinStatus.value = res.data
  } catch (error) {
    console.error('加载签到状态失败:', error)
  }
}

const handleCheckin = async () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }

  if (checkinStatus.value?.todayChecked) {
    ElMessage.info('今日已签到')
    return
  }

  try {
    const res = await checkin()
    ElMessage.success(res.message || `签到成功，获得${res.data?.rewardPoints || 0}积分`)
    loadCheckinStatus()
    userStore.fetchUserInfo()
  } catch (error: any) {
    ElMessage.error(error.message || '签到失败')
  }
}

const handleCreateTreasure = () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  router.push('/treasure/create')
}

const handleMyHunts = () => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  router.push('/user/hunts')
}

onMounted(() => {
  loadTreasures()
  if (userStore.isLoggedIn) {
    loadCheckinStatus()
  }
})
</script>

<style lang="scss" scoped>
.home-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 70px;
}

.home-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px 16px 30px;
  color: #fff;

  .header-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .logo-section {
      display: flex;
      align-items: center;

      .app-name {
        font-size: 20px;
        font-weight: bold;
        margin-left: 8px;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
    }

    .user-section {
      display: flex;
      align-items: center;
      gap: 16px;

      .checkin-badge {
        display: flex;
        align-items: center;
        gap: 4px;
        background: rgba(255, 255, 255, 0.2);
        padding: 6px 12px;
        border-radius: 20px;
        cursor: pointer;
        position: relative;
        transition: background 0.3s;

        &:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        span {
          font-size: 14px;
        }

        .checkin-tip {
          position: absolute;
          top: -24px;
          left: 50%;
          transform: translateX(-50%);
          background: #67c23a;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
          white-space: nowrap;
        }
      }

      .user-avatar {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;

        .user-nickname {
          font-size: 14px;
        }
      }
    }
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 24px;
    padding: 12px 20px;
    cursor: pointer;
    margin-bottom: 20px;
    transition: all 0.3s;

    &:hover {
      background: #fff;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .el-icon {
      color: #909399;
    }

    .search-text {
      color: #909399;
      font-size: 14px;
    }
  }

  .quick-actions {
    display: flex;
    justify-content: space-around;

    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      transition: transform 0.2s;

      &:active {
        transform: scale(0.95);
      }

      .action-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

        .el-icon {
          color: #fff;
          font-size: 24px;
        }
      }

      .action-text {
        color: rgba(255, 255, 255, 0.9);
        font-size: 12px;
      }
    }
  }
}

.home-content {
  padding: 16px;
  margin-top: -10px;
  background: #f5f7fa;
  border-radius: 16px 16px 0 0;
  position: relative;

  .section-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .title-text {
      font-size: 18px;
      font-weight: bold;
      color: #303133;
    }

    .more-btn {
      color: #409eff;
      font-size: 14px;
      cursor: pointer;
    }
  }

  .treasure-list {
    display: grid;
    gap: 16px;
  }

  .treasure-card {
    background: #fff;
    border-radius: 12px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .treasure-image {
      position: relative;
      height: 160px;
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

      .treasure-type {
        position: absolute;
        top: 12px;
        left: 12px;
      }

      .treasure-distance {
        position: absolute;
        bottom: 12px;
        right: 12px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
      }
    }

    .treasure-info {
      padding: 12px;

      .treasure-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 8px 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .treasure-desc {
        font-size: 13px;
        color: #606266;
        margin: 0 0 12px 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .treasure-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        color: #909399;

        .treasure-location {
          display: flex;
          align-items: center;
          gap: 4px;
          max-width: 150px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;

          span {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }

        .treasure-stats {
          display: flex;
          gap: 12px;

          .stat-item {
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }
      }
    }
  }
}
</style>
