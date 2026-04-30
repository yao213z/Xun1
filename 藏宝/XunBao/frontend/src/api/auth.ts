import { post, get, put } from '@/utils/request'

export interface LoginForm {
  username: string
  password: string
}

export interface RegisterForm {
  username: string
  password: string
  confirmPassword: string
  email: string
  phone?: string
}

export interface LoginResult {
  token: string
  refreshToken: string
  expiresIn: number
}

export interface UserInfo {
  id: number
  username: string
  nickname: string
  avatar: string
  email: string
  phone: string
  gender: number
  birthday: string
  signature: string
  points: number
  level: number
  experience: number
  nextLevelExperience: number
  roles: string[]
  permissions: string[]
}

export function login(data: LoginForm) {
  return post<LoginResult>('/auth/login', data)
}

export function register(data: RegisterForm) {
  return post('/auth/register', data)
}

export function logout() {
  return post('/auth/logout')
}

export function refreshToken(refreshToken: string) {
  return post<LoginResult>('/auth/refresh-token', { refreshToken })
}

export function getUserInfo() {
  return get<UserInfo>('/auth/user-info')
}

export function updateUserInfo(data: Partial<UserInfo>) {
  return put('/auth/user-info', data)
}

export function updatePassword(data: { oldPassword: string; newPassword: string; confirmPassword: string }) {
  return put('/auth/password', data)
}

export function sendVerifyCode(email: string) {
  return post('/auth/send-verify-code', { email })
}

export function resetPassword(data: { email: string; verifyCode: string; newPassword: string }) {
  return post('/auth/reset-password', data)
}
