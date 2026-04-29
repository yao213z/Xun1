const PREFIX = 'xunbao_'

export const storage = {
  set: (key: string, value: any, isSession: boolean = false): void => {
    const storage = isSession ? sessionStorage : localStorage
    const data = typeof value === 'string' ? value : JSON.stringify(value)
    storage.setItem(PREFIX + key, data)
  },

  get: <T = any>(key: string, defaultValue?: T, isSession: boolean = false): T | null => {
    const storage = isSession ? sessionStorage : localStorage
    const data = storage.getItem(PREFIX + key)
    
    if (!data) {
      return defaultValue ?? null
    }
    
    try {
      return JSON.parse(data) as T
    } catch {
      return data as unknown as T
    }
  },

  remove: (key: string, isSession: boolean = false): void => {
    const storage = isSession ? sessionStorage : localStorage
    storage.removeItem(PREFIX + key)
  },

  clear: (isSession: boolean = false): void => {
    const storage = isSession ? sessionStorage : localStorage
    const keys = Object.keys(storage).filter((key) => key.startsWith(PREFIX))
    keys.forEach((key) => storage.removeItem(key))
  },

  token: {
    get: (): string | null => {
      return localStorage.getItem('token')
    },
    set: (token: string): void => {
      localStorage.setItem('token', token)
    },
    remove: (): void => {
      localStorage.removeItem('token')
    }
  },

  location: {
    get: (): { longitude: number; latitude: number } | null => {
      const data = localStorage.getItem(PREFIX + 'location')
      if (!data) return null
      try {
        return JSON.parse(data)
      } catch {
        return null
      }
    },
    set: (longitude: number, latitude: number): void => {
      localStorage.setItem(PREFIX + 'location', JSON.stringify({ longitude, latitude }))
    },
    remove: (): void => {
      localStorage.removeItem(PREFIX + 'location')
    }
  },

  searchHistory: {
    get: (): string[] => {
      const data = localStorage.getItem(PREFIX + 'search_history')
      if (!data) return []
      try {
        return JSON.parse(data)
      } catch {
        return []
      }
    },
    add: (keyword: string): void => {
      const history = storage.searchHistory.get()
      const filtered = history.filter((item) => item !== keyword)
      filtered.unshift(keyword)
      const newHistory = filtered.slice(0, 10)
      localStorage.setItem(PREFIX + 'search_history', JSON.stringify(newHistory))
    },
    remove: (keyword: string): void => {
      const history = storage.searchHistory.get()
      const filtered = history.filter((item) => item !== keyword)
      localStorage.setItem(PREFIX + 'search_history', JSON.stringify(filtered))
    },
    clear: (): void => {
      localStorage.removeItem(PREFIX + 'search_history')
    }
  }
}
