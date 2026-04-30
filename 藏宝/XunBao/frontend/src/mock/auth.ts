import { MockResponse, createSuccessResponse, createErrorResponse } from './index'

let mockUserToken = 'mock_jwt_token_' + Date.now()

const mockUsers = [
  {
    id: 1,
    username: 'admin',
    nickname: '系统管理员',
    avatar: '',
    email: 'admin@xunbao.com',
    phone: '13800138000',
    level: 20,
    points: 50000,
    role: 3,
    status: 1,
    isVerified: true,
    createdTreasureCount: 0,
    foundTreasureCount: 0,
    badgeCount: 0,
    createdTime: '2024-01-01 00:00:00',
    lastLoginTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    username: 'testuser',
    nickname: '测试用户',
    avatar: '',
    email: 'test@xunbao.com',
    phone: '13800138001',
    level: 5,
    points: 3500,
    role: 0,
    status: 1,
    isVerified: false,
    createdTreasureCount: 2,
    foundTreasureCount: 8,
    badgeCount: 2,
    createdTime: '2024-01-05 14:20:00',
    lastLoginTime: '2024-01-10 16:45:00'
  }
]

export const mockAuth: Record<string, (method: string, data: any, params: any) => MockResponse> = {
  'POST/auth/login': (method, data) => {
    const user = mockUsers.find(u => 
      (u.username === data.username || u.email === data.username || u.phone === data.username)
    )
    
    if (user) {
      if (user.status !== 1) {
        return createErrorResponse(403, '账号已被禁用')
      }
      
      mockUserToken = 'mock_jwt_token_' + Date.now()
      return createSuccessResponse({
        token: mockUserToken,
        refreshToken: 'mock_refresh_token_' + Date.now(),
        expiresIn: 7200,
        user: {
          ...user,
          password: undefined
        }
      }, '登录成功')
    }
    
    return createErrorResponse(401, '用户名或密码错误')
  },

  'POST/auth/register': (method, data) => {
    const exists = mockUsers.some(u => 
      u.username === data.username || 
      u.email === data.email || 
      u.phone === data.phone
    )
    
    if (exists) {
      return createErrorResponse(400, '用户名/邮箱/手机号已被注册')
    }
    
    const newUser = {
      id: mockUsers.length + 1,
      username: data.username,
      nickname: data.nickname || data.username,
      avatar: '',
      email: data.email || '',
      phone: data.phone || '',
      level: 1,
      points: 100,
      role: 0,
      status: 1,
      isVerified: false,
      createdTreasureCount: 0,
      foundTreasureCount: 0,
      badgeCount: 0,
      createdTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      lastLoginTime: ''
    }
    
    mockUsers.push(newUser)
    
    return createSuccessResponse({
      id: newUser.id,
      username: newUser.username
    }, '注册成功')
  },

  'POST/auth/logout': () => {
    mockUserToken = ''
    return createSuccessResponse(null, '已退出登录')
  },

  'POST/auth/refresh-token': (method, data) => {
    mockUserToken = 'mock_jwt_token_' + Date.now()
    return createSuccessResponse({
      token: mockUserToken,
      refreshToken: 'mock_refresh_token_' + Date.now(),
      expiresIn: 7200
    }, 'Token刷新成功')
  },

  'POST/auth/send-verify-code': (method, data) => {
    if (!data.email && !data.phone) {
      return createErrorResponse(400, '请提供邮箱或手机号')
    }
    
    console.log('[Mock] 发送验证码到:', data.email || data.phone, '验证码: 123456')
    
    return createSuccessResponse(null, '验证码已发送')
  },

  'POST/auth/reset-password': (method, data) => {
    if (data.code !== '123456') {
      return createErrorResponse(400, '验证码错误')
    }
    
    const user = mockUsers.find(u => 
      u.email === data.email || u.phone === data.phone
    )
    
    if (!user) {
      return createErrorResponse(400, '用户不存在')
    }
    
    return createSuccessResponse(null, '密码重置成功')
  },

  'GET/auth/current': () => {
    const user = mockUsers[1] || mockUsers[0]
    return createSuccessResponse({
      ...user,
      password: undefined
    })
  },

  'GET/auth/user-info': () => {
    const user = mockUsers[1] || mockUsers[0]
    return createSuccessResponse({
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      email: user.email,
      phone: user.phone,
      gender: user.gender || 0,
      birthday: user.birthday || '',
      signature: user.bio || '',
      points: user.points,
      level: user.level,
      experience: user.points * 10,
      nextLevelExperience: (user.level + 1) * 1000,
      roles: user.role >= 2 ? ['admin'] : ['user'],
      permissions: user.role >= 2 ? ['read', 'write', 'delete', 'audit'] : ['read', 'write']
    })
  },

  'PUT/auth/user-info': (method, data) => {
    const userId = 2
    const index = mockUsers.findIndex(u => u.id === userId)
    
    if (index !== -1) {
      mockUsers[index] = {
        ...mockUsers[index],
        ...data,
        avatar: data.avatar || mockUsers[index].avatar,
        nickname: data.nickname || mockUsers[index].nickname,
        email: data.email || mockUsers[index].email,
        phone: data.phone || mockUsers[index].phone,
        gender: data.gender ?? mockUsers[index].gender,
        birthday: data.birthday || mockUsers[index].birthday,
        bio: data.signature ?? mockUsers[index].bio
      }
    }
    
    return createSuccessResponse(null, '更新成功')
  },

  'PUT/auth/password': (method, data) => {
    if (data.oldPassword === 'password' || data.oldPassword === '123456') {
      if (data.newPassword !== data.confirmPassword) {
        return createErrorResponse(400, '两次输入的密码不一致')
      }
      return createSuccessResponse(null, '密码修改成功')
    }
    return createErrorResponse(400, '原密码错误')
  },

  'GET/auth/check-username': (method, data, params) => {
    const exists = mockUsers.some(u => u.username === params.username)
    return createSuccessResponse({
      available: !exists
    })
  },

  'GET/auth/check-email': (method, data, params) => {
    const exists = mockUsers.some(u => u.email === params.email)
    return createSuccessResponse({
      available: !exists
    })
  }
}

export default mockAuth
