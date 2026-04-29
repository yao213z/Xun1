import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.locale('zh-cn')
dayjs.extend(relativeTime)

export const formatDate = (date: string | Date, format: string = 'YYYY-MM-DD') => {
  return dayjs(date).format(format)
}

export const formatDateTime = (date: string | Date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

export const formatRelativeTime = (date: string | Date) => {
  return dayjs(date).fromNow()
}

export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}米`
  } else {
    return `${(meters / 1000).toFixed(1)}公里`
  }
}

export const formatPoints = (points: number): string => {
  if (points >= 10000) {
    return `${(points / 10000).toFixed(1)}万`
  }
  return points.toString()
}

export const formatCount = (count: number): string => {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}w`
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`
  }
  return count.toString()
}

export const getDifficultyText = (difficulty: number): string => {
  const map: Record<number, string> = {
    1: '简单',
    2: '较易',
    3: '中等',
    4: '较难',
    5: '困难'
  }
  return map[difficulty] || '未知'
}

export const getDifficultyStars = (difficulty: number): string[] => {
  const stars: string[] = []
  for (let i = 1; i <= 5; i++) {
    stars.push(i <= difficulty ? 'active' : 'inactive')
  }
  return stars
}

export const getSizeText = (sizeType: number): string => {
  const map: Record<number, string> = {
    1: '微型',
    2: '小型',
    3: '普通',
    4: '大型',
    5: '其他'
  }
  return map[sizeType] || '未知'
}

export const getTreasureTypeText = (type: number): string => {
  const map: Record<number, string> = {
    1: '传统',
    2: '虚拟',
    3: '多段',
    4: '活动'
  }
  return map[type] || '未知'
}

export const getHuntStatusText = (status: number): string => {
  const map: Record<number, string> = {
    0: '进行中',
    1: '已找到',
    2: '未找到',
    3: '已放弃'
  }
  return map[status] || '未知'
}

export const getHuntStatusColor = (status: number): string => {
  const map: Record<number, string> = {
    0: '#409eff',
    1: '#67c23a',
    2: '#f56c6c',
    3: '#909399'
  }
  return map[status] || '#909399'
}

export const getRarityText = (rarity: number): string => {
  const map: Record<number, string> = {
    1: '普通',
    2: '稀有',
    3: '史诗',
    4: '传说'
  }
  return map[rarity] || '未知'
}

export const getRarityColor = (rarity: number): string => {
  const map: Record<number, string> = {
    1: '#909399',
    2: '#409eff',
    3: '#e6a23c',
    4: '#f56c6c'
  }
  return map[rarity] || '#909399'
}

export const getTimelineTypeIcon = (type: number): string => {
  const map: Record<number, string> = {
    1: '📦',
    2: '🎉',
    3: '🏆',
    4: '📝',
    5: '✓'
  }
  return map[type] || '📌'
}

export const getTimelineTypeText = (type: number): string => {
  const map: Record<number, string> = {
    1: '发布了新藏宝',
    2: '找到了宝藏',
    3: '获得了新徽章',
    4: '发布了新动态',
    5: '每日签到'
  }
  return map[type] || '有新动态'
}

export const generateQRCodeContent = (): string => {
  return `XB_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`
}

export const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 11) return phone
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

export const maskEmail = (email: string): string => {
  if (!email) return email
  const [name, domain] = email.split('@')
  if (!name || !domain) return email
  const maskedName = name.length > 2 
    ? name.substring(0, 2) + '*'.repeat(name.length - 2)
    : name.substring(0, 1) + '*'
  return `${maskedName}@${domain}`
}
