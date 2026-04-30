import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import router from '@/router'
import mock, { MockResponse, findMockHandler, getRandomDelay } from '@/mock'

const isMockEnabled = (): boolean => {
  const enabled = import.meta.env.VITE_APP_MOCK_ENABLED
  return enabled === true || enabled === 'true' || enabled === '1'
}

const getMockDelay = (): number => {
  const delay = import.meta.env.VITE_APP_MOCK_DELAY
  return Number(delay) || 300
}

const getMockSuccessRate = (): number => {
  const rate = import.meta.env.VITE_APP_MOCK_SUCCESS_RATE
  return Number(rate) || 0.95
}

const service: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

const processMockResponse = async (
  url: string,
  method: string,
  data?: any,
  params?: any
): Promise<MockResponse | null> => {
  if (!isMockEnabled()) {
    return null
  }

  const handler = findMockHandler(url, method)
  
  if (handler) {
    const delay = getMockDelay()
    
    await new Promise(resolve => setTimeout(resolve, getRandomDelay() || delay))
    
    try {
      return handler(method.toUpperCase(), data, params)
    } catch (e) {
      console.error('Mock handler error:', e)
      return null
    }
  }

  return null
}

const buildParams = (config: InternalAxiosRequestConfig): any => {
  const params: any = { ...config.params }
  
  const url = config.url || ''
  const urlParams = url.match(/\/(\d+)(\/|$)/)
  if (urlParams && urlParams[1]) {
    params.id = Number(urlParams[1])
  }

  const queryMatch = url.match(/\?(.+)$/)
  if (queryMatch) {
    const queries = queryMatch[1].split('&')
    queries.forEach(q => {
      const [key, value] = q.split('=')
      if (key && value) {
        params[decodeURIComponent(key)] = decodeURIComponent(value)
      }
    })
  }
  
  return params
}

service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data
    if (res.code === 200) {
      return res
    }
    
    ElMessage.error(res.message || '请求失败')
    
    if (res.code === 401) {
      const userStore = useUserStore()
      userStore.handleLogout()
      router.push('/login')
    }
    
    return Promise.reject(new Error(res.message || '请求失败'))
  },
  async (error) => {
    console.error('响应错误:', error)
    
    const config = error.config as InternalAxiosRequestConfig & { __mockRetry?: boolean }
    
    if (isMockEnabled() && !config.__mockRetry) {
      console.log('[Mock] 使用Mock数据处理请求失败:', config.url)
      
      const method = config.method?.toUpperCase() || 'GET'
      const mockResponse = await processMockResponse(
        config.url || '',
        method,
        config.data,
        buildParams(config)
      )
      
      if (mockResponse) {
        config.__mockRetry = true
        
        if (mockResponse.code === 200) {
          return mockResponse
        } else {
          ElMessage.error(mockResponse.message || '请求失败')
          return Promise.reject(new Error(mockResponse.message || '请求失败'))
        }
      }
    }
    
    if (error.response) {
      switch (error.response.status) {
        case 400:
          ElMessage.error('请求参数错误')
          break
        case 401:
          ElMessage.error('登录已过期，请重新登录')
          const userStore = useUserStore()
          userStore.handleLogout()
          router.push('/login')
          break
        case 403:
          ElMessage.error('没有权限访问')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        default:
          ElMessage.error(`请求失败: ${error.response.status}`)
      }
    } else if (error.request) {
      if (!isMockEnabled()) {
        ElMessage.error('网络连接失败，请检查网络或后端服务是否启动')
      } else {
        console.log('[Mock] 网络请求失败，但Mock模式已启用，请求已被Mock处理')
      }
    } else {
      ElMessage.error('请求配置错误')
    }
    
    return Promise.reject(error)
  }
)

export interface ResponseData<T = any> {
  code: number
  message: string
  data: T
}

export async function get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ResponseData<T>> {
  const mockResponse = isMockEnabled() 
    ? await processMockResponse(url, 'GET', undefined, { ...config?.params })
    : null
  
  if (mockResponse) {
    if (mockResponse.code === 200) {
      return mockResponse as ResponseData<T>
    }
    ElMessage.error(mockResponse.message || '请求失败')
    return Promise.reject(new Error(mockResponse.message || '请求失败'))
  }
  
  return service.get(url, config)
}

export async function post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ResponseData<T>> {
  const mockResponse = isMockEnabled()
    ? await processMockResponse(url, 'POST', data, { ...config?.params })
    : null
  
  if (mockResponse) {
    if (mockResponse.code === 200) {
      return mockResponse as ResponseData<T>
    }
    ElMessage.error(mockResponse.message || '请求失败')
    return Promise.reject(new Error(mockResponse.message || '请求失败'))
  }
  
  return service.post(url, data, config)
}

export async function put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ResponseData<T>> {
  const mockResponse = isMockEnabled()
    ? await processMockResponse(url, 'PUT', data, { ...config?.params })
    : null
  
  if (mockResponse) {
    if (mockResponse.code === 200) {
      return mockResponse as ResponseData<T>
    }
    ElMessage.error(mockResponse.message || '请求失败')
    return Promise.reject(new Error(mockResponse.message || '请求失败'))
  }
  
  return service.put(url, data, config)
}

export async function del<T = any>(url: string, config?: AxiosRequestConfig): Promise<ResponseData<T>> {
  const mockResponse = isMockEnabled()
    ? await processMockResponse(url, 'DELETE', undefined, { ...config?.params })
    : null
  
  if (mockResponse) {
    if (mockResponse.code === 200) {
      return mockResponse as ResponseData<T>
    }
    ElMessage.error(mockResponse.message || '请求失败')
    return Promise.reject(new Error(mockResponse.message || '请求失败'))
  }
  
  return service.delete(url, config)
}

export async function upload<T = any>(url: string, file: File, config?: AxiosRequestConfig): Promise<ResponseData<T>> {
  const formData = new FormData()
  formData.append('file', file)
  
  if (isMockEnabled()) {
    await new Promise(resolve => setTimeout(resolve, getRandomDelay() || 500))
    return {
      code: 200,
      message: '上传成功',
      data: {
        url: `https://picsum.photos/seed/${Date.now()}/400/300`,
        thumbnailUrl: `https://picsum.photos/seed/${Date.now()}/200/150`
      }
    } as ResponseData<T>
  }
  
  return service.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    ...config
  })
}

export {
  isMockEnabled,
  getMockDelay,
  getMockSuccessRate
}

export default service
