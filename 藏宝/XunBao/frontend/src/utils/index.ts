export * from './request';
export * from './map';

export function formatDate(date: string | Date | undefined, format = 'YYYY-MM-DD HH:mm'): string {
  if (!date) return '';
  
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const d = new Date(date);
  const diff = now.getTime() - d.getTime();
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) return `${years}年前`;
  if (months > 0) return `${months}个月前`;
  if (days > 0) return `${days}天前`;
  if (hours > 0) return `${hours}小时前`;
  if (minutes > 0) return `${minutes}分钟前`;
  return '刚刚';
}

export function getDifficultyStars(difficulty: number): string[] {
  const stars: string[] = [];
  for (let i = 0; i < 5; i++) {
    stars.push(i < difficulty ? 'active' : 'inactive');
  }
  return stars;
}

export function getDifficultyText(difficulty: number): string {
  const map: Record<number, string> = {
    1: '非常简单',
    2: '简单',
    3: '普通',
    4: '困难',
    5: '非常困难'
  };
  return map[difficulty] || '未知';
}

export function getTreasureTypeText(type: number): string {
  const map: Record<number, string> = {
    1: '传统藏宝',
    2: '虚拟藏宝',
    3: '多段藏宝',
    4: '活动藏宝'
  };
  return map[type] || '未知';
}

export function getSizeTypeText(type: number): string {
  const map: Record<number, string> = {
    1: '微型',
    2: '小型',
    3: '普通',
    4: '大型',
    5: '其他'
  };
  return map[type] || '未知';
}

export function getAuditStatusText(status: number): string {
  const map: Record<number, string> = {
    0: '待审核',
    1: '审核通过',
    2: '审核拒绝'
  };
  return map[status] || '未知';
}

export function getHuntStatusText(status: number): string {
  const map: Record<number, string> = {
    0: '进行中',
    1: '已找到',
    2: '未找到',
    3: '已放弃'
  };
  return map[status] || '未知';
}

export function getHuntStatusColor(status: number): string {
  const map: Record<number, string> = {
    0: '#409eff',
    1: '#67c23a',
    2: '#f56c6c',
    3: '#909399'
  };
  return map[status] || '#909399';
}

export function getBadgeRarityText(rarity: number): string {
  const map: Record<number, string> = {
    1: '普通',
    2: '稀有',
    3: '史诗',
    4: '传说'
  };
  return map[rarity] || '未知';
}

export function getBadgeRarityColor(rarity: number): string {
  const map: Record<number, string> = {
    1: '#909399',
    2: '#409eff',
    3: '#e6a23c',
    4: '#f56c6c'
  };
  return map[rarity] || '#909399';
}

export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastTime = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastTime >= delay) {
      fn(...args);
      lastTime = now;
    }
  };
}

export function downloadQRCode(text: string, filename = 'qrcode.png') {
  import('qrcode').then((QRCode) => {
    QRCode.default.toDataURL(text, {
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    }).then((url) => {
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      link.click();
    });
  });
}
