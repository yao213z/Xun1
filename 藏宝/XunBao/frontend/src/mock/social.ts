import { MockResponse, createSuccessResponse, createErrorResponse } from './index'

const mockLogs = [
  {
    id: 1,
    content: '今天在奥林匹克公园找到了一个很棒的宝藏！线索设计得很巧妙，花了大约一个小时才解开。强烈推荐给大家！',
    logType: 1,
    userId: 3,
    user: {
      id: 3,
      username: 'hunter001',
      nickname: '寻宝达人',
      avatar: '',
      level: 15
    },
    targetTreasureId: 1,
    targetTreasure: {
      id: 1,
      title: '市中心公园宝藏探索'
    },
    images: [],
    likeCount: 23,
    commentCount: 8,
    shareCount: 5,
    viewCount: 156,
    isLiked: false,
    status: 1,
    createdTime: '2024-01-15 16:45:00',
    updatedTime: '2024-01-15 16:45:00'
  },
  {
    id: 2,
    content: '刚发布了一个新宝藏，位置在南锣鼓巷附近，难度适中，适合中级玩家尝试。线索设计参考了当地的历史典故，希望大家喜欢！',
    logType: 2,
    userId: 2,
    user: {
      id: 2,
      username: 'testuser',
      nickname: '测试用户',
      avatar: '',
      level: 5
    },
    targetTreasureId: 2,
    targetTreasure: {
      id: 2,
      title: '老城区胡同探秘'
    },
    images: [],
    likeCount: 15,
    commentCount: 3,
    shareCount: 2,
    viewCount: 89,
    isLiked: true,
    status: 1,
    createdTime: '2024-01-15 14:20:00',
    updatedTime: '2024-01-15 14:20:00'
  },
  {
    id: 3,
    content: '今天的寻宝之旅太艰难了...在老城区转了两个小时，愣是没找到入口。有找到的小伙伴能给点提示吗？',
    logType: 3,
    userId: 4,
    user: {
      id: 4,
      username: 'newbie',
      nickname: '新手玩家',
      avatar: '',
      level: 1
    },
    targetTreasureId: null,
    targetTreasure: null,
    images: [],
    likeCount: 5,
    commentCount: 12,
    shareCount: 0,
    viewCount: 45,
    isLiked: false,
    status: 1,
    createdTime: '2024-01-14 18:30:00',
    updatedTime: '2024-01-14 18:30:00'
  }
]

const mockComments = [
  {
    id: 1,
    targetType: 2,
    targetId: 1,
    userId: 2,
    user: {
      id: 2,
      username: 'testuser',
      nickname: '测试用户',
      avatar: ''
    },
    content: '恭喜找到宝藏！我也想去试试',
    likeCount: 3,
    isLiked: false,
    createdTime: '2024-01-15 17:00:00'
  },
  {
    id: 2,
    targetType: 2,
    targetId: 1,
    userId: 4,
    user: {
      id: 4,
      username: 'newbie',
      nickname: '新手玩家',
      avatar: ''
    },
    content: '请问是在哪个位置找到的？能给点线索吗？',
    likeCount: 1,
    isLiked: true,
    createdTime: '2024-01-15 17:15:00'
  }
]

export const mockSocial: Record<string, (method: string, data: any, params: any) => MockResponse> = {
  'GET/log/list': (method, data, params) => {
    let logs = [...mockLogs].filter(l => l.status === 1)
    
    if (params.logType !== undefined && params.logType !== '') {
      logs = logs.filter(l => l.logType === Number(params.logType))
    }
    
    if (params.keyword) {
      const keyword = String(params.keyword).toLowerCase()
      logs = logs.filter(l => 
        l.content.toLowerCase().includes(keyword)
      )
    }

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = logs.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: logs.length,
      page,
      pageSize
    })
  },

  'GET/log/:id': (method, data, params) => {
    const id = Number(params.id)
    const log = mockLogs.find(l => l.id === id)
    
    if (!log) {
      return createErrorResponse(404, '动态不存在')
    }
    
    return createSuccessResponse(log)
  },

  'POST/log': (method, data) => {
    const newLog = {
      id: mockLogs.length + 1,
      content: data.content || '',
      logType: data.logType || 3,
      userId: 2,
      user: {
        id: 2,
        username: 'testuser',
        nickname: '测试用户',
        avatar: '',
        level: 5
      },
      targetTreasureId: data.targetTreasureId || null,
      targetTreasure: data.targetTreasureId ? {
        id: data.targetTreasureId,
        title: '关联藏宝'
      } : null,
      images: data.images || [],
      likeCount: 0,
      commentCount: 0,
      shareCount: 0,
      viewCount: 0,
      isLiked: false,
      status: 1,
      createdTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      updatedTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
    
    mockLogs.unshift(newLog)
    
    return createSuccessResponse({
      id: newLog.id
    }, '发布成功')
  },

  'PUT/log/:id': (method, data, params) => {
    const id = Number(params.id)
    const index = mockLogs.findIndex(l => l.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '动态不存在')
    }
    
    mockLogs[index] = {
      ...mockLogs[index],
      ...data,
      updatedTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
    
    return createSuccessResponse(null, '更新成功')
  },

  'DELETE/log/:id': (method, data, params) => {
    const id = Number(params.id)
    const index = mockLogs.findIndex(l => l.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '动态不存在')
    }
    
    mockLogs.splice(index, 1)
    
    return createSuccessResponse(null, '删除成功')
  },

  'GET/comments/:targetType/:targetId': (method, data, params) => {
    const targetType = Number(params.targetType)
    const targetId = Number(params.targetId)
    
    const comments = mockComments.filter(c => 
      c.targetType === targetType && c.targetId === targetId
    )

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = comments.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: comments.length,
      page,
      pageSize
    })
  },

  'POST/comment': (method, data) => {
    const newComment = {
      id: mockComments.length + 1,
      targetType: data.targetType,
      targetId: data.targetId,
      userId: 2,
      user: {
        id: 2,
        username: 'testuser',
        nickname: '测试用户',
        avatar: ''
      },
      content: data.content,
      likeCount: 0,
      isLiked: false,
      createdTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
    
    mockComments.push(newComment)
    
    return createSuccessResponse({
      id: newComment.id
    }, '评论成功')
  },

  'DELETE/comment/:id': (method, data, params) => {
    const id = Number(params.id)
    const index = mockComments.findIndex(c => c.id === id)
    
    if (index === -1) {
      return createErrorResponse(404, '评论不存在')
    }
    
    mockComments.splice(index, 1)
    
    return createSuccessResponse(null, '删除成功')
  },

  'POST/like/:type/:id': (method, data, params) => {
    const type = Number(params.type)
    const id = Number(params.id)
    
    if (type === 2) {
      const log = mockLogs.find(l => l.id === id)
      if (log) {
        log.isLiked = !log.isLiked
        log.likeCount = log.isLiked ? log.likeCount + 1 : Math.max(0, log.likeCount - 1)
      }
    } else if (type === 3) {
      const comment = mockComments.find(c => c.id === id)
      if (comment) {
        comment.isLiked = !comment.isLiked
        comment.likeCount = comment.isLiked ? comment.likeCount + 1 : Math.max(0, comment.likeCount - 1)
      }
    }
    
    return createSuccessResponse({
      isLiked: true
    }, '操作成功')
  },

  'POST/report': (method, data) => {
    return createSuccessResponse(null, '举报已提交')
  },

  'GET/log/user/:userId': (method, data, params) => {
    const userId = Number(params.userId)
    const logs = mockLogs.filter(l => l.userId === userId)

    const page = Number(params.page) || 1
    const pageSize = Number(params.pageSize) || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const pagedItems = logs.slice(start, end)

    return createSuccessResponse({
      items: pagedItems,
      total: logs.length,
      page,
      pageSize
    })
  },

  'GET/log/hot': () => {
    const hot = [...mockLogs]
      .sort((a, b) => (b.likeCount + b.commentCount * 2) - (a.likeCount + a.commentCount * 2))
      .slice(0, 10)
    
    return createSuccessResponse(hot)
  },

  'GET/log/following': () => {
    return createSuccessResponse(mockLogs.slice(0, 5))
  }
}

export default mockSocial
