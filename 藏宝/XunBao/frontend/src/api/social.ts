import { get, post, del } from '@/utils/request';

export interface PostCreateParams {
  title: string;
  content: string;
  images?: string[];
  locationName?: string;
  latitude?: number;
  longitude?: number;
  treasureId?: number;
}

export interface CommentCreateParams {
  targetType: number;
  targetId: number;
  parentId?: number;
  replyUserId?: number;
  content: string;
}

export interface ReportCreateParams {
  targetType: number;
  targetId: number;
  reportType: number;
  reason: string;
  images?: string[];
}

export interface PostVO {
  id: number;
  userId: number;
  title: string;
  content: string;
  images?: string[];
  locationName?: string;
  latitude?: number;
  longitude?: number;
  treasureId?: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  status: number;
  createdTime: string;
  updatedTime: string;
  author?: UserSimpleVO;
  treasure?: TreasureSimpleVO;
  isLiked?: boolean;
}

export interface UserSimpleVO {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  level: number;
}

export interface TreasureSimpleVO {
  id: number;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string;
}

export interface CommentVO {
  id: number;
  userId: number;
  targetType: number;
  targetId: number;
  parentId: number;
  replyUserId: number;
  content: string;
  likeCount: number;
  status: number;
  createdTime: string;
  user?: UserSimpleVO;
  replyUser?: UserSimpleVO;
  children?: CommentVO[];
  isLiked?: boolean;
}

export function createPost(data: PostCreateParams) {
  return post<number>('/social/post', data);
}

export function getPostList(pageNum = 1, pageSize = 10) {
  return get<{
    list: PostVO[];
    total: number;
    pageNum: number;
    pageSize: number;
    pages: number;
  }>('/social/post/list', {
    params: { pageNum, pageSize }
  });
}

export function getPostDetail(postId: number) {
  return get<PostVO>(`/social/post/${postId}`);
}

export function deletePost(postId: number) {
  return del(`/social/post/${postId}`);
}

export function createComment(data: CommentCreateParams) {
  return post<number>('/social/comment', data);
}

export function getComments(targetType: number, targetId: number) {
  return get<CommentVO[]>('/social/comment/list', {
    params: { targetType, targetId }
  });
}

export function deleteComment(commentId: number) {
  return del(`/social/comment/${commentId}`);
}

export function toggleLike(targetType: number, targetId: number) {
  return post('/social/like', null, {
    params: { targetType, targetId }
  });
}

export function createReport(data: ReportCreateParams) {
  return post('/social/report', data);
}

export function getMyPosts(pageNum = 1, pageSize = 10) {
  return get<{
    list: PostVO[];
    total: number;
    pageNum: number;
    pageSize: number;
    pages: number;
  }>('/social/post/my', {
    params: { pageNum, pageSize }
  });
}

export function getPostsByUserId(userId: number, pageNum = 1, pageSize = 10) {
  return get<PostVO[]>(`/social/post/user/${userId}`, {
    params: { pageNum, pageSize }
  });
}

export const createLog = createPost;
export const getLogDetail = getPostDetail;
export const getLogs = getPostList;
export const reportLog = createReport;

export function searchTreasures(keyword: string) {
  return get<{
    list: TreasureSimpleVO[];
    total: number;
  }>('/treasure/search', {
    params: { keyword }
  });
}
