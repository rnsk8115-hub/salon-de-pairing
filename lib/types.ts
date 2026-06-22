export type SakeGenre = '日本酒' | 'ワイン' | 'ウイスキー' | '焼酎' | 'ビール' | 'その他'

export interface FlavorProfile {
  sweetness: number   // 甘み 0-5
  acidity: number     // 酸味 0-5
  bitterness: number  // 苦み 0-5
  richness: number    // 濃厚さ 0-5
  umami: number       // うまみ 0-5
}

export interface Sake {
  id: string
  name: string
  genre: SakeGenre
  brewery: string
  region: string
  flavor: FlavorProfile
  tags: string[]
  memo: string
  imageBase64?: string
  createdAt: string
}

export interface Restaurant {
  id: string
  name: string
  dish: string
  dishFeatures: string
  createdAt: string
}

export interface Pairing {
  id: string
  sakeId: string
  restaurantId: string
  type: '実食' | '妄想'
  aiComment: string
  createdAt: string
}

export interface LabelAnalysisResult {
  name: string
  genre: SakeGenre
  brewery: string
  region: string
  tags: string[]
  flavor: FlavorProfile
  memo: string
}
