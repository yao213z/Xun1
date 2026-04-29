<template>
  <div class="home-page">
    <div class="home-page__header">
      <div class="home-page__search" @click="goToMap">
        <span class="home-page__search-icon">🔍</span>
        <span class="home-page__search-text">搜索附近的藏宝</span>
      </div>
      <div class="home-page__actions">
        <div class="home-page__action" @click="goToCreate">
          <span class="home-page__action-icon">➕</span>
        </div>
      </div>
    </div>

    <div class="home-page__content">
      <div class="home-page__section">
        <div class="home-page__section-header">
          <h3 class="home-page__section-title">
            <span class="home-page__icon">📍</span>
            附近藏宝
          </h3>
          <span class="home-page__more" @click="goToMap">查看更多 →</span>
        </div>

        <div v-if="loadingNearby" class="home-page__loading">
          <Loading />
        </div>

        <div v-else-if="nearbyTreasures.length === 0" class="home-page__empty">
          <Empty icon="🗺️" text="附近暂无藏宝">
            <button class="home-page__refresh-btn" @click="loadNearbyTreasures">
              刷新位置
            </button>
          </Empty>
        </div>

        <div v-else class="home-page__treasures">
          <TreasureCard
            v-for="treasure in nearbyTreasures.slice(0, 4)"
            :key="treasure.id"
            :treasure="treasure"
          />
        </div>
      </div>

      <div class="home-page__section">
        <div class="home-page__section-header">
          <h3 class="home-page__section-title">
            <span class="home-page__icon">🔥</span>
            热门藏宝
          </h3>
        </div>

        <div v-if="loadingHot" class="home-page__loading">
          <Loading />
        </div>

        <div v-else-if="hotTreasures.length === 0" class="home-page__empty">
          <Empty icon="📭" text="暂无热门藏宝" />
        </div>

        <div v-else class="home-page__treasures home-page__treasures--horizontal">
          <div
            v-for="treasure in hotTreasures"
            :key="treasure.id"
            class="home-page__treasure-card"
            @click="goToDetail(treasure.id)"
          >
            <div class="home-page__treasure-image">
              <img v-if="treasure.coverImage" :src="treasure.coverImage" alt="" />
              <div v-else class="home-page__treasure-placeholder">
                <span>📍</span>
              </div>
            </div>
            <div class="home-page__treasure-info">
              <h4 class="home-page__treasure-title">{{ treasure.title }}</h4>
              <div class="home-page__treasure-stats">
                <span>👁 {{ formatCount(treasure.viewCount) }}</span>
                <span>🏆 {{ formatCount(treasure.foundCount) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="home-page__section">
        <div class="home-page__section-header">
          <h3 class="home-page__section-title">
            <span class="home-page__icon">📝</span>
            最新动态
          </h3>
          <router-link to="/log" class="home-page__more">查看更多 →</router-link>
        </div>

        <div v-if="loadingPosts" class="home-page__loading">
          <Loading />
        </div>

        <div v-else-if="posts.length === 0" class="home-page__empty">
          <Empty icon="📝" text="暂无动态" />
        </div>

        <div v-else class="home-page__posts">
          <div
            v-for="post in posts"
            :key="post.id"
            class="home-page__post"
            @click="goToPostDetail(post.id)"
          >
            <div class="home-page__post-header">
              <div class="home-page__post-author">
                <img
                  v-if="post.author?.avatar"
                  :src="post.author.avatar"
                  class="home-page__post-avatar"
                />
                <div v-else class="home-page__post-avatar home-page__post-avatar--placeholder">
                  {{ post.author?.nickname?.charAt(0) || 'U' }}
                </div>
                <div class="home-page__post-info">
                  <span class="home-page__post-name">{{ post.author?.nickname || '用户' }}</span>
                  <span class="home-page__post-time">{{ formatRelativeTime(post.createdTime) }}</span>
                </div>
              </div>
            </div>

            <div class="home-page__post-content">
              <h4 class="home-page__post-title">{{ post.title }}</h4>
              <p class="home-page__post-desc">{{ post.content | truncate(80) }}</p>

              <div v-if="post.images && post.images.length > 0" class="home-page__post-images">
                <img
                  v-for="(img, index) in post.images.slice(0, 3)"
                  :key="index"
                  :src="img"
                  class="home-page__post-image"
                />
              </div>
            </div>

            <div class="home-page__post-footer">
              <span class="home-page__post-stat">
                👁 {{ formatCount(post.viewCount) }}
              </span>
              <span class="home-page__post-stat">
                ❤️ {{ formatCount(post.likeCount) }}
              </span>
              <span class="home-page__post-stat">
                💬 {{ formatCount(post.commentCount) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <TabBar />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getTreasureList, TreasureSimpleVO, TreasureVO } from '@/api/treasure'
import { getLogList, LogVO } from '@/api/log'
import { formatCount, formatRelativeTime } from '@/utils/format'
import TreasureCard from '@/components/TreasureCard.vue'
import TabBar from '@/components/TabBar.vue'
import Loading from '@/components/Loading.vue'
import Empty from '@/components/Empty.vue'

const router = useRouter()

const loadingNearby = ref(false)
const loadingHot = ref(false)
const loadingPosts = ref(false)

const nearbyTreasures = ref<(TreasureSimpleVO | TreasureVO)[]>([])
const hotTreasures = ref<(TreasureSimpleVO | TreasureVO)[]>([])
const posts = ref<LogVO[]>([])

const goToMap = () => {
  router.push('/map')
}

const goToCreate = () => {
  router.push('/treasure/create')
}

const goToDetail = (id: number) => {
  router.push(`/treasure/${id}`)
}

const goToPostDetail = (id: number) => {
  router.push(`/log/${id}`)
}

const loadNearbyTreasures = async () => {
  loadingNearby.value = true
  try {
    const res = await getTreasureList({
      pageNum: 1,
      pageSize: 10,
      auditStatus: 1
    })
    nearbyTreasures.value = res.data.list.slice(0, 4)
  } catch (error) {
    console.error('加载附近藏宝失败:', error)
  } finally {
    loadingNearby.value = false
  }
}

const loadHotTreasures = async () => {
  loadingHot.value = true
  try {
    const res = await getTreasureList({
      pageNum: 1,
      pageSize: 10,
      auditStatus: 1
    })
    hotTreasures.value = res.data.list
      .slice()
      .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
      .slice(0, 10)
  } catch (error) {
    console.error('加载热门藏宝失败:', error)
  } finally {
    loadingHot.value = false
  }
}

const loadPosts = async () => {
  loadingPosts.value = true
  try {
    const res = await getLogList({
      pageNum: 1,
      pageSize: 5
    })
    posts.value = res.data.list
  } catch (error) {
    console.error('加载动态失败:', error)
  } finally {
    loadingPosts.value = false
  }
}

const truncate = (text: string, length: number): string => {
  if (!text) return ''
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

onMounted(() => {
  loadNearbyTreasures()
  loadHotTreasures()
  loadPosts()
})
</script>

<style scoped lang="scss">
.home-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 70px;

  &__header {
    position: sticky;
    top: 0;
    background: #fff;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    z-index: 10;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  }

  &__search {
    flex: 1;
    display: flex;
    align-items: center;
    background: #f5f5f5;
    border-radius: 20px;
    padding: 10px 16px;
    cursor: pointer;

    &-icon {
      font-size: 16px;
      margin-right: 8px;
    }

    &-text {
      font-size: 14px;
      color: #999;
    }
  }

  &__actions {
    display: flex;
    align-items: center;
  }

  &__action {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    cursor: pointer;

    &-icon {
      font-size: 18px;
      color: #fff;
    }
  }

  &__content {
    padding: 12px;
  }

  &__section {
    background: #fff;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 12px;
  }

  &__section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  &__section-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__icon {
    font-size: 18px;
  }

  &__more {
    font-size: 13px;
    color: #999;
    cursor: pointer;
    text-decoration: none;
  }

  &__loading {
    padding: 20px 0;
  }

  &__empty {
    padding: 20px 0;
  }

  &__refresh-btn {
    margin-top: 12px;
    padding: 8px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 16px;
    font-size: 13px;
    cursor: pointer;
  }

  &__treasures {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;

    &--horizontal {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      padding-bottom: 4px;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }
  }

  &__treasure-card {
    flex-shrink: 0;
    width: 140px;
    background: #f9f9f9;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;

    &:active {
      transform: scale(0.98);
    }
  }

  &__treasure-image {
    width: 100%;
    height: 90px;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__treasure-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    font-size: 32px;
  }

  &__treasure-info {
    padding: 8px;
  }

  &__treasure-title {
    font-size: 13px;
    font-weight: 500;
    color: #333;
    margin: 0 0 4px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__treasure-stats {
    display: flex;
    gap: 8px;
    font-size: 11px;
    color: #999;
  }

  &__posts {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__post {
    cursor: pointer;

    &:active {
      opacity: 0.8;
    }
  }

  &__post-header {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
  }

  &__post-author {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__post-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;

    &--placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      font-size: 14px;
      font-weight: 500;
    }
  }

  &__post-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__post-name {
    font-size: 14px;
    font-weight: 500;
    color: #333;
  }

  &__post-time {
    font-size: 12px;
    color: #999;
  }

  &__post-content {
    margin-bottom: 8px;
  }

  &__post-title {
    font-size: 15px;
    font-weight: 500;
    color: #333;
    margin: 0 0 6px 0;
  }

  &__post-desc {
    font-size: 13px;
    color: #666;
    margin: 0 0 8px 0;
    line-height: 1.5;
  }

  &__post-images {
    display: flex;
    gap: 6px;
  }

  &__post-image {
    width: 80px;
    height: 80px;
    border-radius: 6px;
    object-fit: cover;
    flex-shrink: 0;
  }

  &__post-footer {
    display: flex;
    gap: 16px;
    padding-top: 8px;
    border-top: 1px solid #f0f0f0;
  }

  &__post-stat {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #999;
  }
}
</style>
