import type { Category } from '../types'

export const categories: Category[] = [
  { name: 'Mathematics',    count: '340+ tutors', countNum: 340, tags: ['Algebra', 'Calculus', 'Statistics'] },
  { name: 'Sciences',       count: '280+ tutors', countNum: 280, tags: ['Physics', 'Chemistry', 'Biology'] },
  { name: 'Programming',    count: '410+ tutors', countNum: 410, tags: ['Python', 'JavaScript', 'Data Structures'] },
  { name: 'Languages',      count: '520+ tutors', countNum: 520, tags: ['English', 'Spanish', 'Mandarin'] },
  { name: 'Test Prep',      count: '190+ tutors', countNum: 190, tags: ['SAT', 'GMAT', 'IELTS'] },
  { name: 'Business',       count: '160+ tutors', countNum: 160, tags: ['Economics', 'Finance', 'Accounting'] },
  { name: 'Arts & Music',   count: '130+ tutors', countNum: 130, tags: ['Piano', 'Guitar', 'Drawing'] },
  { name: 'History',        count: '95+ tutors',  countNum: 95,  tags: ['World History', 'Geography', 'Politics'] },
]

export const categoryColors: Record<string, string> = {
  'Mathematics':  '#6366f1',
  'Sciences':     '#10b981',
  'Programming':  '#f59e0b',
  'Languages':    '#ec4899',
  'Test Prep':    '#8b5cf6',
  'Business':     '#3b82f6',
  'Arts & Music': '#ef4444',
  'History':      '#f97316',
}

export const categoryTutors: Record<string, string[]> = {
  'Mathematics':  ['Adaeze', 'Emeka', 'Chioma', 'Tunde', 'Ngozi', 'Chidi', 'Amaka', 'Uche'],
  'Sciences':     ['Funke', 'Obinna', 'Kemi', 'Biodun', 'Nneka', 'Femi', 'Bola', 'Chukwudi'],
  'Programming':  ['Seun', 'Adaora', 'Tobi', 'Ifeoma', 'Gbenga', 'Yetunde', 'Ola', 'Damilola'],
  'Languages':    ['Sade', 'Ejiro', 'Folake', 'Rotimi', 'Temi', 'Kayode', 'Ife', 'Zainab'],
  'Test Prep':    ['Nnamdi', 'Remi', 'Chinyere', 'Babajide', 'Adunola', 'Fola', 'Osaze', 'Hadiza'],
  'Business':     ['Oluwaseun', 'Chiamaka', 'Akin', 'Yewande', 'Blessing', 'Dayo', 'Tolu', 'Ifeanyi'],
  'Arts & Music': ['Taiwo', 'Chidinma', 'Gbemiga', 'Kunle', 'Omowunmi', 'Bello', 'Uju', 'Bukola'],
  'History':      ['Chukwuemeka', 'Fatima', 'Olumide', 'Kabiru', 'Adaora', 'Musa', 'Efua', 'Zara'],
}

export const categoryImages: Record<string, string> = {
  'Mathematics':  'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=400&fit=crop',
  'Sciences':     'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=600&h=400&fit=crop',
  'Programming':  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=400&fit=crop',
  'Languages':    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&h=400&fit=crop',
  'Test Prep':    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop',
  'Business':     'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=400&fit=crop',
  'Arts & Music': 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&h=400&fit=crop',
  'History':      'https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=600&h=400&fit=crop',
}
