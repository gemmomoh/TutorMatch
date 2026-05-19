export interface MockLesson {
  id: string
  title: string
  tutor: { name: string; rating: number; sessions: number; photo: string }
  category: string
  subject: string
  price: number
  duration: number
  tags: string[]
  image: string
}

// Using pravatar.cc for consistent per-seed avatar images
const av = (n: number) => `https://i.pravatar.cc/150?img=${n}`

export const mockLessons: MockLesson[] = [
  {
    id: '1',
    title: 'Calculus Mastery: Derivatives & Integrals',
    tutor: { name: 'Adaeze O.', rating: 4.97, sessions: 142, photo: av(1) },
    category: 'Mathematics',
    subject: 'Calculus',
    price: 45,
    duration: 60,
    tags: ['Calculus', 'Derivatives', 'Integrals'],
    image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=240&fit=crop',
  },
  {
    id: '2',
    title: 'Python for Beginners: Build Real Projects',
    tutor: { name: 'Seun A.', rating: 4.95, sessions: 203, photo: av(3) },
    category: 'Programming',
    subject: 'Python',
    price: 55,
    duration: 90,
    tags: ['Python', 'Beginner', 'Projects'],
    image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=240&fit=crop',
  },
  {
    id: '3',
    title: 'Conversational Spanish — From Zero to Fluent',
    tutor: { name: 'Sade K.', rating: 4.89, sessions: 118, photo: av(5) },
    category: 'Languages',
    subject: 'Spanish',
    price: 40,
    duration: 60,
    tags: ['Spanish', 'Conversational', 'Grammar'],
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=240&fit=crop',
  },
  {
    id: '4',
    title: 'SAT Math Prep: Score 750+',
    tutor: { name: 'Nnamdi R.', rating: 4.91, sessions: 176, photo: av(7) },
    category: 'Test Prep',
    subject: 'SAT',
    price: 60,
    duration: 90,
    tags: ['SAT', 'Math', 'Test Prep'],
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=240&fit=crop',
  },
  {
    id: '5',
    title: 'Organic Chemistry: Mechanisms Simplified',
    tutor: { name: 'Funke B.', rating: 4.88, sessions: 89, photo: av(9) },
    category: 'Sciences',
    subject: 'Chemistry',
    price: 50,
    duration: 60,
    tags: ['Chemistry', 'Organic', 'Reactions'],
    image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=400&h=240&fit=crop',
  },
  {
    id: '6',
    title: 'Financial Accounting Fundamentals',
    tutor: { name: 'Oluwaseun D.', rating: 4.82, sessions: 67, photo: av(11) },
    category: 'Business',
    subject: 'Accounting',
    price: 48,
    duration: 60,
    tags: ['Accounting', 'Finance', 'Business'],
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=240&fit=crop',
  },
  {
    id: '7',
    title: 'Piano for Adults: Classical & Contemporary',
    tutor: { name: 'Taiwo C.', rating: 4.94, sessions: 130, photo: av(13) },
    category: 'Arts & Music',
    subject: 'Piano',
    price: 52,
    duration: 60,
    tags: ['Piano', 'Music', 'Classical'],
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&h=240&fit=crop',
  },
  {
    id: '8',
    title: 'World History: Critical Thinking & Essays',
    tutor: { name: 'Chukwuemeka F.', rating: 4.86, sessions: 95, photo: av(15) },
    category: 'History',
    subject: 'World History',
    price: 38,
    duration: 60,
    tags: ['History', 'Essays', 'Critical Thinking'],
    image: 'https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=400&h=240&fit=crop',
  },
  {
    id: '9',
    title: 'JavaScript & React: Modern Web Dev',
    tutor: { name: 'Tobi A.', rating: 4.93, sessions: 188, photo: av(17) },
    category: 'Programming',
    subject: 'JavaScript',
    price: 58,
    duration: 90,
    tags: ['JavaScript', 'React', 'Web Dev'],
    image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=240&fit=crop',
  },
  {
    id: '10',
    title: 'IELTS Academic: Target Band 7+',
    tutor: { name: 'Remi O.', rating: 4.90, sessions: 156, photo: av(19) },
    category: 'Test Prep',
    subject: 'IELTS',
    price: 55,
    duration: 75,
    tags: ['IELTS', 'English', 'Writing'],
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=240&fit=crop',
  },
  {
    id: '11',
    title: 'Linear Algebra for Data Science',
    tutor: { name: 'Emeka T.', rating: 4.96, sessions: 110, photo: av(21) },
    category: 'Mathematics',
    subject: 'Algebra',
    price: 50,
    duration: 60,
    tags: ['Algebra', 'Data Science', 'Matrices'],
    image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=240&fit=crop',
  },
  {
    id: '12',
    title: 'Mandarin Chinese: HSK 1 to 3',
    tutor: { name: 'Zainab E.', rating: 4.87, sessions: 78, photo: av(23) },
    category: 'Languages',
    subject: 'Mandarin',
    price: 42,
    duration: 60,
    tags: ['Mandarin', 'HSK', 'Chinese'],
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=240&fit=crop',
  },
]

export const ALL_CATEGORIES = ['All', 'Mathematics', 'Programming', 'Languages', 'Sciences', 'Test Prep', 'Business', 'Arts & Music', 'History']
