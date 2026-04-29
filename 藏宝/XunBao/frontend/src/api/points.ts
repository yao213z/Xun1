import { get } from '@/utils/request'

export interface PointsRecordVO {
  id: number
  points: number
  balance: number
  recordType: number
  description: string
  createdTime: string
}

export function getPointsHistory(params: {
  pageNum?: number
  pageSize?: number
}) {
  return get<PointsRecordVO[]>('/user/points-history', { params })
}
