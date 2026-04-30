import { get, post, put, del } from '@/utils/request'

export interface Treasure {
  id: number
  userId: number
  title: string
  description: string
  treasureType: number
  difficulty: number
  terrain: number
  sizeType: number
  latitude: number
  longitude: number
  address: string
  province: string
  city: string
  district: string
  geofenceRadius: number
  qrCodeContent: string
  hints: string
  isPublished: number
  publishTime: string
  auditStatus: number
  auditRemark: string
  auditTime: string
  viewCount: number
  foundCount: number
  dnfCount: number
  favoriteCount: number
  status: number
  createdTime: string
  images: TreasureImage[]
  clues: TreasureClue[]
  publisher: {
    id: number
    username: string
    nickname: string
    avatar: string
  }
}

export interface TreasureImage {
  id: number
  treasureId: number
  imageType: number
  imageUrl: string
  thumbnailUrl: string
}

export interface TreasureClue {
  id: number
  treasureId: number
  clueLevel: number
  clueType: number
  content: string
  imageUrl: string
  audioUrl: string
  latitude: number
  longitude: number
  geofenceRadius: number
  hint: string
  unlockCondition: string
  isRequired: number
}

export interface CreateTreasureForm {
  title: string
  description: string
  treasureType: number
  difficulty: number
  terrain: number
  sizeType: number
  latitude: number
  longitude: number
  address: string
  province: string
  city: string
  district: string
  geofenceRadius: number
  hints: string
  clues: Partial<TreasureClue>[]
  images: string[]
}

export interface TreasureSearchParams {
  keyword?: string
  treasureType?: number
  difficulty?: number
  sizeType?: number
  auditStatus?: number
  userId?: number
  latitude?: number
  longitude?: number
  radius?: number
  pageNum?: number
  pageSize?: number
}

export function getTreasureList(params: TreasureSearchParams) {
  return get<{
    list: Treasure[]
    total: number
    pageNum: number
    pageSize: number
    pages: number
  }>('/treasure/list', { params })
}

export function getTreasureById(id: number) {
  return get<Treasure>(`/treasure/${id}`)
}

export function getTreasuresNearby(params: { latitude: number; longitude: number; radius: number; pageSize?: number }) {
  return get<Treasure[]>('/treasure/nearby', { params })
}

export function createTreasure(data: CreateTreasureForm) {
  return post<number>('/treasure', data)
}

export function updateTreasure(id: number, data: Partial<CreateTreasureForm>) {
  return put(`/treasure/${id}`, data)
}

export function publishTreasure(id: number) {
  return put(`/treasure/${id}/publish`)
}

export function deleteTreasure(id: number) {
  return del(`/treasure/${id}`)
}

export function getMyCreatedTreasures(params?: { pageNum?: number; pageSize?: number }) {
  return get<{
    list: Treasure[]
    total: number
  }>('/treasure/my-created', { params })
}

export function getCluesByTreasureId(treasureId: number) {
  return get<TreasureClue[]>(`/treasure/${treasureId}/clues`)
}

export const getNearbyTreasures = getTreasuresNearby;
export const getTreasureDetail = getTreasureById;

export function startHunt(treasureId: number) {
  return post<{ id: number }>(`/treasure/hunt/${treasureId}`)
}

export function toggleFavorite(treasureId: number) {
  return post<{ isFavorited: boolean }>(`/treasure/favorite/${treasureId}`)
}

export function updateTreasureStatus(treasureId: number, status: number) {
  return put(`/treasure/${treasureId}/status`, { status })
}

export function getUserTreasures(userId: number, params?: { pageNum?: number; pageSize?: number; status?: number }) {
  return get<{
    list: Treasure[]
    total: number
  }>(`/treasure/user/${userId}`, { params })
}
