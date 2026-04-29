import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, register, getUserInfo, logout } from '@/api/auth'
import router from '@/router'

interface User {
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
  roles: string[]
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<User | null>(null)

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => {
    if (!userInfo.value?.roles) return false
    return userInfo.value.roles.some(role => 
      ['SUPER_ADMIN', 'ADMIN', 'AUDITOR'].includes(role)
    )
  })

  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info: User) => {
    userInfo.value = info
  }

  const handleLogin = async (loginForm: { username: string; password: string }) => {
    const res = await login(loginForm)
    setToken(res.data.token)
    await fetchUserInfo()
    return res
  }

  const handleRegister = async (registerForm: { username: string; password: string; email: string }) => {
    return await register(registerForm)
  }

  const fetchUserInfo = async () => {
    if (!token.value) return
    try {
      const res = await getUserInfo()
      setUserInfo(res.data)
    } catch (error) {
      console.error('获取用户信息失败', error)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      token.value = ''
      userInfo.value = null
      localStorage.removeItem('token')
      router.push('/login')
    }
  }

  const updateUserInfo = (info: Partial<User>) => {
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...info }
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isAdmin,
    setToken,
    setUserInfo,
    handleLogin,
    handleRegister,
    fetchUserInfo,
    handleLogout,
    updateUserInfo
  }
})
