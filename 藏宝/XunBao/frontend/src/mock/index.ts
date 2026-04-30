import { mockAuth } from './auth'
import { mockTreasure } from './treasure'
import { mockHunt } from './hunt'
import { mockUser } from './user'
import { mockSocial } from './social'
import { mockAdmin } from './admin'

export interface MockResponse {
  code: number
  message: string
  data: any
}

export interface MockConfig {
  enabled: boolean
  delay: number
  autoDelay: boolean
  successRate: number
}

const config: MockConfig = {
  enabled: true,
  delay: 300,
  autoDelay: true,
  successRate: 0.95
}

const mockHandlers: Record<string, (method: string, data: any, params: any) => MockResponse> = {
  ...mockAuth,
  ...mockTreasure,
  ...mockHunt,
  ...mockUser,
  ...mockSocial,
  ...mockAdmin
}

const normalizeUrl = (url: string): string => {
  let normalized = url
    .replace(/\/api\//, '/')
    .replace(/\/+$/, '')
    .toLowerCase()

  normalized = normalized
    .replace(/\/\d+/g, '/:id')
    .replace(/\/(user|treasure|hunt|log)\/[^/]+$/, '/$1/:id')

  return normalized
}

export function findMockHandler(url: string, method: string): ((method: string, data: any, params: any) => MockResponse) | null {
  const normalized = normalizeUrl(url)
  const key = `${method.toUpperCase()}${normalized}`
  
  if (mockHandlers[key]) {
    return mockHandlers[key]
  }

  const keys = Object.keys(mockHandlers)
  for (const handlerKey of keys) {
    const handlerMethod = handlerKey.substring(0, handlerKey.indexOf('/'))
    const handlerPath = handlerKey.substring(handlerKey.indexOf('/'))
    
    if (method.toUpperCase() === handlerMethod) {
      const pattern = handlerPath
        .replace(/:\w+/g, '[^/]+')
        .replace(/\//g, '\\/')
      
      const regex = new RegExp(`^${pattern}$`)
      if (regex.test(normalized)) {
        return mockHandlers[handlerKey]
      }
    }
  }

  return null
}

export function createSuccessResponse(data: any, message: string = '操作成功'): MockResponse {
  return {
    code: 200,
    message,
    data
  }
}

export function createErrorResponse(code: number, message: string): MockResponse {
  return {
    code,
    message,
    data: null
  }
}

export function getRandomDelay(): number {
  if (config.autoDelay) {
    return Math.random() * 400 + 100
  }
  return config.delay
}

export function shouldFail(): boolean {
  return Math.random() > config.successRate
}

export function setMockConfig(newConfig: Partial<MockConfig>) {
  Object.assign(config, newConfig)
}

export function getMockConfig(): MockConfig {
  return { ...config }
}

export const mock = {
  config,
  normalizeUrl,
  findMockHandler,
  createSuccessResponse,
  createErrorResponse,
  getRandomDelay,
  shouldFail,
  setMockConfig,
  getMockConfig
}

export default mock
