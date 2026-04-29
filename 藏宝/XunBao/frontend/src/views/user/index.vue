<template>
  <div class="user-page">
    <NavBar :title="isOwnProfile ? '我的主页' : '用户主页'" show-back="!isOwnProfile" />

    <div class="user-page__content" v-if="loading">
      <Loading />
    </div>

    <div class="user-page__content" v-else-if="!userInfo">
      <Empty icon="❌" text="用户不存在">
        <router-link to="/home" class="user-page__go-home">返回首页</router-link>
      </Empty>
    </div>

    <div class="user-page__content" v-else>
      <div class="user-page__header">
        <div class="user-page__avatar-section">
          <div class="user-page__avatar-wrapper">
            <img
              v-if="userInfo.avatar"
              :src="userInfo.avatar"
              class="user-page__avatar"
            />
            <div
              v-else
              class="user-page__avatar user-page__avatar--placeholder"
            >
              {{ userInfo.nickname?.charAt(0) || 'U' }}
            </div>
            <div
              v-if="isOwnProfile"
              class="user-page__avatar-edit"
              @click="showAvatarPopup = true"
            >
              <span class="user-page__avatar-edit-icon">📷</span>
            </div>
          </div>
          <div class="user-page__level-badge">
            <span class="user-page__level-icon">⭐</span>
            <span class="user-page__level-text">Lv.{{ userInfo.level }}</span>
          </div>
        </div>

        <div class="user-page__info">
          <div class="user-page__name-row">
            <h1 class="user-page__name">{{ userInfo.nickname }}</h1>
            <span
              v-if="userInfo.isVerified"
              class="user-page__verified"
            >
              ✅ 已认证
            </span>
          </div>
          <p class="user-page__bio" v-if="userInfo.bio">{{ userInfo.bio }}</p>
          <p class="user-page__bio" v-else>
            <span class="user-page__no-bio">这个人很懒，什么都没写...</span>
          </p>
        </div>

        <div class="user-page__stats">
          <div class="user-page__stat">
            <span class="user-page__stat-value">{{ formatCount(userInfo.pointCount) }}</span>
            <span class="user-page__stat-label">积分</span>
          </div>
          <div class="user-page__stat">
            <span class="user-page__stat-value">{{ formatCount(userInfo.treasureCount) }}</span>
            <span class="user-page__stat-label">藏宝</span>
          </div>
          <div class="user-page__stat">
            <span class="user-page__stat-value">{{ formatCount(userInfo.foundCount) }}</span>
            <span class="user-page__stat-label">找到</span>
          </div>
          <div class="user-page__stat">
            <span class="user-page__stat-value">{{ formatCount(userInfo.badgeCount) }}</span>
            <span class="user-page__stat-label">徽章</span>
          </div>
        </div>

        <div class="user-page__actions" v-if="!isOwnProfile">
          <button
            class="user-page__action-btn user-page__action-btn--primary"
            :class="{ following: userInfo.isFollowing }"
            @click="toggleFollow"
          >
            {{ userInfo.isFollowing ? '已关注' : '+ 关注' }}
          </button>
          <button class="user-page__action-btn user-page__action-btn--secondary">
            💬 私信
          </button>
        </div>
      </div>

      <div class="user-page__tabs">
        <div
          v-for="tab in tabs"
          :key="tab.value"
          class="user-page__tab"
          :class="{ active: activeTab === tab.value }"
          @click="activeTab = tab.value"
        >
          <span class="user-page__tab-label">{{ tab.label }}</span>
          <span v-if="activeTab === tab.value" class="user-page__tab-indicator"></span>
        </div>
      </div>

      <div class="user-page__tab-content">
        <div v-show="activeTab === 'timeline'" class="user-page__timeline">
          <div v-if="loadingTimeline" class="user-page__loading">
            <Loading />
          </div>

          <div v-else-if="timeline.length === 0" class="user-page__empty">
            <Empty icon="📝" text="暂无动态" />
          </div>

          <div v-else class="user-page__timeline-list">
            <div
              v-for="item in timeline"
              :key="item.id"
              class="user-page__timeline-item"
            >
              <div class="user-page__timeline-dot"></div>
              <div class="user-page__timeline-content">
                <div class="user-page__timeline-time">
                  {{ formatRelativeTime(item.createdTime) }}
                </div>
                <p class="user-page__timeline-text">
                  {{ getTimelineText(item) }}
                </p>
                <div class="user-page__timeline-preview" v-if="item.relatedTreasure">
                  <div class="user-page__preview-image" v-if="item.relatedTreasure.coverImage">
                    <img :src="item.relatedTreasure.coverImage" />
                  </div>
                  <div
                    v-else
                    class="user-page__preview-image user-page__preview-image--placeholder"
                  >
                    <span>📍</span>
                  </div>
                  <div class="user-page__preview-info">
                    <span class="user-page__preview-title">
                      {{ item.relatedTreasure.title }}
                    </span>
                    <span class="user-page__preview-difficulty">
                      {{ getDifficultyText(item.relatedTreasure.difficulty) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-show="activeTab === 'treasures'" class="user-page__treasures">
          <div v-if="loadingTreasures" class="user-page__loading">
            <Loading />
          </div>

          <div v-else-if="treasures.length === 0" class="user-page__empty">
            <Empty icon="🗺️" text="暂无发布的藏宝">
              <router-link
                v-if="isOwnProfile"
                to="/treasure/create"
                class="user-page__create-btn"
              >
                去发布第一个藏宝
              </router-link>
            </Empty>
          </div>

          <div v-else class="user-page__treasures-grid">
            <TreasureCard
              v-for="treasure in treasures"
              :key="treasure.id"
              :treasure="treasure"
            />
          </div>
        </div>

        <div v-show="activeTab === 'hunts'" class="user-page__hunts">
          <div v-if="loadingHunts" class="user-page__loading">
            <Loading />
          </div>

          <div v-else-if="hunts.length === 0" class="user-page__empty">
            <Empty icon="🔍" text="暂无寻宝记录" />
          </div>

          <div v-else class="user-page__hunts-list">
            <div
              v-for="hunt in hunts"
              :key="hunt.id"
              class="user-page__hunt-item"
              @click="goToHuntDetail(hunt)"
            >
              <div class="user-page__hunt-image" v-if="hunt.treasure?.images?.[0]?.imageUrl">
                <img :src="hunt.treasure?.images?.[0]?.imageUrl" />
              </div>
              <div
                v-else
                class="user-page__hunt-image user-page__hunt-image--placeholder"
              >
                <span>📍</span>
              </div>
              <div class="user-page__hunt-info">
                <h4 class="user-page__hunt-title">
                  {{ hunt.treasure?.title }}
                </h4>
                <div class="user-page__hunt-status-row">
                  <span
                    class="user-page__hunt-status"
                    :class="{
                      found: hunt.huntStatus === 1,
                      dnf: hunt.huntStatus === 2,
                      hunting: hunt.huntStatus === 0
                    }"
                  >
                    {{ getHuntStatusText(hunt.huntStatus) }}
                  </span>
                  <span class="user-page__hunt-time">
                    {{ formatRelativeTime(hunt.createdTime) }}
                  </span>
                </div>
              </div>
              <div class="user-page__hunt-arrow">
                <span>›</span>
              </div>
            </div>
          </div>
        </div>

        <div v-show="activeTab === 'badges'" class="user-page__badges">
          <div v-if="loadingBadges" class="user-page__loading">
            <Loading />
          </div>

          <div v-else-if="badges.length === 0" class="user-page__empty">
            <Empty icon="🏅" text="暂无徽章" />
          </div>

          <div v-else class="user-page__badges-grid">
            <div
              v-for="badge in badges"
              :key="badge.id"
              class="user-page__badge-item"
            >
              <div class="user-page__badge-icon">
                <img :src="badge.icon" v-if="badge.icon" />
                <span v-else>🏅</span>
              </div>
              <div class="user-page__badge-info">
                <span class="user-page__badge-name">{{ badge.name }}</span>
                <span class="user-page__badge-desc">{{ badge.description }}</span>
                <span class="user-page__badge-time">
                  获得于 {{ formatDate(badge.earnedAt) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <van-popup v-model:show="showAvatarPopup" position="bottom" round>
      <div class="avatar-popup">
        <div class="avatar-popup__option" @click="selectAvatar('camera')">
          <span class="avatar-popup__icon">📷</span>
          <span class="avatar-popup__text">拍照</span>
        </div>
        <div class="avatar-popup__option" @click="selectAvatar('album')">
          <span class="avatar-popup__icon">🖼️</span>
          <span class="avatar-popup__text">从相册选择</span>
        </div>
        <div class="avatar-popup__cancel" @click="showAvatarPopup = false">
          取消
        </div>
      </div>
    </van-popup>

    <TabBar v-if="isOwnProfile" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getUserDetail, UserDetailVO, getUserTreasures, TreasureSimpleVO } from '@/api/user'
import { getTimeline } from '@/api/timeline'
import { getUserHunts } from '@/api/hunt'
import { getUserBadges } from '@/api/badge'
import { formatCount, formatRelativeTime, getDifficultyText } from '@/utils/format'
import { useUserStore } from '@/stores/user'
import NavBar from '@/components/NavBar.vue'
import TabBar from '@/components/TabBar.vue'
import TreasureCard from '@/components/TreasureCard.vue'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const userId = computed(() => Number(route.params.id) || userStore.userInfo?.id || 0)
const isOwnProfile = computed(() => userId.value === userStore.userInfo?.id)

const loading = ref(true)
const userInfo = ref<UserDetailVO | null>(null)

const activeTab = ref('timeline')
const tabs = [
  { value: 'timeline', label: '动态' },
  { value: 'treasures', label: '藏宝' },
  { value: 'hunts', label: '寻宝' },
  { value: 'badges', label: '徽章' }
]

const loadingTimeline = ref(false)
const loadingTreasures = ref(false)
const loadingHunts = ref(false)
const loadingBadges = ref(false)

const timeline = ref<any[]>([])
const treasures = ref<TreasureSimpleVO[]>([])
const hunts = ref<any[]>([])
const badges = ref<any[]>([])

const showAvatarPopup = ref(false)

const loadUserInfo = async () => {
  loading.value = true
  try {
    const res = await getUserDetail(userId.value)
    userInfo.value = res.data
  } catch (error) {
    console.error('加载用户信息失败:', error)
  } finally {
    loading.value = false
  }
}

const loadTimeline = async () => {
  loadingTimeline.value = true
  try {
    const res = await getTimeline(userId.value, 1)
    timeline.value = res.data.list
  } catch (error) {
    console.error('加载动态失败:', error)
  } finally {
    loadingTimeline.value = false
  }
}

const loadTreasures = async () => {
  loadingTreasures.value = true
  try {
    const res = await getUserTreasures(userId.value, { pageNum: 1, pageSize: 20 })
    treasures.value = res.data.list
  } catch (error) {
    console.error('加载藏宝失败:', error)
  } finally {
    loadingTreasures.value = false
  }
}

const loadHunts = async () => {
  loadingHunts.value = true
  try {
    const res = await getUserHunts({ pageNum: 1, pageSize: 20 })
    hunts.value = res.data.list
  } catch (error) {
    console.error('加载寻宝记录失败:', error)
  } finally {
    loadingHunts.value = false
  }
}

const loadBadges = async () => {
  loadingBadges.value = true
  try {
    const res = await getUserBadges(userId.value)
    badges.value = res.data
  } catch (error) {
    console.error('加载徽章失败:', error)
  } finally {
    loadingBadges.value = false
  }
}

const toggleFollow = async () => {
  ElMessage.info('关注功能实现中')
}

const getTimelineText = (item: any): string => {
  const typeMap: Record<number, string> = {
    1: '发布了一个新藏宝',
    2: '找到了一个藏宝',
    3: '获得了新徽章',
    4: '完成了每日签到',
    5: '发布了寻宝日志'
  }
  return typeMap[item.type] || '进行了某项活动'
}

const getHuntStatusText = (status: number): string => {
  const map: Record<number, string> = {
    0: '正在追踪',
    1: '已找到',
    2: '未找到'
  }
  return map[status] || '未知'
}

const formatDate = (date: string | Date): string => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

const goToHuntDetail = (hunt: any) => {
  if (hunt.huntStatus === 0 && hunt.id) {
    router.push(`/hunt/${hunt.id}`)
  } else if (hunt.treasure?.id) {
    router.push(`/treasure/${hunt.treasure.id}`)
  }
}

const selectAvatar = (source: 'camera' | 'album') => {
  ElMessage.info(`选择${source === 'camera' ? '拍照' : '相册'}功能实现中`)
  showAvatarPopup.value = false
}

watch(activeTab, (val) => {
  switch (val) {
    case 'timeline':
      if (timeline.value.length === 0) loadTimeline()
      break
    case 'treasures':
      if (treasures.value.length === 0) loadTreasures()
      break
    case 'hunts':
      if (hunts.value.length === 0) loadHunts()
      break
    case 'badges':
      if (badges.value.length === 0) loadBadges()
      break
  }
})

onMounted(() => {
  loadUserInfo()
  loadTimeline()
})
</script>

<style scoped lang="scss">
.user-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 70px;

  &__content {
    flex: 1;
  }

  &__header {
    background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
    padding: 20px 16px;
    color: #fff;
  }

  &__avatar-section {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
    position: relative;
  }

  &__avatar-wrapper {
    position: relative;
  }

  &__avatar {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    border: 4px solid rgba(255, 255, 255, 0.3);
    object-fit: cover;

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.2);
      font-size: 40px;
      font-weight: 500;
      color: #fff;
    }
  }

  &__avatar-edit {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 32px;
    height: 32px;
    background: #fff;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    cursor: pointer;
  }

  &__avatar-edit-icon {
    font-size: 16px;
  }

  &__level-badge {
    position: absolute;
    right: calc(50% - 80px);
    bottom: 0;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 12px;
    backdrop-filter: blur(10px);
  }

  &__level-icon {
    font-size: 14px;
  }

  &__level-text {
    font-size: 12px;
    font-weight: 500;
  }

  &__info {
    text-align: center;
    margin-bottom: 16px;
  }

  &__name-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  &__name {
    font-size: 22px;
    font-weight: 600;
    margin: 0;
  }

  &__verified {
    font-size: 12px;
    padding: 2px 8px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 10px;
  }

  &__bio {
    font-size: 14px;
    margin: 0;
    opacity: 0.9;
  }

  &__no-bio {
    opacity: 0.6;
    font-style: italic;
  }

  &__stats {
    display: flex;
    justify-content: space-around;
    padding: 16px 0;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    margin-bottom: 16px;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  &__stat-value {
    font-size: 20px;
    font-weight: 600;
  }

  &__stat-label {
    font-size: 12px;
    opacity: 0.8;
  }

  &__actions {
    display: flex;
    gap: 12px;
  }

  &__action-btn {
    flex: 1;
    height: 44px;
    border: none;
    border-radius: 22px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;

    &:active {
      transform: scale(0.98);
    }

    &--primary {
      background: #fff;
      color: #667eea;

      &.following {
        background: rgba(255, 255, 255, 0.2);
        color: #fff;
      }
    }

    &--secondary {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }
  }

  &__tabs {
    display: flex;
    background: #fff;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  &__tab {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 14px 0;
    cursor: pointer;
    position: relative;
  }

  &__tab-label {
    font-size: 14px;
    color: #666;
    transition: color 0.2s;

    .user-page__tab.active & {
      color: #667eea;
      font-weight: 600;
    }
  }

  &__tab-indicator {
    position: absolute;
    bottom: 0;
    width: 40px;
    height: 3px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 3px 3px 0 0;
  }

  &__tab-content {
    padding: 12px;
  }

  &__loading,
  &__empty {
    padding: 40px 0;
  }

  &__go-home {
    margin-top: 12px;
    padding: 8px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    text-decoration: none;
    border-radius: 20px;
    font-size: 14px;
  }

  &__create-btn {
    margin-top: 12px;
    padding: 8px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    text-decoration: none;
    border-radius: 20px;
    font-size: 13px;
  }

  &__timeline-list {
    position: relative;
    padding-left: 20px;

    &::before {
      content: '';
      position: absolute;
      left: 8px;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #e8e8e8;
    }
  }

  &__timeline-item {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    position: relative;
  }

  &__timeline-dot {
    width: 12px;
    height: 12px;
    background: #667eea;
    border-radius: 50%;
    flex-shrink: 0;
    margin-left: -25px;
    margin-top: 4px;
    border: 2px solid #fff;
    box-shadow: 0 0 0 2px #667eea;
  }

  &__timeline-content {
    flex: 1;
    background: #fff;
    border-radius: 8px;
    padding: 12px;
  }

  &__timeline-time {
    font-size: 12px;
    color: #999;
    margin-bottom: 6px;
  }

  &__timeline-text {
    font-size: 14px;
    color: #333;
    margin: 0 0 10px 0;
  }

  &__timeline-preview {
    display: flex;
    gap: 10px;
    padding: 10px;
    background: #f9f9f9;
    border-radius: 6px;
    cursor: pointer;
  }

  &__preview-image {
    width: 50px;
    height: 50px;
    border-radius: 6px;
    overflow: hidden;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-size: 24px;
    }
  }

  &__preview-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
    justify-content: center;
  }

  &__preview-title {
    font-size: 14px;
    color: #333;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__preview-difficulty {
    font-size: 12px;
    color: #667eea;
  }

  &__treasures-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  &__hunts-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__hunt-item {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #fff;
    border-radius: 12px;
    padding: 12px;
    cursor: pointer;

    &:active {
      opacity: 0.8;
    }
  }

  &__hunt-image {
    width: 60px;
    height: 60px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-size: 28px;
    }
  }

  &__hunt-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__hunt-title {
    font-size: 15px;
    font-weight: 500;
    color: #333;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__hunt-status-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__hunt-status {
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 4px;

    &.found {
      background: #f0f9eb;
      color: #67c23a;
    }

    &.dnf {
      background: #fff1f0;
      color: #f56c6c;
    }

    &.hunting {
      background: #e8f4ff;
      color: #409eff;
    }
  }

  &__hunt-time {
    font-size: 12px;
    color: #999;
  }

  &__hunt-arrow {
    color: #ccc;
    font-size: 20px;
  }

  &__badges-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  &__badge-item {
    display: flex;
    gap: 12px;
    background: #fff;
    border-radius: 12px;
    padding: 12px;
  }

  &__badge-icon {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: linear-gradient(135deg, #ffd700 0%, #ffb700 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    span {
      font-size: 24px;
    }
  }

  &__badge-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    justify-content: center;
  }

  &__badge-name {
    font-size: 14px;
    font-weight: 600;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__badge-desc {
    font-size: 12px;
    color: #666;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__badge-time {
    font-size: 11px;
    color: #999;
  }
}

.avatar-popup {
  padding: 16px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));

  &__option {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    background: #f9f9f9;
    border-radius: 8px;
    margin-bottom: 12px;
    cursor: pointer;

    &:active {
      background: #f0f0f0;
    }
  }

  &__icon {
    font-size: 24px;
  }

  &__text {
    font-size: 15px;
    color: #333;
  }

  &__cancel {
    text-align: center;
    padding: 14px;
    font-size: 15px;
    color: #666;
    cursor: pointer;
  }
}
</style>
