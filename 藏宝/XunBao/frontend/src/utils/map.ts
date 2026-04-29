import AMapLoader from '@amap/amap-jsapi-loader'

export interface MapConfig {
  key: string
  version: string
  plugins: string[]
}

const DEFAULT_CONFIG: MapConfig = {
  key: 'your-amap-key-here',
  version: '2.0',
  plugins: ['AMap.Scale', 'AMap.ToolBar', 'AMap.Geolocation', 'AMap.MarkerClusterer']
}

let mapInstance: any = null
let isLoaded = false

export const loadMap = async (config?: Partial<MapConfig>): Promise<void> => {
  if (isLoaded) return
  
  const finalConfig = { ...DEFAULT_CONFIG, ...config }
  
  try {
    await AMapLoader.load(finalConfig)
    isLoaded = true
    console.log('高德地图加载成功')
  } catch (error) {
    console.error('高德地图加载失败:', error)
    throw error
  }
}

export const createMap = async (containerId: string, options?: any): Promise<any> => {
  if (!isLoaded) {
    await loadMap()
  }
  
  const defaultOptions = {
    zoom: 13,
    center: [116.397428, 39.90923],
    mapStyle: 'amap://styles/normal',
    zoomEnable: true,
    dragEnable: true
  }
  
  mapInstance = new (window as any).AMap.Map(containerId, { ...defaultOptions, ...options })
  
  return mapInstance
}

export const getMapInstance = (): any => {
  return mapInstance
}

export const destroyMap = (): void => {
  if (mapInstance) {
    mapInstance.destroy()
    mapInstance = null
  }
}

export const createMarker = (map: any, position: [number, number], options?: any): any => {
  const AMap = (window as any).AMap
  if (!AMap || !map) return null
  
  const marker = new AMap.Marker({
    position,
    ...options
  })
  
  marker.setMap(map)
  return marker
}

export const createCircle = (map: any, center: [number, number], radius: number, options?: any): any => {
  const AMap = (window as any).AMap
  if (!AMap || !map) return null
  
  const circle = new AMap.Circle({
    center,
    radius,
    strokeColor: '#409eff',
    strokeOpacity: 0.8,
    strokeWeight: 2,
    fillColor: '#409eff',
    fillOpacity: 0.1,
    ...options
  })
  
  circle.setMap(map)
  return circle
}

export const getCurrentLocation = (): Promise<{ longitude: number; latitude: number }> => {
  return new Promise((resolve, reject) => {
    const AMap = (window as any).AMap
    if (!AMap) {
      reject(new Error('地图未加载'))
      return
    }
    
    const geolocation = new AMap.Geolocation({
      enableHighAccuracy: true,
      timeout: 10000,
      buttonPosition: 'RB'
    })
    
    geolocation.getCurrentPosition((status: string, result: any) => {
      if (status === 'complete') {
        resolve({
          longitude: result.position.lng,
          latitude: result.position.lat
        })
      } else {
        reject(new Error('定位失败: ' + result.message))
      }
    })
  })
}

export const getGeocode = (keyword: string): Promise<{
  name: string
  longitude: number
  latitude: number
  address: string
  province: string
  city: string
  district: string
}[]> => {
  return new Promise((resolve, reject) => {
    const AMap = (window as any).AMap
    if (!AMap) {
      reject(new Error('地图未加载'))
      return
    }
    
    const geocoder = new AMap.Geocoder({
      city: '全国'
    })
    
    geocoder.getLocation(keyword, (status: string, result: any) => {
      if (status === 'complete' && result.geocodes) {
        const pois = result.geocodes.map((geo: any) => ({
          name: geo.name || geo.formattedAddress,
          longitude: geo.location.lng,
          latitude: geo.location.lat,
          address: geo.formattedAddress,
          province: geo.province,
          city: geo.city,
          district: geo.district
        }))
        resolve(pois)
      } else {
        resolve([])
      }
    })
  })
}

export const getAddress = (longitude: number, latitude: number): Promise<{
  formattedAddress: string
  province: string
  city: string
  district: string
  township: string
  street: string
  streetNumber: string
}> => {
  return new Promise((resolve, reject) => {
    const AMap = (window as any).AMap
    if (!AMap) {
      reject(new Error('地图未加载'))
      return
    }
    
    const geocoder = new AMap.Geocoder({
      city: '全国'
    })
    
    const lnglat = new AMap.LngLat(longitude, latitude)
    
    geocoder.getAddress(lnglat, (status: string, result: any) => {
      if (status === 'complete' && result.regeocode) {
        const address = result.regeocode
        const component = address.addressComponent
        resolve({
          formattedAddress: address.formattedAddress,
          province: component.province,
          city: component.city,
          district: component.district,
          township: component.township,
          street: component.street,
          streetNumber: component.streetNumber
        })
      } else {
        reject(new Error('获取地址失败'))
      }
    })
  })
}

export const calculateDistance = (
  lng1: number,
  lat1: number,
  lng2: number,
  lat2: number
): number => {
  const AMap = (window as any).AMap
  if (AMap && AMap.GeometryUtil) {
    const p1 = new AMap.LngLat(lng1, lat1)
    const p2 = new AMap.LngLat(lng2, lat2)
    return AMap.GeometryUtil.distance(p1, p2)
  }
  
  const rad = (d: number) => (d * Math.PI) / 180.0
  const R = 6371000
  
  const dLat = rad(lat2 - lat1)
  const dLng = rad(lng2 - lng1)
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  
  return R * c
}

export const isInGeofence = (
  userLng: number,
  userLat: number,
  targetLng: number,
  targetLat: number,
  radius: number
): boolean => {
  const distance = calculateDistance(userLng, userLat, targetLng, targetLat)
  return distance <= radius
}
