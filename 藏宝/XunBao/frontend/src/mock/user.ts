import { MockResponse, createSuccessResponse, createErrorResponse } from './index'

const mockUsers = [
  {
    id: 1,
    username: 'admin',
    nickname: '系统管理员',
    avatar: '',
    email: 'admin@xunbao.com',
    phone: '13800138000',
    gender: 0,
    birthday: '',
    city: '北京市',
    bio: '系统管理员',
    level: 20,
    points: 50000,
    role: 3,
    status: 1,
    isVerified: true,
    createdTreasureCount: 0,
    foundTreasureCount: 0,
    badgeCount: 0,
    followerCount: 0,
    followingCount: 0,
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
    gender: 1,
    birthday: '1990-01-01',
    city: '北京市',
    bio: '一个热爱寻宝的普通人',
    level: 5,
    points: 3500,
    role: 0,
    status: 1,
    isVerified: false,
    createdTreasureCount: 2,
    foundTreasureCount: 8,
    badgeCount: 2,
    followerCount: 12,
    followingCount: 5,
    createdTime: '2024-01-05 14:20:00',
    lastLoginTime: '2024-01-10 16:45:00'
  },
  {
    id: 3,
    username: 'hunter001',
    nickname: '寻宝达人',
    avatar: '',
    email: 'hunter@xunbao.com',
    phone: '13800138002',
    gender: 1,
    birthday: '1985-05-15',
    city: '上海市',
    bio: '资深寻宝玩家，已找到150+宝藏',
    level: 15,
    points: 35000,
    role: 0,
    status: 1,
    isVerified: true,
    createdTreasureCount: 32,
    foundTreasureCount: 156,
    badgeCount: 8,
    followerCount: 892,
    followingCount: 45,
    createdTime: '2024-01-02 08:30:00',
    lastLoginTime: '2024-01-15 09:30:00'
  }
]

const mockBadges = [
  { id: 1, name: '初次寻宝', description: '完成第一次寻宝', rarity: 1, pointsReward: 50, isUnlocked: true, unlockedTime: '2024-01-05' },
  { id: 2, name: '探险家', description: '累计找到10个藏宝', rarity: 2, pointsReward: 100, isUnlocked: true, unlockedTime: '2024-01-08' },
  { id: 3, name: '藏宝大师', description: '发布50个藏宝', rarity: 3, pointsReward: 200, isUnlocked: false, unlockedTime: null },
  { id: 4, name: '连续签到30天', description: '连续签到30天', rarity: 4, pointsReward: 300, isUnlocked: false, unlockedTime: null }
]

let signInInfo = {
  hasSignedToday: false,
  continuousDays: 5,
  totalDays: 23,
  pointsEarned: 0
}

export const mockUser: Record<string, (method: string, data: any, params: any) => MockResponse> = {
  'GET/user/current': () => {
    const user = mockUsers[1] || mockUsers[0]
    return createSuccessResponse({
      ...user,
      password: undefined
    })
  },

  'GET/user/:id': (method, data, params) => {
    const id = Number(params.id)
    const user = mockUsers.find(u => u.id === id)
    
    if (!user) {
      return createErrorResponse(404, '用户不存在')
    }
    
    return createSuccessResponse({
      ...user,
      password: undefined
    })
  },

  'PUT/user/profile': (method, data) => {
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
        city: data.city || mockUsers[index].city,
        bio: data.bio ?? mockUsers[index].bio
      }
    }
    
    return createSuccessResponse(null, '更新成功')
  },

  'PUT/user/avatar': (method, data) => {
    return createSuccessResponse({
      url: data.url || 'https://example.com/avatar.png'
    }, '头像上传成功')
  },

  'POST/user/password': (method, data) => {
    if (data.oldPassword === 'password' || data.oldPassword === '123456') {
      return createSuccessResponse(null, '密码修改成功')
    }
    return createErrorResponse(400, '原密码错误')
  },

  'GET/user/signin/info': () => {
    return createSuccessResponse({
      ...signInInfo
    })
  },

  'POST/user/signin': () => {
    if (signInInfo.hasSignedToday) {
      return createErrorResponse(400, '今日已签到')
    }
    
    signInInfo.hasSignedToday = true
    signInInfo.continuousDays++
    signInInfo.totalDays++
    signInInfo.pointsEarned = 10 + (signInInfo.continuousDays > 1 ? 5 : 0)
    
    return createSuccessResponse({
      hasSignedToday: true,
      continuousDays: signInInfo.continuousDays,
      totalDays: signInInfo.totalDays,
      pointsEarned: signInInfo.pointsEarned
    }, '签到成功')
  },

  'GET/user/:userId/badges': (method, data, params) => {
    const userId = Number(params.userId)
    
    return createSuccessResponse(mockBadges)
  },

  'GET/user/badges/all': () => {
    return createSuccessResponse(mockBadges)
  },

  'GET/user/:userId/favorites': (method, data, params) => {
    const userId = Number(params.userId)
    
    return createSuccessResponse({
      items: [
        {
          id: 1,
          title: '市中心公园宝藏探索',
          images: [],
          address: '北京市朝阳区奥林匹克公园',
          difficulty: 3,
          viewCount: 1256,
          favoriteCount: 156,
          foundCount: 89,
          isFavorited: true
        },
        {
          id: 2,
          title: '老城区胡同探秘',
          images: [],
          address: '北京市东城区南锣鼓巷',
          difficulty: 4,
          viewCount: 892,
          favoriteCount: 234,
          foundCount: 45,
          isFavorited: true
        }
      ],
      total: 2,
      page: 1,
      pageSize: 10
    })
  },

  'GET/user/following': () => {
    return createSuccessResponse({
      items: [
        {
          id: 3,
          nickname: '寻宝达人',
          avatar: '',
          level: 15,
          isVerified: true,
          createdTreasureCount: 32,
          foundTreasureCount: 156,
          followerCount: 892
        }
      ],
      total: 1,
      page: 1,
      pageSize: 10
    })
  },

  'GET/user/followers': () => {
    return createSuccessResponse({
      items: [
        {
          id: 4,
          nickname: '新手玩家',
          avatar: '',
          level: 2,
          isVerified: false,
          createdTreasureCount: 0,
          foundTreasureCount: 1,
          followerCount: 2
        }
      ],
      total: 1,
      page: 1,
      pageSize: 10
    })
  },

  'POST/user/follow/:targetId': (method, data, params) => {
    const targetId = Number(params.targetId)
    
    return createSuccessResponse({
      isFollowing: true
    }, '关注成功')
  },

  'DELETE/user/follow/:targetId': (method, data, params) => {
    const targetId = Number(params.targetId)
    
    return createSuccessResponse({
      isFollowing: false
    }, '已取消关注')
  },

  'GET/user/timeline': (method, data, params) => {
    const userId = Number(params.userId) || 2
    
    return createSuccessResponse({
      items: [
        {
          id: 1,
          type: 'treasure_found',
          title: '找到宝藏',
          description: '恭喜您成功找到「市中心公园宝藏探索」！',
          time: '2024-01-15 16:30',
          points: 150,
          targetType: 'treasure',
          targetId: 1
        },
        {
          id: 2,
          type: 'hunt_start',
          title: '开始寻宝',
          description: '您开始了寻宝「老城区胡同探秘」',
          time: '2024-01-15 14:20',
          targetType: 'treasure',
          targetId: 2
        },
        {
          id: 3,
          type: 'badge_earned',
          title: '获得徽章',
          description: '恭喜您获得「探险家」徽章！',
          time: '2024-01-14 18:00',
          badgeName: '探险家'
        },
        {
          id: 4,
          type: 'treasure_create',
          title: '发布藏宝',
          description: '您成功发布了新藏宝「校园神秘角落」',
          time: '2024-01-14 10:15',
          targetType: 'treasure',
          targetId: 3
        },
        {
          id: 5,
          type: 'sign_in',
          title: '每日签到',
          description: '连续签到第 5 天，获得额外奖励',
          time: '2024-01-14 08:00',
          points: 50
        }
      ],
      total: 5,
      page: 1,
      pageSize: 10
    })
  },

  'GET/user/stats': (method, data, params) => {
    const userId = Number(params.userId) || 2
    const user = mockUsers.find(u => u.id === userId)
    
    return createSuccessResponse({
      totalTreasures: user?.createdTreasureCount || 0,
      totalFinds: user?.foundTreasureCount || 0,
      totalBadges: user?.badgeCount || 0,
      totalPoints: user?.points || 0,
      totalSignInDays: 23,
      favoriteCount: 12,
      followerCount: user?.followerCount || 0,
      followingCount: user?.followingCount || 0,
      successRate: 75.5
    })
  },

  'GET/user/search': (method, data, params) => {
    const keyword = String(params.keyword || '').toLowerCase()
    const results = mockUsers.filter(u => 
      u.username.toLowerCase().includes(keyword) ||
      (u.nickname && u.nickname.toLowerCase().includes(keyword))
    )

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = results.slice(start, end)

    return createSuccessResponse({
      items: pagedItems.map(u => ({
        ...u,
        password: undefined
      })),
      total: results.length,
      page,
      pageSize
    })
  }
}

export default mockUser
