import { Sake, Restaurant, Pairing } from './types'

const KEYS = {
  SAKES: 'sdp_sakes',
  RESTAURANTS: 'sdp_restaurants',
  PAIRINGS: 'sdp_pairings',
}

// ---- お酒 ----
export function getSakes(): Sake[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(KEYS.SAKES) ?? '[]')
  } catch {
    return []
  }
}

export function saveSake(sake: Sake): void {
  const list = getSakes()
  list.unshift(sake)
  localStorage.setItem(KEYS.SAKES, JSON.stringify(list))
}

export function getSakeById(id: string): Sake | undefined {
  return getSakes().find((s) => s.id === id)
}

export function deleteSake(id: string): void {
  const list = getSakes().filter((s) => s.id !== id)
  localStorage.setItem(KEYS.SAKES, JSON.stringify(list))
}

// ---- 飲食店・料理 ----
export function getRestaurants(): Restaurant[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(KEYS.RESTAURANTS) ?? '[]')
  } catch {
    return []
  }
}

export function saveRestaurant(restaurant: Restaurant): void {
  const list = getRestaurants()
  list.unshift(restaurant)
  localStorage.setItem(KEYS.RESTAURANTS, JSON.stringify(list))
}

export function getRestaurantById(id: string): Restaurant | undefined {
  return getRestaurants().find((r) => r.id === id)
}

// ---- ペアリング ----
export function getPairings(): Pairing[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(KEYS.PAIRINGS) ?? '[]')
  } catch {
    return []
  }
}

export function savePairing(pairing: Pairing): void {
  const list = getPairings()
  list.unshift(pairing)
  localStorage.setItem(KEYS.PAIRINGS, JSON.stringify(list))
}

// ---- ボトル配置位置 ----
export function getBottlePositions(): Record<string, [number, number, number]> {
  if (typeof window === 'undefined') return {}
  try {
    return JSON.parse(localStorage.getItem('sdp_bottle_positions') ?? '{}')
  } catch {
    return {}
  }
}

export function saveBottlePosition(sakeId: string, pos: [number, number, number]): void {
  const positions = getBottlePositions()
  positions[sakeId] = pos
  localStorage.setItem('sdp_bottle_positions', JSON.stringify(positions))
}

export function deleteBottlePosition(sakeId: string): void {
  const positions = getBottlePositions()
  delete positions[sakeId]
  localStorage.setItem('sdp_bottle_positions', JSON.stringify(positions))
}

// ---- 画像圧縮（Canvas APIでMax 1024px・JPEG0.75）----
export function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const MAX = 1024
        let { width, height } = img
        if (width > MAX || height > MAX) {
          if (width > height) {
            height = Math.round((height * MAX) / width)
            width = MAX
          } else {
            width = Math.round((width * MAX) / height)
            height = MAX
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.75))
      }
      img.onerror = reject
      img.src = e.target?.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
