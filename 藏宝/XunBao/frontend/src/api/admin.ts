import { get, post, put } from '@/utils/request';

export interface TreasureAuditVO {
  id: number;
  userId: number;
  title: string;
  description: string;
  treasureType: number;
  difficulty: number;
  latitude: number;
  longitude: number;
  address: string;
  isPublished: number;
  publishTime: string;
  auditStatus: number;
  auditRemark: string;
  auditTime: string;
  viewCount: number;
  foundCount: number;
  status: number;
  createdTime: string;
}

export interface ReportVO {
  id: number;
  userId: number;
  targetType: number;
  targetId: number;
  reportType: number;
  reason: string;
  imageUrls?: string[];
  processStatus: number;
  processRemark?: string;
  processUserId?: number;
  processTime?: string;
  createdTime: string;
}

export interface UserAdminVO {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  email: string;
  phone: string;
  gender: number;
  points: number;
  level: number;
  experience: number;
  status: number;
  lastLoginTime: string;
  createdTime: string;
}

export function getPendingTreasures(auditStatus = 0, pageNum = 1, pageSize = 10) {
  return get<{
    list: TreasureAuditVO[];
    total: number;
    pageNum: number;
    pageSize: number;
    pages: number;
  }>('/admin/treasure-audit/list', {
    params: { auditStatus, pageNum, pageSize }
  });
}

export function auditTreasure(treasureId: number, auditStatus: number, auditRemark?: string) {
  return post(`/admin/treasure-audit/${treasureId}`, null, {
    params: { auditStatus, auditRemark }
  });
}

export function getPendingLogs(status = 2, pageNum = 1, pageSize = 10) {
  return get<{
    list: any[];
    total: number;
    pageNum: number;
    pageSize: number;
    pages: number;
  }>('/admin/log-audit/list', {
    params: { status, pageNum, pageSize }
  });
}

export function auditLog(logId: number, status: number, remark?: string) {
  return post(`/admin/log-audit/${logId}`, null, {
    params: { status, remark }
  });
}

export function getReports(processStatus?: number, pageNum = 1, pageSize = 10) {
  const params: Record<string, any> = { pageNum, pageSize };
  if (processStatus !== undefined) {
    params.processStatus = processStatus;
  }
  return get<{
    list: ReportVO[];
    total: number;
    pageNum: number;
    pageSize: number;
    pages: number;
  }>('/admin/report/list', { params });
}

export function processReport(reportId: number, processStatus: number, processRemark?: string) {
  return post(`/admin/report/${reportId}/process`, null, {
    params: { processStatus, processRemark }
  });
}

export function getUserList(keyword?: string, status?: number, pageNum = 1, pageSize = 10) {
  const params: Record<string, any> = { pageNum, pageSize };
  if (keyword) params.keyword = keyword;
  if (status !== undefined) params.status = status;
  return get<{
    list: UserAdminVO[];
    total: number;
    pageNum: number;
    pageSize: number;
    pages: number;
  }>('/admin/user/list', { params });
}

export function updateUserStatus(userId: number, status: number) {
  return put(`/admin/user/${userId}/status`, null, {
    params: { status }
  });
}

export function getDashboard() {
  return get<{
    totalTreasures: number;
    pendingTreasures: number;
    totalUsers: number;
    pendingReports: number;
  }>('/admin/dashboard');
}

export const getDashboardStats = getDashboard;
