export type Category = {
  name: string
  count: string
  countNum: number
  tags: string[]
}

export type TutorMeta = {
  name: string
  category: string
  rating: string
  rate: number
  sessions: number
  years: number
  degree: string
  uni: string
  bio: string
  tags: string[]
  reviews: { author: string; text: string }[]
}
