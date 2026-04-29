import { get } from '@/utils/request'

export interface TimelineVO {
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
  user: {
    id: number
    username: string
    nickname: string
    avatar: string
    level: number
  }
  isLiked: boolean
}

export function getTimeline(params: {
  userId?: number
  pageNum?: number
  pageSize?: number
}) {
  return get<{
    list: TimelineVO[]
    total: number
    pageNum: number
    pageSize: number
  }>('/user/timeline', { params })
}
