import { get, post } from '@/utils/request'

export interface CheckinStatusVO {
  todayChecked: boolean
  continuousDays: number
  thisMonthDays: number
}

export interface CheckinResultVO {
  success: boolean
  continuousDays: number
  rewardPoints: number
  message: string
}

export function getCheckinStatus() {
  return get<CheckinStatusVO>('/user/checkin-status')
}

export function checkin() {
  return post<CheckinResultVO>('/user/checkin')
}
