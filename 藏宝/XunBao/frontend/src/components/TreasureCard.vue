<template>
  <div class="treasure-card" @click="handleClick">
    <div class="treasure-card__image">
      <img v-if="coverImage" :src="coverImage" :alt="treasure.title" class="treasure-card__img" />
      <div v-else class="treasure-card__placeholder">
        <span class="treasure-card__icon">📍</span>
      </div>
      <div class="treasure-card__distance" v-if="treasure.distance !== undefined">
        <span :style="{ color: distanceColor }">{{ formatDistance(treasure.distance) }}</span>
      </div>
      <div class="treasure-card__status" v-if="showStatus && huntStatus">
        <span :style="{ backgroundColor: huntStatusColor }">
          {{ huntStatusText }}
        </span>
      </div>
    </div>
    <div class="treasure-card__content">
      <h3 class="treasure-card__title">{{ treasure.title }}</h3>
      <p class="treasure-card__desc">{{ treasure.description | truncate(50) }}</p>
      <div class="treasure-card__meta">
        <div class="treasure-card__tag">
          <span class="tag" :style="{ backgroundColor: difficultyColor, color: '#fff' }">
            {{ getDifficultyText(treasure.difficulty) }}
          </span>
        </div>
        <div class="treasure-card__stats">
          <span class="treasure-card__stat">
            <i class="iconfont">👁</i>
            {{ formatCount(treasure.viewCount) }}
          </span>
          <span class="treasure-card__stat">
            <i class="iconfont">🏆</i>
            {{ formatCount(treasure.foundCount) }}
          </span>
          <span class="treasure-card__stat" v-if="treasure.isFavorited !== undefined">
            <i class="iconfont">{{ treasure.isFavorited ? '❤️' : '🤍' }}</i>
          </span>
        </div>
      </div>
      <div class="treasure-card__address" v-if="treasure.address">
        <i class="iconfont">📍</i>
        {{ treasure.address }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { TreasureSimpleVO, TreasureVO, HuntStatusVO } from '@/api/treasure'
import { formatDistance, formatCount, getDifficultyText } from '@/utils/format'
import { getHuntStatusText, getHuntStatusColor } from '@/utils/format'

interface Props {
  treasure: TreasureSimpleVO | TreasureVO
  showStatus?: boolean
  huntStatus?: HuntStatusVO | null
}

const props = withDefaults(defineProps<Props>(), {
  showStatus: true,
  huntStatus: null
})

const router = useRouter()

const coverImage = computed(() => {
  if ('images' in props.treasure && props.treasure.images?.length) {
    const cover = props.treasure.images.find((img: any) => img.imageType === 1)
    if (cover) {
      return cover.imageUrl
    }
    return props.treasure.images[0].imageUrl
  }
  if ('coverImage' in props.treasure) {
    return props.treasure.coverImage
  }
  return null
})

const difficultyColor = computed(() => {
  const colors: Record<number, string> = {
    1: '#67c23a',
    2: '#909399',
    3: '#e6a23c',
    4: '#f56c6c',
    5: '#c23531'
  }
  return colors[props.treasure.difficulty] || '#909399'
})

const distanceColor = computed(() => {
  if (props.treasure.distance === undefined) return '#909399'
  const dist = props.treasure.distance
  if (dist < 100) return '#67c23a'
  if (dist < 500) return '#e6a23c'
  if (dist < 1000) return '#f56c6c'
  return '#909399'
})

const huntStatusText = computed(() => {
  if (!props.huntStatus) return ''
  return getHuntStatusText(props.huntStatus.huntStatus)
})

const huntStatusColor = computed(() => {
  if (!props.huntStatus) return '#909399'
  return getHuntStatusColor(props.huntStatus.huntStatus)
})

const handleClick = () => {
  router.push(`/treasure/${props.treasure.id}`)
}

const truncate = (text: string, length: number): string => {
  if (!text) return ''
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}
</script>

<style scoped lang="scss">
.treasure-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;

  &:active {
    transform: scale(0.98);
  }

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  }

  &__image {
    position: relative;
    width: 100%;
    height: 160px;
    overflow: hidden;

    .treasure-card__img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .treasure-card__placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

      .treasure-card__icon {
        font-size: 48px;
        opacity: 0.8;
      }
    }

    .treasure-card__distance {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(0, 0, 0, 0.6);
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      color: #fff;
    }

    .treasure-card__status {
      position: absolute;
      top: 10px;
      right: 10px;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      color: #fff;
    }
  }

  &__content {
    padding: 12px;
  }

  &__title {
    font-size: 15px;
    font-weight: 600;
    color: #333;
    margin: 0 0 6px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__desc {
    font-size: 13px;
    color: #666;
    margin: 0 0 10px 0;
    height: 36px;
    line-height: 18px;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  &__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  &__tag {
    display: flex;
    gap: 6px;

    .tag {
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
    }
  }

  &__stats {
    display: flex;
    gap: 12px;

    .treasure-card__stat {
      display: flex;
      align-items: center;
      gap: 2px;
      font-size: 12px;
      color: #999;

      .iconfont {
        font-size: 14px;
      }
    }
  }

  &__address {
    font-size: 12px;
    color: #999;
    display: flex;
    align-items: center;
    gap: 4px;

    .iconfont {
      font-size: 12px;
    }
  }
}
</style>
