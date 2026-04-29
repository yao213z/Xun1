import { get, put } from '@/utils/request'

export interface BadgeVO {
  id: number
  badgeName: string
  badgeCode: string
  description: string
  badgeType: number
  rarity: number
  iconUrl: string
  unlockCondition: string
  conditionType: number
  conditionValue: number
  rewardPoints: number
  isOwned: boolean
  currentValue: number
}

export interface UserBadgeVO {
  id: number
  badgeId: number
  badgeName: string
  badgeCode: string
  description: string
  badgeType: number
  rarity: number
  iconUrl: string
  rewardPoints: number
  unlockTime: string
  isDisplayed: number
}

export function getAllBadges() {
  return get<BadgeVO[]>('/user/badges/all')
}

export function getUserBadges(userId?: number) {
  const url = userId ? `/user/${userId}/badges` : '/user/badges'
  return get<UserBadgeVO[]>(url)
}

export function updateBadgeDisplay(badgeId: number, isDisplayed: boolean) {
  return put(`/user/badge/${badgeId}/display`, null, {
    params: { isDisplayed }
  })
}
