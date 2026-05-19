import type { Category, TutorMeta } from '../types'
import { mockRatings, mockRates, mockSessions, mockYears, mockDegrees, mockUnis, mockBios, mockReviews } from '../data/mockTutorData'

export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function avatarUrl(seed: string): string {
  const n = seed.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return `https://i.pravatar.cc/150?img=${(n % 70) + 1}`
}

export function buildTutor(name: string, cat: Category, i: number): TutorMeta {
  return {
    name, category: cat.name,
    rating:   mockRatings[i % mockRatings.length],
    rate:     mockRates[i % mockRates.length],
    sessions: mockSessions[i % mockSessions.length],
    years:    mockYears[i % mockYears.length],
    degree:   mockDegrees[i % mockDegrees.length],
    uni:      mockUnis[i % mockUnis.length],
    bio:      mockBios[i % mockBios.length],
    tags:     cat.tags,
    reviews:  mockReviews[i % mockReviews.length],
  }
}
