import { get, post, del } from '@/utils/request'

export interface CommentVO {
  id: number
  userId: number
  targetType: number
  targetId: number
  parentId: number
  replyUserId: number
  content: string
  likeCount: number
  status: number
  createdTime: string
  user: {
    id: number
    username: string
    nickname: string
    avatar: string
    level: number
  }
  replyUser?: {
    id: number
    username: string
    nickname: string
    avatar: string
    level: number
  }
  children: CommentVO[]
  isLiked: boolean
}

export interface CreateCommentDTO {
  targetType: number
  targetId: number
  parentId?: number
  replyUserId?: number
  content: string
}

export function getComments(targetType: number, targetId: number) {
  return get<CommentVO[]>('/social/comment/list', {
    params: { targetType, targetId }
  })
}

export function createComment(data: CreateCommentDTO) {
  return post<number>('/social/comment', data)
}

export function deleteComment(commentId: number) {
  return del(`/social/comment/${commentId}`)
}

export function toggleLike(targetType: number, targetId: number) {
  return post('/social/like', null, {
    params: { targetType, targetId }
  })
}

export function createReport(data: {
  targetType: number
  targetId: number
  reportType: number
  reason: string
  images?: string[]
}) {
  return post('/social/report', data)
}
