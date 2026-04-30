import { MockResponse, createSuccessResponse, createErrorResponse } from './index'

const mockHunts: any[] = []

export const mockHunt: Record<string, (method: string, data: any, params: any) => MockResponse> = {
  'GET/hunt/:id': (method, data, params) => {
    const id = Number(params.id)
    
    const huntDetail = {
      id: id,
      treasureId: 1,
      treasure: {
        id: 1,
        title: '市中心公园宝藏探索',
        images: [],
        address: '北京市朝阳区奥林匹克公园',
        difficulty: 3,
        publisher: {
          id: 2,
          nickname: '测试用户'
        }
      },
      huntStatus: 0,
      currentClueLevel: 1,
      totalClues: 1,
      startTime: '2024-01-15 14:30:00',
      endTime: null,
      pointsEarned: 0,
      rating: null,
      clues: [
        {
          id: 1,
          level: 1,
          content: '从南门进入，向左走50米，看到红色长椅后右转',
          verifyType: 1,
          latitude: 39.992216,
          longitude: 116.399517,
          radius: 30,
          answer: '',
          hints: '',
          unlockType: 1,
          isUnlocked: true,
          isVerified: false
        }
      ]
    }
    
    return createSuccessResponse(huntDetail)
  },

  'GET/hunt/user/:userId': (method, data, params) => {
    const userId = Number(params.userId)
    const statuses = params.status ? [Number(params.status)] : [0, 1, 2]
    
    const userHunts = [
      {
        id: 101,
        treasureId: 1,
        treasure: {
          id: 1,
          title: '市中心公园宝藏探索',
          images: []
        },
        huntStatus: statuses.includes(0) ? 0 : 1,
        currentClueLevel: 1,
        totalClues: 1,
        startTime: '2024-01-15 14:30:00',
        endTime: null,
        pointsEarned: 0,
        rating: null
      },
      {
        id: 102,
        treasureId: 2,
        treasure: {
          id: 2,
          title: '老城区胡同探秘',
          images: []
        },
        huntStatus: 1,
        currentClueLevel: 2,
        totalClues: 2,
        startTime: '2024-01-14 10:00:00',
        endTime: '2024-01-14 12:30:00',
        pointsEarned: 200,
        rating: 4
      }
    ]

    const filtered = userHunts.filter(h => statuses.includes(h.huntStatus))

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = filtered.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: filtered.length,
      page,
      pageSize,
      activeCount: filtered.filter(h => h.huntStatus === 0).length,
      completedCount: filtered.filter(h => h.huntStatus === 1).length,
      dnfCount: filtered.filter(h => h.huntStatus === 2).length
    })
  },

  'POST/hunt/start': (method, data) => {
    const huntId = Date.now()
    
    return createSuccessResponse({
      id: huntId,
      treasureId: data.treasureId,
      huntStatus: 0,
      startTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }, '开始寻宝')
  },

  'PUT/hunt/:id/verify': (method, data) => {
    const success = Math.random() > 0.3
    
    if (success) {
      return createSuccessResponse({
        success: true,
        message: '验证成功'
      }, '线索验证通过')
    } else {
      return createSuccessResponse({
        success: false,
        message: '还未到达目标位置，请继续靠近'
      })
    }
  },

  'POST/hunt/:id/clue/verify': (method, data) => {
    const success = Math.random() > 0.2
    
    if (success) {
      return createSuccessResponse({
        success: true,
        nextClue: {
          id: Date.now(),
          level: 2,
          content: '新的线索内容',
          verifyType: 1,
          latitude: 39.9925,
          longitude: 116.3998,
          radius: 25
        }
      }, '验证成功')
    } else {
      return createErrorResponse(400, '验证失败，请重试')
    }
  },

  'POST/hunt/:id/complete': (method, data) => {
    return createSuccessResponse({
      success: true,
      pointsEarned: 150,
      newBadges: [
        {
          id: Date.now(),
          name: '寻宝达人',
          description: '完成第10次寻宝'
        }
      ]
    }, '恭喜完成寻宝！')
  },

  'PUT/hunt/:id/abandon': (method, data, params) => {
    return createSuccessResponse(null, '已放弃寻宝')
  },

  'GET/hunt/active': () => {
    const activeHunts = [
      {
        id: 101,
        treasureId: 1,
        treasure: {
          id: 1,
          title: '市中心公园宝藏探索',
          images: [],
          difficulty: 3
        },
        currentClueLevel: 1,
        totalClues: 1,
        startTime: '2024-01-15 14:30:00'
      }
    ]
    
    return createSuccessResponse(activeHunts)
  },

  'GET/hunt/stats': () => {
    return createSuccessResponse({
      totalHunts: 156,
      completedHunts: 120,
      dnfHunts: 36,
      successRate: 76.9,
      totalPointsEarned: 15600,
      favoriteTreasures: 45
    })
  },

  'GET/hunt/treasure/:treasureId': (method, data, params) => {
    const treasureId = Number(params.treasureId)
    
    return createSuccessResponse({
      id: 101,
      treasureId: treasureId,
      treasure: {
        id: treasureId,
        title: '市中心公园宝藏探索',
        images: [],
        address: '北京市朝阳区奥林匹克公园',
        difficulty: 3
      },
      huntStatus: 0,
      currentClueLevel: 1,
      totalClues: 1,
      startTime: '2024-01-15 14:30:00'
    })
  },

  'POST/hunt/unlock-clue': (method, data) => {
    return createSuccessResponse({
      id: Date.now(),
      huntId: data.huntId,
      clueId: data.clueId,
      clueLevel: 1,
      unlockTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      unlockMethod: 1
    }, '线索已解锁')
  },

  'POST/hunt/verify': (method, data) => {
    const success = Math.random() > 0.2
    
    if (success) {
      return createSuccessResponse({
        success: true,
        rewardPoints: 150,
        message: '验证成功！恭喜找到宝藏！'
      }, '验证成功')
    } else {
      return createSuccessResponse({
        success: false,
        message: '还未到达目标位置，请继续靠近'
      })
    }
  },

  'PUT/hunt/:id/give-up': (method, data, params) => {
    return createSuccessResponse(null, '已放弃寻宝')
  },

  'GET/hunt/my-list': (method, data, params) => {
    const statuses = params.huntStatus !== undefined ? [Number(params.huntStatus)] : [0, 1, 2]
    
    const hunts = [
      {
        id: 101,
        treasureId: 1,
        treasure: {
          id: 1,
          title: '市中心公园宝藏探索',
          description: '奥林匹克公园内的宝藏',
          latitude: 39.992216,
          longitude: 116.399517,
          address: '北京市朝阳区奥林匹克公园',
          difficulty: 3,
          images: []
        },
        huntStatus: 0,
        startTime: '2024-01-15 14:30:00',
        findTime: null,
        giveUpTime: null,
        currentClueId: 1,
        currentClueLevel: 1,
        progressPercent: 0,
        rewardPoints: 0
      },
      {
        id: 102,
        treasureId: 2,
        treasure: {
          id: 2,
          title: '老城区胡同探秘',
          description: '南锣鼓巷附近的宝藏',
          latitude: 39.938173,
          longitude: 116.403414,
          address: '北京市东城区南锣鼓巷',
          difficulty: 4,
          images: []
        },
        huntStatus: 1,
        startTime: '2024-01-14 10:00:00',
        findTime: '2024-01-14 12:30:00',
        giveUpTime: null,
        currentClueId: null,
        currentClueLevel: 2,
        progressPercent: 100,
        rewardPoints: 200
      }
    ]

    const filtered = hunts.filter(h => statuses.includes(h.huntStatus))

    const page = Number(params.pageNum) || Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = filtered.slice(start, end)

    return createSuccessResponse({
      list: pagedItems,
      total: filtered.length,
      pageNum: page,
      pageSize
    })
  },

  'GET/hunt/:id/unlocked-clues': (method, data, params) => {
    const huntId = Number(params.id)
    
    return createSuccessResponse([
      {
        id: 1,
        huntId: huntId,
        userId: 2,
        clueId: 1,
        clueLevel: 1,
        unlockTime: '2024-01-15 14:35:00',
        unlockMethod: 1,
        unlockLatitude: 39.992216,
        unlockLongitude: 116.399517
      }
    ])
  }
}

export default mockHunt
