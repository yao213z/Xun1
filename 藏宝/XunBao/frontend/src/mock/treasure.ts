import { MockResponse, createSuccessResponse, createErrorResponse } from './index'

const mockTreasures = [
  {
    id: 1,
    title: '市中心公园宝藏探索',
    description: '这是一个测试藏宝，位于奥林匹克公园内。沿着主路向南走，在大树旁边可以找到一个小石盒。',
    hints: '在大树旁边',
    latitude: 39.992216,
    longitude: 116.399517,
    address: '北京市朝阳区奥林匹克公园',
    radius: 30,
    difficulty: 3,
    terrain: 2,
    treasureType: 1,
    sizeType: 3,
    status: 2,
    viewCount: 1256,
    foundCount: 89,
    dnfCount: 12,
    favoriteCount: 156,
    needsQrCode: false,
    pointsReward: 100,
    userId: 2,
    publisher: {
      id: 2,
      username: 'testuser',
      nickname: '测试用户',
      avatar: '',
      level: 5,
      createdTreasureCount: 2,
      foundTreasureCount: 8
    },
    images: [],
    clues: [
      {
        id: 1,
        level: 1,
        content: '从南门进入，向左走50米，看到红色长椅后右转',
        verifyType: 1,
        latitude: 39.992216,
        longitude: 116.399517,
        answer: '',
        hints: '',
        unlockType: 1,
        radius: 30,
        isUnlocked: true,
        isVerified: false
      }
    ],
    createdTime: '2024-01-15 10:30:00',
    updatedTime: '2024-01-15 10:30:00',
    isFavorited: false,
    distance: 1200
  },
  {
    id: 2,
    title: '老城区胡同探秘',
    description: '多阶段藏宝，需要逐步解开线索。第一个线索在胡同口的石碑上。',
    hints: '找到胡同口的石碑',
    latitude: 39.944813,
    longitude: 116.403497,
    address: '北京市东城区南锣鼓巷',
    radius: 20,
    difficulty: 4,
    terrain: 3,
    treasureType: 3,
    sizeType: 2,
    status: 2,
    viewCount: 892,
    foundCount: 45,
    dnfCount: 8,
    favoriteCount: 234,
    needsQrCode: true,
    pointsReward: 200,
    userId: 2,
    publisher: {
      id: 2,
      username: 'testuser',
      nickname: '测试用户',
      avatar: '',
      level: 5,
      createdTreasureCount: 2,
      foundTreasureCount: 8
    },
    images: [],
    clues: [
      {
        id: 2,
        level: 1,
        content: '找到胡同口的石碑，上面刻着一个年份',
        verifyType: 3,
        latitude: null,
        longitude: null,
        answer: '北京',
        hints: '',
        unlockType: 1,
        radius: 50,
        isUnlocked: true,
        isVerified: false
      },
      {
        id: 3,
        level: 2,
        content: '沿着主胡同走100米，左转进入小胡同',
        verifyType: 1,
        latitude: 39.944813,
        longitude: 116.403497,
        answer: '',
        hints: '',
        unlockType: 2,
        radius: 30,
        isUnlocked: false,
        isVerified: false
      }
    ],
    createdTime: '2024-01-14 14:20:00',
    updatedTime: '2024-01-14 14:20:00',
    isFavorited: true,
    distance: 5800
  },
  {
    id: 3,
    title: '校园神秘角落',
    description: '在大学校园里隐藏的小宝藏，适合初学者尝试。',
    hints: '靠近图书馆',
    latitude: 39.952356,
    longitude: 116.330363,
    address: '北京市海淀区中关村',
    radius: 15,
    difficulty: 1,
    terrain: 1,
    treasureType: 1,
    sizeType: 1,
    status: 0,
    viewCount: 123,
    foundCount: 0,
    dnfCount: 0,
    favoriteCount: 5,
    needsQrCode: false,
    pointsReward: 50,
    userId: 2,
    publisher: {
      id: 2,
      username: 'testuser',
      nickname: '测试用户',
      avatar: '',
      level: 5,
      createdTreasureCount: 2,
      foundTreasureCount: 8
    },
    images: [],
    clues: [
      {
        id: 4,
        level: 1,
        content: '在图书馆正门左手边的花坛里',
        verifyType: 1,
        latitude: 39.952356,
        longitude: 116.330363,
        answer: '',
        hints: '',
        unlockType: 1,
        radius: 20,
        isUnlocked: true,
        isVerified: false
      }
    ],
    createdTime: '2024-01-16 09:15:00',
    updatedTime: '2024-01-16 09:15:00',
    isFavorited: false,
    distance: 8500
  },
  {
    id: 4,
    title: '博物馆探险',
    description: '在历史博物馆附近的藏宝，需要结合历史知识解答谜题。',
    hints: '',
    latitude: 39.916333,
    longitude: 116.403258,
    address: '北京市东城区历史博物馆',
    radius: 25,
    difficulty: 3,
    terrain: 2,
    treasureType: 2,
    sizeType: 3,
    status: 1,
    viewCount: 456,
    foundCount: 23,
    dnfCount: 5,
    favoriteCount: 89,
    needsQrCode: false,
    pointsReward: 150,
    userId: 2,
    publisher: {
      id: 2,
      username: 'testuser',
      nickname: '测试用户',
      avatar: '',
      level: 5,
      createdTreasureCount: 2,
      foundTreasureCount: 8
    },
    images: [],
    clues: [
      {
        id: 5,
        level: 1,
        content: '博物馆正门牌匾上的年份是多少？',
        verifyType: 3,
        latitude: null,
        longitude: null,
        answer: '1959',
        hints: '',
        unlockType: 1,
        radius: 50,
        isUnlocked: true,
        isVerified: false
      }
    ],
    createdTime: '2024-01-13 16:30:00',
    updatedTime: '2024-01-13 16:30:00',
    isFavorited: false,
    distance: 3200
  }
]

const mockHuntStatuses: Record<number, any> = {
  1: {
    id: 101,
    huntStatus: 0,
    currentClueLevel: 1,
    totalClues: 2
  }
}

export const mockTreasure: Record<string, (method: string, data: any, params: any) => MockResponse> = {
  'GET/treasure/list': (method, data, params) => {
    let treasures = [...mockTreasures].filter(t => t.status === 2)
    
    if (params.status !== undefined) {
      treasures = treasures.filter(t => t.status === Number(params.status))
    }
    
    if (params.keyword) {
      const keyword = String(params.keyword).toLowerCase()
      treasures = treasures.filter(t => 
        t.title.toLowerCase().includes(keyword) ||
        t.address.toLowerCase().includes(keyword)
      )
    }
    
    if (params.difficulty) {
      treasures = treasures.filter(t => t.difficulty === Number(params.difficulty))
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

  'GET/treasure/nearby': (method, data, params) => {
    return createSuccessResponse(mockTreasures.filter(t => t.status === 2).slice(0, 20))
  },

  'GET/treasure/:id': (method, data, params) => {
    const id = params.id || data.id
    const treasure = mockTreasures.find(t => t.id === Number(id))
    
    if (!treasure) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    return createSuccessResponse({
      ...treasure,
      huntStatus: mockHuntStatuses[treasure.id]
    })
  },

  'GET/treasure/user/:userId': (method, data, params) => {
    const userId = Number(params.userId)
    let treasures = mockTreasures.filter(t => t.userId === userId)
    
    if (params.status !== undefined) {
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
      pageSize,
      draftCount: treasures.filter(t => t.status === 0).length,
      pendingCount: treasures.filter(t => t.status === 1).length,
      publishedCount: treasures.filter(t => t.status === 2).length,
      offlineCount: treasures.filter(t => t.status === 5).length
    })
  },

  'GET/treasure/favorites/:userId': (method, data, params) => {
    const favorites = mockTreasures.filter(t => t.isFavorited)
    
    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = favorites.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: favorites.length,
      page,
      pageSize
    })
  },

  'POST/treasure': (method, data) => {
    const newTreasure = {
      id: mockTreasures.length + 1,
      title: data.title || '新藏宝',
      description: data.description || '',
      hints: data.hints || '',
      latitude: data.latitude || 39.9,
      longitude: data.longitude || 116.4,
      address: data.address || '',
      radius: data.radius || 30,
      difficulty: data.difficulty || 3,
      terrain: data.terrain || 3,
      treasureType: data.treasureType || 1,
      sizeType: data.sizeType || 3,
      status: data.status || 0,
      viewCount: 0,
      foundCount: 0,
      dnfCount: 0,
      favoriteCount: 0,
      needsQrCode: data.needsQrCode || false,
      pointsReward: data.pointsReward || 100,
      userId: 2,
      publisher: {
        id: 2,
        username: 'testuser',
        nickname: '测试用户',
        avatar: '',
        level: 5,
        createdTreasureCount: 2,
        foundTreasureCount: 8
      },
      images: data.images || [],
      clues: data.clues || [],
      createdTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      updatedTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      isFavorited: false,
      distance: 0
    }
    
    mockTreasures.push(newTreasure)
    
    return createSuccessResponse({
      id: newTreasure.id
    }, '发布成功')
  },

  'PUT/treasure/:id': (method, data) => {
    const id = Number(data.id)
    const index = mockTreasures.findIndex(t => t.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    mockTreasures[index] = {
      ...mockTreasures[index],
      ...data,
      updatedTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
    
    return createSuccessResponse(null, '更新成功')
  },

  'DELETE/treasure/:id': (method, data, params) => {
    const id = Number(params.id)
    const index = mockTreasures.findIndex(t => t.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    mockTreasures.splice(index, 1)
    
    return createSuccessResponse(null, '删除成功')
  },

  'PUT/treasure/:id/status': (method, data) => {
    const id = Number(data.id)
    const index = mockTreasures.findIndex(t => t.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    mockTreasures[index].status = data.status
    mockTreasures[index].updatedTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
    
    return createSuccessResponse(null, '状态更新成功')
  },

  'POST/treasure/favorite/:id': (method, data, params) => {
    const id = Number(params.id)
    const treasure = mockTreasures.find(t => t.id === id)
    
    if (!treasure) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    treasure.isFavorited = !treasure.isFavorited
    
    if (treasure.isFavorited) {
      treasure.favoriteCount++
    } else {
      treasure.favoriteCount = Math.max(0, treasure.favoriteCount - 1)
    }
    
    return createSuccessResponse({
      isFavorited: treasure.isFavorited
    }, treasure.isFavorited ? '已收藏' : '已取消收藏')
  },

  'POST/treasure/hunt/:id': (method, data, params) => {
    const id = Number(params.id)
    const treasure = mockTreasures.find(t => t.id === id)
    
    if (!treasure) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    if (treasure.status !== 2) {
      return createErrorResponse(400, '该藏宝未发布')
    }
    
    const huntId = Date.now()
    mockHuntStatuses[id] = {
      id: huntId,
      huntStatus: 0,
      currentClueLevel: 1,
      totalClues: treasure.clues?.length || 1
    }
    
    return createSuccessResponse({
      id: huntId
    }, '开始寻宝')
  },

  'GET/treasure/search': (method, data, params) => {
    const keyword = String(params.keyword || '').toLowerCase()
    let results = mockTreasures.filter(t => 
      t.status === 2 && (
        t.title.toLowerCase().includes(keyword) ||
        t.address.toLowerCase().includes(keyword) ||
        t.description.toLowerCase().includes(keyword)
      )
    )

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = results.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: results.length,
      page,
      pageSize
    })
  },

  'GET/treasure/hot': () => {
    const hot = [...mockTreasures]
      .filter(t => t.status === 2)
      .sort((a, b) => (b.viewCount + b.favoriteCount * 2) - (a.viewCount + a.favoriteCount * 2))
      .slice(0, 10)
    
    return createSuccessResponse(hot)
  },

  'GET/treasure/recommended': () => {
    return createSuccessResponse(mockTreasures.filter(t => t.status === 2).slice(0, 6))
  },

  'GET/treasure/my-created': (method, data, params) => {
    const userId = 2
    let treasures = mockTreasures.filter(t => t.userId === userId)
    
    if (params.status !== undefined) {
      treasures = treasures.filter(t => t.status === Number(params.status))
    }

    const page = Number(params.pageNum) || Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = treasures.slice(start, end)

    return createSuccessResponse({
      list: pagedItems,
      total: treasures.length,
      pageNum: page,
      pageSize
    })
  },

  'PUT/treasure/:id/publish': (method, data, params) => {
    const id = Number(params.id)
    const index = mockTreasures.findIndex(t => t.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    mockTreasures[index].status = 1
    mockTreasures[index].updatedTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
    
    return createSuccessResponse(null, '已提交审核')
  },

  'GET/treasure/:id/clues': (method, data, params) => {
    const id = Number(params.id)
    const treasure = mockTreasures.find(t => t.id === id)
    
    if (!treasure) {
      return createErrorResponse(404, '藏宝不存在')
    }
    
    return createSuccessResponse(treasure.clues || [])
  }
}

export default mockTreasure
