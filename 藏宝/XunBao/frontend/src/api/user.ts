import { get, post, put, del } from '@/utils/request'

export interface UserProfile {
  id: number
  username: string
  nickname: string
  avatar: string
  email: string
  phone: string
  gender: number
  birthday: string
  signature: string
  points: number
  level: number
  experience: number
  nextLevelExperience: number
  createdTreasureCount: number
  foundTreasureCount: number
  badgeCount: number
  logCount: number
  favoriteCount: number
  createdTime: string
}

export interface UserBadge {
  id: number
  userId: number
  badgeId: number
  unlockTime: string
  isDisplayed: number
  badge: {
    id: number
    badgeName: string
    badgeCode: string
    description: string
    badgeType: number
    rarity: number
    iconUrl: string
    rewardPoints: number
  }
}

export interface TimelineItem {
  id: number
  userId: number
  timelineType: number
  targetType: number
  targetId: number
  title: string
  content: string
  imageUrls: string[]
  locationName: string
  latitude: number
  longitude: number
  viewCount: number
  likeCount: number
  commentCount: number
  createdTime: string
}

export function getUserProfile(userId?: number) {
  const url = userId ? `/user/profile/${userId}` : '/user/profile'
  return get<UserProfile>(url)
}

export function updateUserProfile(data: Partial<UserProfile>) {
  return put('/user/profile', data)
}

export function uploadAvatar(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return post<string>('/user/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function getUserBadges(userId?: number) {
  const url = userId ? `/user/${userId}/badges` : '/user/badges'
  return get<UserBadge[]>(url)
}

export function updateBadgeDisplay(badgeId: number, isDisplayed: boolean) {
  return put(`/user/badge/${badgeId}/display`, { isDisplayed })
}

export function getTimeline(params?: {
  userId?: number
  pageNum?: number
  pageSize?: number
}) {
  return get<{
    list: TimelineItem[]
    total: number
  }>('/user/timeline', { params })
}

export function getPointsHistory(params?: {
  pageNum?: number
  pageSize?: number
}) {
  return get<{
    list: {
      id: number
      points: number
      balance: number
      recordType: number
      description: string
      createdTime: string
    }[]
    total: number
  }>('/user/points-history', { params })
}

export function checkin() {
  return post<{
    success: boolean
    continuousDays: number
    rewardPoints: number
    message: string
  }>('/user/checkin')
}

export function getCheckinStatus() {
  return get<{
    todayChecked: boolean
    continuousDays: number
    thisMonthDays: number
  }>('/user/checkin-status')
}

export const signIn = checkin;
export const getSignInInfo = getCheckinStatus;
export const updateProfile = updateUserProfile;
export const getUserDetail = getUserProfile;

export function getAllBadges() {
  return get<{
    id: number
    name: string
    description: string
    rarity: number
    pointsReward: number
  }[]>('/user/badges/all')
}

export function changePassword(data: { oldPassword: string; newPassword: string; confirmPassword: string }) {
  return put('/user/password', data)
}

export function getUserTreasures(userId: number, params?: { pageNum?: number; pageSize?: number }) {
  return get<{
    list: any[]
    total: number
  }>(`/treasure/user/${userId}`, { params })
}

export function getUserFavorites(userId: number, params?: { pageNum?: number; pageSize?: number }) {
  return get<{
    list: any[]
    total: number
  }>(`/treasure/favorites/${userId}`, { params })
}
