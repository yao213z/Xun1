import { get, post, put } from '@/utils/request'

export interface TreasureHunt {
  id: number
  userId: number
  treasureId: number
  huntStatus: number
  startTime: string
  findTime: string
  giveUpTime: string
  currentClueId: number
  currentClueLevel: number
  progressPercent: number
  verifyMethod: number
  verifyLatitude: number
  verifyLongitude: number
  verifyQrContent: string
  isRewarded: number
  rewardPoints: number
  treasure: {
    id: number
    title: string
    description: string
    latitude: number
    longitude: number
    address: string
    difficulty: number
    images: { imageUrl: string }[]
  }
}

export interface ClueUnlock {
  id: number
  huntId: number
  userId: number
  clueId: number
  clueLevel: number
  unlockTime: string
  unlockMethod: number
  unlockLatitude: number
  unlockLongitude: number
}

export function startHunt(treasureId: number) {
  return post<TreasureHunt>('/hunt/start', { treasureId })
}

export function getHuntById(huntId: number) {
  return get<TreasureHunt>(`/hunt/${huntId}`)
}

export function getHuntByTreasureId(treasureId: number) {
  return get<TreasureHunt>(`/hunt/treasure/${treasureId}`)
}

export function unlockClue(data: { huntId: number; clueId: number; latitude?: number; longitude?: number }) {
  return post<ClueUnlock>('/hunt/unlock-clue', data)
}

export function verifyTreasure(data: { 
  huntId: number
  verifyMethod: number
  latitude?: number
  longitude?: number
  qrContent?: string
}) {
  return post<{ success: boolean; rewardPoints: number; message: string }>('/hunt/verify', data)
}

export function giveUpHunt(huntId: number) {
  return put(`/hunt/${huntId}/give-up`)
}

export function getMyHunts(params?: { 
  huntStatus?: number
  pageNum?: number
  pageSize?: number
}) {
  return get<{
    list: TreasureHunt[]
    total: number
  }>('/hunt/my-list', { params })
}

export function getUnlockedClues(huntId: number) {
  return get<ClueUnlock[]>(`/hunt/${huntId}/unlocked-clues`)
}

export const getHuntDetail = getHuntById;
export const verifyClue = unlockClue;

export function completeHunt(huntId: number) {
  return post<{
    success: boolean
    rewardPoints: number
    newBadges?: any[]
  }>(`/hunt/${huntId}/complete`)
}

export function getUserHunts(userId: number, params?: { huntStatus?: number; pageNum?: number; pageSize?: number }) {
  return get<{
    list: TreasureHunt[]
    total: number
  }>(`/hunt/user/${userId}`, { params })
}

export function abandonHunt(huntId: number) {
  return put(`/hunt/${huntId}/give-up`)
}
