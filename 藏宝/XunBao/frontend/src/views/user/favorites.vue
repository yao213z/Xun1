<template>
  <div class="favorites-container">
    <div class="favorites-tabs">
      <el-tabs v-model="activeTab" type="card" @tab-change="handleTabChange">
        <el-tab-pane label="收藏的藏宝" name="treasure">
          <template #label>
            <span>收藏的藏宝</span>
            <el-badge :value="favoriteTreasures.length" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
        <el-tab-pane label="关注的用户" name="user">
          <template #label>
            <span>关注的用户</span>
            <el-badge :value="followedUsers.length" :max="99" class="tab-badge" />
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div class="favorites-content">
      <div v-if="activeTab === 'treasure'">
        <el-empty v-if="favoriteTreasures.length === 0 && !loading" description="暂无收藏的藏宝" />

        <div v-for="treasure in favoriteTreasures" :key="treasure.id" class="favorite-item">
          <el-card shadow="hover" @click="goToTreasure(treasure.id)">
            <div class="treasure-content">
              <div class="treasure-cover">
                <img
                  v-if="treasure.images?.length"
                  :src="treasure.images[0]?.thumbnailUrl || treasure.images[0]?.imageUrl"
                  :alt="treasure.title"
                />
                <div class="no-image" v-else>
                  <el-icon size="28"><Picture /></el-icon>
                </div>
              </div>
              <div class="treasure-info">
                <h3 class="treasure-title">{{ treasure.title }}</h3>
                <div class="treasure-meta">
                  <el-tag :type="getDifficultyTagType(treasure.difficulty)" size="small">
                    {{ getDifficultyText(treasure.difficulty) }}
                  </el-tag>
                  <span class="location">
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
                    <el-icon size="12"><Medal /></el-icon>
                    {{ treasure.foundCount || 0 }}人找到
                  </span>
                </div>
              </div>
              <div class="treasure-actions" @click.stop>
                <el-button type="primary" size="small" @click="goToHunt(treasure)">
                  开始寻宝
                </el-button>
                <el-button size="small" type="danger" plain @click="toggleFavorite(treasure)">
                  <el-icon><Star /></el-icon>
                  取消收藏
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>

      <div v-if="activeTab === 'user'">
        <el-empty v-if="followedUsers.length === 0 && !loading" description="暂无关注的用户" />

        <div v-for="user in followedUsers" :key="user.id" class="favorite-item">
          <el-card shadow="hover" @click="goToUserHome(user.id)">
            <div class="user-content">
              <el-avatar :size="56" :src="user.avatar">
                <el-icon size="32"><User /></el-icon>
              </el-avatar>
              <div class="user-info">
                <h3 class="user-name">{{ user.nickname || user.username }}</h3>
                <div class="user-meta">
                  <el-tag v-if="user.isVerified" type="success" size="small">已认证</el-tag>
                  <span>Lv.{{ user.level }}</span>
                </div>
                <div class="user-stats">
                  <span>{{ user.createdTreasureCount || 0 }}个藏宝</span>
                  <span>{{ user.foundTreasureCount || 0 }}个发现</span>
                  <span>{{ user.followerCount || 0 }}粉丝</span>
                </div>
              </div>
              <div class="user-actions" @click.stop>
                <el-button size="small" @click="toggleFollow(user)">
                  取消关注
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>

    <div class="load-more" v-if="hasMore">
      <el-button @click="loadMore" :loading="loading">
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
import { toggleFavorite } from '@/api/treasure'
import { getDifficultyText } from '@/utils'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('treasure')
const loading = ref(false)
const hasMore = ref(true)
const page = ref(1)
const pageSize = 10

const favoriteTreasures = ref<any[]>([])
const followedUsers = ref<any[]>([])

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

const loadData = async (reset: boolean = true) => {
  if (loading.value) return

  if (reset) {
    page.value = 1
    hasMore.value = true
    if (activeTab.value === 'treasure') {
      favoriteTreasures.value = []
    } else {
      followedUsers.value = []
    }
  }

  loading.value = true
  try {
    // 模拟数据
    if (activeTab.value === 'treasure') {
      if (reset) {
        favoriteTreasures.value = [
          {
            id: 1,
            title: '市中心公园宝藏探索',
            difficulty: 3,
            address: '北京市朝阳区奥林匹克公园',
            viewCount: 1256,
            foundCount: 89,
            images: []
          },
          {
            id: 2,
            title: '老城区胡同探秘',
            difficulty: 4,
            address: '北京市东城区南锣鼓巷',
            viewCount: 892,
            foundCount: 45,
            images: []
          }
        ]
      }
    } else {
      if (reset) {
        followedUsers.value = [
          {
            id: 101,
            username: 'hunter001',
            nickname: '寻宝达人',
            avatar: '',
            level: 15,
            isVerified: true,
            createdTreasureCount: 32,
            foundTreasureCount: 156,
            followerCount: 892
          }
        ]
      }
    }
    hasMore.value = false
  } catch (error: any) {
    ElMessage.error(error.message || '加载失败')
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  loadData(true)
}

const loadMore = () => {
  loadData(false)
}

const goToTreasure = (id: number) => {
  router.push(`/treasure/${id}`)
}

const goToHunt = (treasure: any) => {
  if (!userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  router.push(`/treasure/${treasure.id}`)
}

const toggleFavorite = async (treasure: any) => {
  await ElMessageBox.confirm('确定要取消收藏吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    await toggleFavorite(treasure.id, userStore.userInfo!.id)
    favoriteTreasures.value = favoriteTreasures.value.filter(t => t.id !== treasure.id)
    ElMessage.success('已取消收藏')
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败')
  }
}

const goToUserHome = (id: number) => {
  router.push(`/user/${id}`)
}

const toggleFollow = async (user: any) => {
  await ElMessageBox.confirm('确定要取消关注吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  followedUsers.value = followedUsers.value.filter(u => u.id !== user.id)
  ElMessage.success('已取消关注')
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.favorites-container {
  padding-bottom: 20px;
}

.favorites-tabs {
  padding: 0 16px;
  margin-bottom: 16px;
}

.favorites-content {
  padding: 0 16px;
}

.favorite-item {
  margin-bottom: 12px;
  cursor: pointer;

  .treasure-content,
  .user-content {
    display: flex;
    gap: 16px;
    align-items: center;
  }

  .treasure-cover,
  .no-image {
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
      display: flex;
      align-items: center;
      justify-content: center;
      color: #c0c4cc;
    }
  }

  .treasure-info,
  .user-info {
    flex: 1;
    min-width: 0;

    .treasure-title,
    .user-name {
      font-size: 15px;
      font-weight: 600;
      margin: 0 0 8px 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .treasure-meta,
    .user-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
      font-size: 13px;
      color: #606266;

      .location {
        display: flex;
        align-items: center;
        gap: 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .treasure-stats,
    .user-stats {
      display: flex;
      gap: 16px;
      font-size: 12px;
      color: #909399;

      span {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }
  }

  .treasure-actions,
  .user-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex-shrink: 0;
  }
}

.load-more {
  text-align: center;
  padding: 16px;
}
</style>
