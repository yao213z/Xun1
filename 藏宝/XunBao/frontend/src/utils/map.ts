import AMapLoader from '@amap/amap-jsapi-loader';
import { ref } from 'vue';

export const mapLoaded = ref(false);
export let map: any = null;
export let AMap: any = null;

const GAODE_KEY = import.meta.env.VITE_APP_GAODE_MAP_KEY || 'your_gaode_map_key';

export async function loadMap(containerId: string, options: {
  center?: [number, number];
  zoom?: number;
  zoomEnable?: boolean;
  dragEnable?: boolean;
} = {}) {
  if (!GAODE_KEY || GAODE_KEY === 'your_gaode_map_key') {
    console.warn('请配置高德地图API Key');
    return null;
  }

  if (!mapLoaded.value) {
    try {
      AMap = await AMapLoader.load({
        key: GAODE_KEY,
        version: '2.0',
        plugins: [
          'AMap.Scale',
          'AMap.ToolBar',
          'AMap.Geolocation',
          'AMap.Geocoder',
          'AMap.MarkerCluster',
          'AMap.CircleMarker',
          'AMap.Circle'
        ]
      });
      mapLoaded.value = true;
    } catch (error) {
      console.error('加载高德地图失败:', error);
      return null;
    }
  }

  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`找不到地图容器: ${containerId}`);
    return null;
  }

  map = new AMap.Map(containerId, {
    center: options.center || [116.397428, 39.90923],
    zoom: options.zoom || 14,
    zoomEnable: options.zoomEnable !== false,
    dragEnable: options.dragEnable !== false,
    mapStyle: 'amap://styles/normal',
    viewMode: '2D'
  });

  map.addControl(new AMap.Scale());
  map.addControl(new AMap.ToolBar({
    position: 'RT'
  }));

  return map;
}

export function destroyMap() {
  if (map) {
    map.destroy();
    map = null;
  }
}

export function addMarker(position: [number, number], options: {
  title?: string;
  content?: string;
  icon?: string;
  onClick?: () => void;
} = {}) {
  if (!AMap || !map) return null;

  const marker = new AMap.Marker({
    position: position,
    title: options.title,
    content: options.content,
    icon: options.icon
  });

  if (options.onClick) {
    marker.on('click', options.onClick);
  }

  map.add(marker);
  return marker;
}

export function addTreasureMarker(treasure: {
  longitude: number;
  latitude: number;
  title: string;
  id: number;
  difficulty?: number;
}, onClick?: (treasure: any) => void) {
  if (!AMap || !map) return null;

  const colorMap: Record<number, string> = {
    1: '#67c23a',
    2: '#95d475',
    3: '#e6a23c',
    4: '#f39c12',
    5: '#f56c6c'
  };

  const color = colorMap[treasure.difficulty || 3] || '#409eff';

  const content = `
    <div style="
      width: 24px;
      height: 24px;
      background: ${color};
      border-radius: 50%;
      border: 2px solid #fff;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    </div>
  `;

  const marker = new AMap.Marker({
    position: [treasure.longitude, treasure.latitude],
    title: treasure.title,
    content: content
  });

  if (onClick) {
    marker.on('click', () => onClick(treasure));
  }

  map.add(marker);
  return marker;
}

export function addGeofenceCircle(center: [number, number], radius: number) {
  if (!AMap || !map) return null;

  const circle = new AMap.Circle({
    center: center,
    radius: radius,
    strokeColor: '#409eff',
    strokeWeight: 2,
    strokeOpacity: 0.8,
    fillColor: '#409eff',
    fillOpacity: 0.15,
    strokeStyle: 'dashed'
  });

  map.add(circle);
  return circle;
}

export function getCurrentPosition(): Promise<{
  longitude: number;
  latitude: number;
  accuracy: number;
  address?: string;
}> {
  return new Promise((resolve, reject) => {
    if (!AMap) {
      reject(new Error('地图未加载'));
      return;
    }

    const geolocation = new AMap.Geolocation({
      enableHighAccuracy: true,
      timeout: 10000,
      buttonPosition: 'RB',
      buttonOffset: new AMap.Pixel(10, 20),
      zoomToAccuracy: true,
      showMarker: true,
      showCircle: true,
      markerOptions: {
        title: '我的位置'
      },
      circleOptions: {
        strokeColor: '#409eff',
        fillColor: '#409eff',
        fillOpacity: 0.15,
        strokeWeight: 2
      }
    });

    geolocation.getCurrentPosition((status: string, result: any) => {
      if (status === 'complete') {
        resolve({
          longitude: result.position.lng,
          latitude: result.position.lat,
          accuracy: result.accuracy,
          address: result.formattedAddress
        });
      } else {
        reject(result);
      }
    });
  });
}

export function getAddressFromLocation(longitude: number, latitude: number): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!AMap) {
      reject(new Error('地图未加载'));
      return;
    }

    const geocoder = new AMap.Geocoder({
      radius: 1000,
      extensions: 'base'
    });

    geocoder.getAddress([longitude, latitude], (status: string, result: any) => {
      if (status === 'complete' && result.regeocode) {
        resolve(result.regeocode.formattedAddress);
      } else {
        reject(result);
      }
    });
  });
}

export function getLocationFromAddress(address: string): Promise<{
  longitude: number;
  latitude: number;
}> {
  return new Promise((resolve, reject) => {
    if (!AMap) {
      reject(new Error('地图未加载'));
      return;
    }

    const geocoder = new AMap.Geocoder({
      city: '全国'
    });

    geocoder.getLocation(address, (status: string, result: any) => {
      if (status === 'complete' && result.geocodes.length > 0) {
        const location = result.geocodes[0].location;
        resolve({
          longitude: location.lng,
          latitude: location.lat
        });
      } else {
        reject(result);
      }
    });
  });
}

export function calculateDistance(
  lon1: number, lat1: number,
  lon2: number, lat2: number
): number {
  const EARTH_RADIUS = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS * c;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}米`;
  } else {
    return `${(meters / 1000).toFixed(2)}公里`;
  }
}
