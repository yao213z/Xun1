import { MockResponse, createSuccessResponse, createErrorResponse } from './index'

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
  },
  {
    id: 4,
    username: 'auditor',
    nickname: '审核员',
    avatar: '',
    email: 'audit@xunbao.com',
    phone: '13800138003',
    level: 10,
    points: 10000,
    role: 2,
    status: 1,
    isVerified: true,
    createdTreasureCount: 5,
    foundTreasureCount: 23,
    badgeCount: 3,
    followerCount: 25,
    followingCount: 10,
    createdTime: '2024-01-03 10:00:00',
    lastLoginTime: '2024-01-15 08:00:00'
  },
  {
    id: 5,
    username: 'banned',
    nickname: '被禁用用户',
    avatar: '',
    email: '',
    phone: '',
    level: 3,
    points: 500,
    role: 0,
    status: 0,
    isVerified: false,
    createdTreasureCount: 0,
    foundTreasureCount: 1,
    badgeCount: 0,
    followerCount: 0,
    followingCount: 0,
    createdTime: '2024-01-08 15:00:00',
    lastLoginTime: '2024-01-10 16:00:00'
  }
]

const mockAuditTreasures = [
  {
    id: 1,
    title: '市中心公园宝藏探索',
    description: '这是一个测试藏宝，位于奥林匹克公园内。',
    images: [],
    publisher: {
      id: 2,
      nickname: '测试用户',
      username: 'testuser'
    },
    difficulty: 3,
    terrain: 2,
    treasureType: 1,
    sizeType: 3,
    address: '北京市朝阳区奥林匹克公园',
    latitude: 39.992216,
    longitude: 116.399517,
    status: 1,
    createdTime: '2024-01-15 10:30:00',
    clues: [
      {
        id: 1,
        level: 1,
        content: '从南门进入，向左走50米',
        verifyType: 1,
        latitude: 39.992216,
        longitude: 116.399517
      }
    ]
  },
  {
    id: 4,
    title: '博物馆探险',
    description: '在历史博物馆附近的藏宝',
    images: [],
    publisher: {
      id: 2,
      nickname: '测试用户',
      username: 'testuser'
    },
    difficulty: 3,
    terrain: 2,
    treasureType: 2,
    sizeType: 3,
    address: '北京市东城区历史博物馆',
    latitude: 39.916333,
    longitude: 116.403258,
    status: 1,
    createdTime: '2024-01-13 16:30:00',
    clues: []
  }
]

const mockReports = [
  {
    id: 1,
    reportType: 3,
    reporter: {
      id: 2,
      nickname: '测试用户',
      username: 'testuser'
    },
    targetUser: {
      id: 3,
      nickname: '寻宝达人',
      username: 'hunter001'
    },
    reason: '发布违规内容',
    description: '该用户发布的动态包含违规内容，请求删除。',
    status: 0,
    createdTime: '2024-01-15 14:30:00'
  },
  {
    id: 2,
    reportType: 2,
    reporter: {
      id: 4,
      nickname: '新手玩家',
      username: 'newbie'
    },
    targetUser: {
      id: 2,
      nickname: '测试用户',
      username: 'testuser'
    },
    reason: '藏宝位置不存在',
    description: '该藏宝的位置信息有误，无法找到。',
    status: 1,
    createdTime: '2024-01-14 10:20:00'
  }
]

const mockBadges = [
  {
    id: 1,
    name: '初次寻宝',
    description: '完成第一次寻宝',
    rarity: 1,
    pointsReward: 50,
    unlockCondition: '完成第一次寻宝',
    status: 1,
    unlockCount: 156,
    createdTime: '2024-01-01 00:00:00'
  },
  {
    id: 2,
    name: '探险家',
    description: '累计找到10个藏宝',
    rarity: 2,
    pointsReward: 100,
    unlockCondition: '累计找到10个藏宝',
    status: 1,
    unlockCount: 89,
    createdTime: '2024-01-01 00:00:00'
  },
  {
    id: 3,
    name: '藏宝大师',
    description: '发布50个藏宝',
    rarity: 3,
    pointsReward: 200,
    unlockCondition: '发布50个藏宝',
    status: 1,
    unlockCount: 23,
    createdTime: '2024-01-01 00:00:00'
  },
  {
    id: 4,
    name: '连续签到30天',
    description: '连续签到30天',
    rarity: 4,
    pointsReward: 300,
    unlockCondition: '连续签到30天',
    status: 0,
    unlockCount: 0,
    createdTime: '2024-01-01 00:00:00'
  }
]

const mockDashboardStats = {
  totalUsers: 1258,
  todayNewUsers: 23,
  totalTreasures: 342,
  pendingAuditTreasures: 12,
  totalHunts: 2856,
  huntSuccessRate: 68.5,
  pendingReports: 5
}

export const mockAdmin: Record<string, (method: string, data: any, params: any) => MockResponse> = {
  'GET/admin/stats': () => {
    return createSuccessResponse(mockDashboardStats)
  },

  'GET/admin/stats/trend': () => {
    return createSuccessResponse({
      dates: ['01-10', '01-11', '01-12', '01-13', '01-14', '01-15'],
      newUsers: [15, 20, 18, 25, 22, 23],
      treasureCounts: [5, 8, 6, 10, 7, 9],
      huntCounts: [45, 62, 55, 78, 65, 72]
    })
  },

  'GET/admin/users': (method, data, params) => {
    let users = [...mockUsers]
    
    if (params.keyword) {
      const keyword = String(params.keyword).toLowerCase()
      users = users.filter(u => 
        u.username.toLowerCase().includes(keyword) ||
        (u.nickname && u.nickname.toLowerCase().includes(keyword))
      )
    }
    
    if (params.status !== undefined && params.status !== '') {
      users = users.filter(u => u.status === Number(params.status))
    }
    
    if (params.role !== undefined && params.role !== '') {
      users = users.filter(u => u.role === Number(params.role))
    }

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = users.slice(start, end)

    return createSuccessResponse({
      items: pagedItems.map(u => ({
        ...u,
        password: undefined
      })),
      total: users.length,
      page,
      pageSize
    })
  },

  'GET/admin/user/:id': (method, data, params) => {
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

  'PUT/admin/user/:id/status': (method, data) => {
    const id = Number(data.id)
    const index = mockUsers.findIndex(u => u.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '用户不存在')
    }
    
    mockUsers[index].status = data.status
    
    return createSuccessResponse(null, '状态更新成功')
  },

  'PUT/admin/user/:id/role': (method, data) => {
    const id = Number(data.id)
    const index = mockUsers.findIndex(u => u.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '用户不存在')
    }
    
    mockUsers[index].role = data.role
    
    return createSuccessResponse(null, '角色更新成功')
  },

  'GET/admin/treasures/audit': (method, data, params) => {
    let treasures = [...mockAuditTreasures]
    
    if (params.status !== undefined && params.status !== '') {
      treasures = treasures.filter(t => t.status === Number(params.status))
    }

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = treasures.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: treasures.length,
      page,
      pageSize
    })
  },

  'GET/admin/treasure/:id': (method, data, params) => {
    const id = Number(params.id)
    const treasure = mockAuditTreasures.find(t => t.id === id)
    
    if (!treasure) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    return createSuccessResponse(treasure)
  },

  'PUT/admin/treasure/:id/audit': (method, data) => {
    const id = Number(data.id)
    const index = mockAuditTreasures.findIndex(t => t.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    mockAuditTreasures[index].status = data.status
    mockAuditTreasures.splice(index, 1)
    
    return createSuccessResponse(null, data.status === 2 ? '审核通过' : '已拒绝')
  },

  'GET/admin/reports': (method, data, params) => {
    let reports = [...mockReports]
    
    if (params.status !== undefined && params.status !== '') {
      reports = reports.filter(r => r.status === Number(params.status))
    }
    
    if (params.reportType !== undefined && params.reportType !== '') {
      reports = reports.filter(r => r.reportType === Number(params.reportType))
    }

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = reports.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: reports.length,
      page,
      pageSize
    })
  },

  'GET/admin/report/:id': (method, data, params) => {
    const id = Number(params.id)
    const report = mockReports.find(r => r.id === id)
    
    if (!report) {
      return createErrorResponse(404, '举报不存在')
    }
    
    return createSuccessResponse(report)
  },

  'PUT/admin/report/:id/handle': (method, data) => {
    const id = Number(data.id)
    const index = mockReports.findIndex(r => r.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '举报不存在')
    }
    
    mockReports[index].status = data.status
    
    return createSuccessResponse(null, data.status === 1 ? '已处理' : '已驳回')
  },

  'GET/admin/badges': (method, data, params) => {
    let badges = [...mockBadges]
    
    if (params.status !== undefined && params.status !== '') {
      badges = badges.filter(b => b.status === Number(params.status))
    }

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = badges.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: badges.length,
      page,
      pageSize
    })
  },

  'POST/admin/badge': (method, data) => {
    const newBadge = {
      id: mockBadges.length + 1,
      name: data.name || '',
      description: data.description || '',
      rarity: data.rarity || 1,
      pointsReward: data.pointsReward || 50,
      unlockCondition: data.unlockCondition || '',
      status: data.status ?? 1,
      unlockCount: 0,
      createdTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
    
    mockBadges.push(newBadge)
    
    return createSuccessResponse({
      id: newBadge.id
    }, '创建成功')
  },

  'PUT/admin/badge/:id': (method, data, params) => {
    const id = Number(params.id)
    const index = mockBadges.findIndex(b => b.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '徽章不存在')
    }
    
    mockBadges[index] = {
      ...mockBadges[index],
      ...data
    }
    
    return createSuccessResponse(null, '更新成功')
  },

  'PUT/admin/badge/:id/status': (method, data) => {
    const id = Number(data.id)
    const index = mockBadges.findIndex(b => b.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '徽章不存在')
    }
    
    mockBadges[index].status = data.status
    
    return createSuccessResponse(null, '状态更新成功')
  },

  'GET/admin/config': () => {
    return createSuccessResponse({
      siteName: '藏宝寻宝互动平台',
      siteDescription: '一个基于位置的藏宝寻宝互动平台',
      contactEmail: 'contact@xunbao.com',
      icpNumber: '京ICP备2024000000号-1',
      points: {
        dailySignIn: 10,
        continuousSignIn: 5,
        firstHunt: 100,
        treasureFound: 50,
        treasureCreated: 30,
        comment: 5
      },
      features: {
        enableRegister: true,
        enableAudit: true,
        enableReport: true,
        enableSignIn: true,
        enableBadge: true,
        enableSocial: true,
        enableUpload: true
      },
      map: {
        provider: 1,
        defaultLat: 39.9042,
        defaultLng: 116.4074,
        defaultZoom: 13
      }
    })
  },

  'PUT/admin/config': (method, data) => {
    return createSuccessResponse(null, '配置保存成功')
  },

  'GET/admin/logs': (method, data, params) => {
    return createSuccessResponse({
      items: [
        { id: 1, action: '用户登录', username: 'testuser', ip: '192.168.1.100', time: '2024-01-15 14:30:00' },
        { id: 2, action: '发布藏宝', username: 'hunter001', ip: '192.168.1.101', time: '2024-01-15 13:20:00' },
        { id: 3, action: '审核藏宝', username: 'admin', ip: '192.168.1.1', time: '2024-01-15 12:00:00' },
        { id: 4, action: '用户注册', username: 'newuser', ip: '192.168.1.102', time: '2024-01-15 10:15:00' },
        { id: 5, action: '禁用用户', username: 'admin', ip: '192.168.1.1', time: '2024-01-15 09:00:00' }
      ],
      total: 156,
      page: 1,
      pageSize: 10
    })
  },

  'POST/admin/log/export': () => {
    return createSuccessResponse({
      downloadUrl: '/exports/operation_logs_20240115.xlsx'
    }, '导出成功')
  }
}

export default mockAdmin
