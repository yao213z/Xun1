import { get, post, put, del } from '@/utils/request'

export interface LogVO {
  id: number
  userId: number
  treasureId: number
  huntId: number
  logType: number
  title: string
  content: string
  isSpoiler: number
  viewCount: number
  likeCount: number
  commentCount: number
  status: number
  createdTime: string
  updatedTime: string
  images: string[]
  author: {
    id: number
    username: string
    nickname: string
    avatar: string
    level: number
  }
  treasure: {
    id: number
    title: string
    latitude: number
    longitude: number
    address: string
  }
  isLiked: boolean
}

export interface CreateLogDTO {
  title: string
  content: string
  images?: string[]
  locationName?: string
  latitude?: number
  longitude?: number
  treasureId?: number
}

export function getLogList(params: {
  pageNum?: number
  pageSize?: number
  userId?: number
}) {
  return get<{
    list: LogVO[]
    total: number
    pageNum: number
    pageSize: number
  }>('/social/post/list', { params })
}

export function getLogDetail(logId: number) {
  return get<LogVO>(`/social/post/${logId}`)
}

export function createLog(data: CreateLogDTO) {
  return post<number>('/social/post', data)
}

export function deleteLog(logId: number) {
  return del(`/social/post/${logId}`)
}
