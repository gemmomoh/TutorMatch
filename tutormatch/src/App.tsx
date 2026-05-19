import { useState, useEffect, useCallback, useRef } from 'react'
import './App.css'

// Curated fallback images (education / technology) — used when no API key is set
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1920&q=80&fit=crop',
]

function useCarouselImages() {
  const [images, setImages] = useState<string[]>(FALLBACK_IMAGES)

  useEffect(() => {
    const key = import.meta.env.VITE_UNSPLASH_ACCESS_KEY
    if (!key) return

    fetch(
      `https://api.unsplash.com/photos/random?query=education+technology+university&count=6&orientation=landscape&client_id=${key}`
    )
      .then((r) => r.json())
      .then((data: Array<{ urls: { regular: string } }>) => {
        if (Array.isArray(data) && data.length) {
          setImages(data.map((p) => p.urls.regular))
        }
      })
      .catch(() => {/* keep fallbacks */})
  }, [])

  return images
}

function HeroCarousel() {
  const images = useCarouselImages()
  const [active, setActive] = useState(0)
  const [fading, setFading] = useState(false)

  const goTo = useCallback(
    (idx: number) => {
      if (idx === active) return
      setFading(true)
      setTimeout(() => {
        setActive(idx)
        setFading(false)
      }, 400)
    },
    [active]
  )

  useEffect(() => {
    const id = setInterval(() => {
      goTo((active + 1) % images.length)
    }, 5000)
    return () => clearInterval(id)
  }, [active, images.length, goTo])

  return (
    <div className="hero-carousel" aria-hidden="true">
      {images.map((src, i) => (
        <div
          key={src}
          className={`hero-carousel-slide${i === active ? ' is-active' : ''}${i === active && fading ? ' is-fading' : ''}`}
          style={{ backgroundImage: `url(${src})` }}
        />
      ))}
      <div className="hero-carousel-overlay" />
      <div className="hero-carousel-dots">
        {images.map((_, i) => (
          <button
            key={i}
            className={`hero-carousel-dot${i === active ? ' is-active' : ''}`}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}

const categories = [
  { name: 'Mathematics',    count: '340+ tutors', countNum: 340, tags: ['Algebra', 'Calculus', 'Statistics'] },
  { name: 'Sciences',       count: '280+ tutors', countNum: 280, tags: ['Physics', 'Chemistry', 'Biology'] },
  { name: 'Programming',    count: '410+ tutors', countNum: 410, tags: ['Python', 'JavaScript', 'Data Structures'] },
  { name: 'Languages',      count: '520+ tutors', countNum: 520, tags: ['English', 'Spanish', 'Mandarin'] },
  { name: 'Test Prep',      count: '190+ tutors', countNum: 190, tags: ['SAT', 'GMAT', 'IELTS'] },
  { name: 'Business',       count: '160+ tutors', countNum: 160, tags: ['Economics', 'Finance', 'Accounting'] },
  { name: 'Arts & Music',   count: '130+ tutors', countNum: 130, tags: ['Piano', 'Guitar', 'Drawing'] },
  { name: 'History',        count: '95+ tutors',  countNum: 95,  tags: ['World History', 'Geography', 'Politics'] },
]

type Category = typeof categories[0]

const categoryColors: Record<string, string> = {
  'Mathematics':  '#6366f1',
  'Sciences':     '#10b981',
  'Programming':  '#f59e0b',
  'Languages':    '#ec4899',
  'Test Prep':    '#8b5cf6',
  'Business':     '#3b82f6',
  'Arts & Music': '#ef4444',
  'History':      '#f97316',
}

const categoryTutors: Record<string, string[]> = {
  'Mathematics':  ['Adaeze', 'Emeka', 'Chioma', 'Tunde', 'Ngozi', 'Chidi', 'Amaka', 'Uche'],
  'Sciences':     ['Funke', 'Obinna', 'Kemi', 'Biodun', 'Nneka', 'Femi', 'Bola', 'Chukwudi'],
  'Programming':  ['Seun', 'Adaora', 'Tobi', 'Ifeoma', 'Gbenga', 'Yetunde', 'Ola', 'Damilola'],
  'Languages':    ['Sade', 'Ejiro', 'Folake', 'Rotimi', 'Temi', 'Kayode', 'Ife', 'Zainab'],
  'Test Prep':    ['Nnamdi', 'Remi', 'Chinyere', 'Babajide', 'Adunola', 'Fola', 'Osaze', 'Hadiza'],
  'Business':     ['Oluwaseun', 'Chiamaka', 'Akin', 'Yewande', 'Blessing', 'Dayo', 'Tolu', 'Ifeanyi'],
  'Arts & Music': ['Taiwo', 'Chidinma', 'Gbemiga', 'Kunle', 'Omowunmi', 'Bello', 'Uju', 'Bukola'],
  'History':      ['Chukwuemeka', 'Fatima', 'Olumide', 'Kabiru', 'Adaora', 'Musa', 'Efua', 'Zara'],
}

const categoryImages: Record<string, string> = {
  'Mathematics':  'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=400&fit=crop',
  'Sciences':     'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=600&h=400&fit=crop',
  'Programming':  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=400&fit=crop',
  'Languages':    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&h=400&fit=crop',
  'Test Prep':    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop',
  'Business':     'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=400&fit=crop',
  'Arts & Music': 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&h=400&fit=crop',
  'History':      'https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=600&h=400&fit=crop',
}

function avatarUrl(seed: string) {
  const n = seed.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return `https://i.pravatar.cc/150?img=${(n % 70) + 1}`
}

const VISIBLE_AVATARS = 4

function TutorAvatarCarousel({ tutors }: { tutors: string[] }) {
  const [indices, setIndices] = useState(() =>
    Array.from({ length: VISIBLE_AVATARS }, (_, i) => i % tutors.length)
  )
  const [swapSlot, setSwapSlot] = useState<number | null>(null)
  const nextRef = useRef(VISIBLE_AVATARS % tutors.length)
  const slotRef = useRef(0)

  useEffect(() => {
    const id = setInterval(() => {
      const slot = slotRef.current
      slotRef.current = (slotRef.current + 1) % VISIBLE_AVATARS
      const nextIdx = nextRef.current
      setSwapSlot(slot)
      setTimeout(() => {
        setIndices(prev => {
          const updated = [...prev]
          updated[slot] = nextIdx
          return updated
        })
        nextRef.current = (nextIdx + 1) % tutors.length
        setSwapSlot(null)
      }, 350)
    }, 2200)
    return () => clearInterval(id)
  }, [tutors.length])

  const extra = tutors.length - VISIBLE_AVATARS

  return (
    <div className="cat-avatars">
      <div className="cat-avatars-row">
        {indices.map((tutorIdx, slot) => (
          <div
            key={slot}
            className={`cat-avatar${swapSlot === slot ? ' cat-avatar-swap' : ''}`}
          >
            <img src={avatarUrl(tutors[tutorIdx])} alt={tutors[tutorIdx]} />
          </div>
        ))}
      </div>
      {extra > 0 && <span className="cat-avatars-more">+{extra}</span>}
    </div>
  )
}

function Nav() {
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href="/" className="nav-logo">
          <div className="nav-logo-mark">T</div>
          TutorMatch
        </a>

        <div className="nav-links">
          <a href="#">Find Tutors</a>
          <a href="#">How it Works</a>
          <a href="#">Pricing</a>
          <a href="#">Become a Tutor</a>
        </div>

        <div className="nav-actions">
          <button className="btn-ghost">Log in</button>
          <button className="btn-primary">Sign Up</button>
        </div>
      </div>
    </nav>
  )
}

function HeroVisual({ tilt }: { tilt: { x: number; y: number } }) {
  const transform = `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) translateZ(0)`
  return (
    <div className="hero-visual" style={{ transform, transition: 'transform 0.12s ease-out' }}>
      <div className="hero-card">
        <div className="hero-card-header">
          <div className="tutor-avatar">
            <img src={avatarUrl('Dr. Ngozi Adeyemi')} alt="Dr. Ngozi Adeyemi" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
          </div>
          <div>
            <div className="tutor-name">Dr. Ngozi Adeyemi</div>
            <div className="tutor-subject">Mathematics · Univ. of Lagos PhD</div>
          </div>
          <div className="tutor-rating">
            <span className="star">★</span> 4.98
          </div>
        </div>

        <div className="hero-card-tags">
          <span className="tag tag-primary">Calculus</span>
          <span className="tag tag-primary">Linear Algebra</span>
          <span className="tag">Statistics</span>
          <span className="tag">Discrete Math</span>
        </div>

        <div className="hero-card-footer">
          <div className="tutor-rate">
            ₦65,000 <span>/ hour</span>
          </div>
          <button className="btn-book">Book Session</button>
        </div>
      </div>

      <div className="hero-badge hero-badge-left">
        <div className="badge-icon">🎓</div>
        <div>
          <div className="badge-value">12,000+</div>
          <div className="badge-label">Active students</div>
        </div>
      </div>

      <div className="hero-badge hero-badge-right">
        <div className="badge-icon">⚡</div>
        <div>
          <div className="badge-value">2 hrs</div>
          <div className="badge-label">Avg. response time</div>
        </div>
      </div>
    </div>
  )
}

function Hero() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) / (rect.width / 2)   // -1 to 1
    const dy = (e.clientY - cy) / (rect.height / 2)  // -1 to 1
    setTilt({ x: dx * 8, y: -dy * 6 })
  }, [])

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 })
  }, [])

  return (
    <section
      className="hero-section"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <HeroCarousel />
      <div className="hero-inner">
        <div className="hero-content">
          <h1>
            Learn anything from <span>expert peers</span> who've been there
          </h1>

          <p className="hero-sub">
            Connect with verified tutors who aced the same courses you're in.
            Real students, real results — on your schedule.
          </p>

          <div className="hero-search">
            <div className="hero-search-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search by subject, tutor, or university..."
            />
            <button className="hero-search-btn">Search</button>
          </div>

          <div className="hero-stats">
            <div>
              <div className="hero-stat-value">2,400+</div>
              <div className="hero-stat-label">Verified tutors</div>
            </div>
            <div className="hero-stat-divider" />
            <div>
              <div className="hero-stat-value">50+</div>
              <div className="hero-stat-label">Subjects covered</div>
            </div>
            <div className="hero-stat-divider" />
            <div>
              <div className="hero-stat-value">4.9★</div>
              <div className="hero-stat-label">Average rating</div>
            </div>
          </div>
        </div>

        <HeroVisual tilt={tilt} />
      </div>
    </section>
  )
}

function CategoryCard({ cat, onSelect }: { cat: Category; onSelect: (c: Category) => void }) {
  const color = categoryColors[cat.name] || 'var(--primary)'
  const tutors = categoryTutors[cat.name] || []
  return (
    <div className="category-card" onClick={() => onSelect(cat)}>
      <div className="category-card-accent" style={{ background: color }} />
      <div className="category-card-body">
        <div className="category-name">{cat.name}</div>
        <div className="category-count">{cat.count}</div>
        <div className="category-tags">
          {cat.tags.map(t => (
            <span key={t} className="category-tag">{t}</span>
          ))}
        </div>
      </div>
      <div className="category-card-footer">
        <TutorAvatarCarousel tutors={tutors} />
      </div>
    </div>
  )
}

function Categories({ onSelect }: { onSelect: (c: Category) => void }) {
  return (
    <section className="section categories-section">
      <div className="section-inner">
        <div className="section-header">
          <div className="section-eyebrow">Browse by subject</div>
          <h2 className="section-title">Find a tutor in any subject</h2>
          <p className="section-desc">
            From calculus to coding, our tutors have expertise across every field.
            Pick a category and get matched in minutes.
          </p>
        </div>

        <div className="categories-grid">
          {categories.map((cat) => (
            <CategoryCard key={cat.name} cat={cat} onSelect={onSelect} />
          ))}
        </div>
      </div>
    </section>
  )
}

const mockRatings  = ['4.97', '4.89', '4.95', '4.82', '4.91', '4.88']
const mockRates    = [45000, 55000, 60000, 50000, 65000, 70000]
const mockSessions = [142, 89, 203, 67, 118, 176]
const mockYears    = [4, 2, 6, 3, 5, 2]
const mockDegrees  = ['PhD candidate', 'MSc graduate', 'BSc (First Class)', 'MEd graduate', 'MA graduate', 'MSc candidate']
const mockUnis     = ['University of Lagos', 'Covenant University', 'University of Ibadan', 'OAU Ile-Ife', 'UNIABUJA', 'Uniport']
const mockBios = [
  "I have 4+ years of tutoring experience and I tailor every session to your exact learning style. My students consistently improve by a full grade within the first 3 sessions. I believe in building genuine understanding — not just cramming formulas.",
  "Former university teaching assistant turned full-time tutor. I've helped over 150 students master this subject, from complete beginners to those preparing for professional exams. Clear, structured, and always patient.",
  "I graduated top of my class and I'm passionate about helping others do the same. My sessions focus on the 'why' behind every concept — once you understand that, everything else clicks naturally.",
]
const mockReviews = [
  [
    { author: 'Jordan M.', text: 'Incredible tutor. Explained everything so clearly. My exam score went from a D to a B in three weeks.' },
    { author: 'Priya S.', text: 'Very knowledgeable and always prepared. Would highly recommend to anyone struggling.' },
    { author: 'Tyler K.', text: 'Great sessions, flexible with scheduling too which was a huge help for me.' },
  ],
  [
    { author: 'Amara O.', text: 'Patient, thorough, and genuinely cares about your progress. Best tutoring experience I have had.' },
    { author: 'Finn R.', text: 'Breaks down complex ideas into simple steps. I finally understand topics I have been confused about for months.' },
    { author: 'Zara N.', text: 'Super responsive and always on time. Sessions are structured but also fun.' },
  ],
  [
    { author: 'Kofi A.', text: 'Transformed the way I approach this subject entirely. Highly recommend for serious students.' },
    { author: 'Maya T.', text: 'Goes above and beyond every session. Even sent follow-up notes afterward.' },
    { author: 'Leo B.', text: 'Very professional and knows the material deeply. Helped me pass my resit exam.' },
  ],
]

type TutorMeta = {
  name: string; category: string; rating: string; rate: number
  sessions: number; years: number; degree: string; uni: string
  bio: string; tags: string[]; reviews: { author: string; text: string }[]
}

function buildTutor(name: string, cat: Category, i: number): TutorMeta {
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

function TutorProfilePage({ tutor, cat, onBackToCategory, onBackToHome }: {
  tutor: TutorMeta
  cat: Category
  onBackToCategory: () => void
  onBackToHome: () => void
}) {
  const color = categoryColors[tutor.category] || 'var(--primary)'

  return (
    <div className="profile-page">
      {/* ── Hero ── */}
      <div className="profile-hero" style={{ '--cat-color': color } as React.CSSProperties}>
        <div className="profile-hero-inner">
          <nav className="cat-breadcrumb">
            <button className="cat-breadcrumb-home" onClick={onBackToHome}>Home</button>
            <span className="cat-breadcrumb-sep">›</span>
            <button className="cat-breadcrumb-home" onClick={onBackToCategory}>{cat.name}</button>
            <span className="cat-breadcrumb-sep">›</span>
            <span className="cat-breadcrumb-current">{tutor.name}</span>
          </nav>

          <div className="profile-hero-body">
            <div className="profile-avatar-wrap">
              <img src={avatarUrl(tutor.name)} alt={tutor.name} className="profile-avatar" />
              <span className="profile-verified-badge">✓</span>
            </div>

            <div className="profile-hero-info">
              <div className="profile-name-row">
                <h1 className="profile-name">{tutor.name}</h1>
                <div className="profile-rating-badge">
                  <span className="star">★</span> {tutor.rating}
                </div>
              </div>
              <div className="profile-meta">
                {tutor.degree} · {tutor.uni}
              </div>
              <div className="profile-tags">
                {tutor.tags.map(t => (
                  <span key={t} className="profile-tag">{t}</span>
                ))}
              </div>
              <div className="profile-stats-row">
                <div className="profile-stat">
                  <span className="profile-stat-val">{tutor.sessions}</span>
                  <span className="profile-stat-lbl">Sessions</span>
                </div>
                <div className="profile-stat-div" />
                <div className="profile-stat">
                  <span className="profile-stat-val">{tutor.years} yrs</span>
                  <span className="profile-stat-lbl">Experience</span>
                </div>
                <div className="profile-stat-div" />
                <div className="profile-stat">
                  <span className="profile-stat-val">&lt; 2 hrs</span>
                  <span className="profile-stat-lbl">Response</span>
                </div>
                <div className="profile-stat-div" />
                <div className="profile-stat">
                  <span className="profile-stat-val">{tutor.category}</span>
                  <span className="profile-stat-lbl">Subject</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="profile-body">
        <div className="profile-body-inner">

          {/* Main column */}
          <div className="profile-main">

            <div className="profile-section">
              <h2 className="profile-section-title">About</h2>
              <p className="profile-bio">{tutor.bio}</p>
            </div>

            <div className="profile-section">
              <h2 className="profile-section-title">Expertise</h2>
              <div className="profile-expertise-tags">
                {tutor.tags.map(t => (
                  <span key={t} className="profile-expertise-tag" style={{ '--tag-color': color } as React.CSSProperties}>{t}</span>
                ))}
                <span className="profile-expertise-tag" style={{ '--tag-color': color } as React.CSSProperties}>Exam Prep</span>
                <span className="profile-expertise-tag" style={{ '--tag-color': color } as React.CSSProperties}>Problem Solving</span>
                <span className="profile-expertise-tag" style={{ '--tag-color': color } as React.CSSProperties}>1-on-1 Coaching</span>
              </div>
            </div>

            <div className="profile-section">
              <h2 className="profile-section-title">Student Reviews</h2>
              <div className="profile-reviews">
                {tutor.reviews.map((r, i) => (
                  <div className="profile-review" key={i}>
                    <div className="profile-review-header">
                      <img src={avatarUrl(r.author)} alt={r.author} className="profile-review-avatar" />
                      <div>
                        <div className="profile-review-author">{r.author}</div>
                        <div className="profile-review-stars">★★★★★</div>
                      </div>
                    </div>
                    <p className="profile-review-text">"{r.text}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="profile-sidebar">
            <div className="profile-booking-card" style={{ '--cat-color': color } as React.CSSProperties}>
              <div className="profile-booking-rate">
                ₦{tutor.rate.toLocaleString()}
                <span>/hr</span>
              </div>
              <button className="profile-book-btn">Book a Session</button>
              <button className="profile-msg-btn">Send Message</button>
              <div className="profile-booking-perks">
                <div className="profile-perk">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  Free 15-min intro call
                </div>
                <div className="profile-perk">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  Money-back guarantee
                </div>
                <div className="profile-perk">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  Responds within 2 hours
                </div>
                <div className="profile-perk">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  {tutor.sessions} sessions completed
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function CategoryPage({ cat, onBack, onSelectTutor }: {
  cat: Category
  onBack: () => void
  onSelectTutor: (t: TutorMeta) => void
}) {
  const color = categoryColors[cat.name] || 'var(--primary)'
  const tutorNames = categoryTutors[cat.name] || []
  const heroImage = categoryImages[cat.name]

  return (
    <div className="cat-page">
      <div className="cat-page-hero" style={{ '--cat-color': color } as React.CSSProperties}>
        {heroImage && (
          <div className="cat-page-hero-image">
            <img src={heroImage} alt={cat.name} />
          </div>
        )}
        <div className="cat-page-inner">
          <nav className="cat-breadcrumb">
            <button className="cat-breadcrumb-home" onClick={onBack}>Home</button>
            <span className="cat-breadcrumb-sep">›</span>
            <span className="cat-breadcrumb-current">{cat.name}</span>
          </nav>
          <h1 className="cat-page-title">{cat.name} Tutors</h1>
          <p className="cat-page-sub">{cat.count} verified tutors available</p>
          <div className="cat-page-tags">
            {cat.tags.map(t => (
              <span key={t} className="cat-page-tag">{t}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="cat-page-body">
        <div className="cat-page-inner">
          <div className="tutor-grid">
            {tutorNames.map((name, i) => (
              <div className="tutor-listing-card" key={name}>
                <div className="tutor-listing-header">
                  <img src={avatarUrl(name)} alt={name} className="tutor-listing-avatar" />
                  <div className="tutor-listing-info">
                    <div className="tutor-listing-name">{name}</div>
                    <div className="tutor-listing-subject">{cat.name} · Verified</div>
                  </div>
                  <div className="tutor-listing-rating">
                    <span className="star">★</span> {mockRatings[i % mockRatings.length]}
                  </div>
                </div>
                <div className="tutor-listing-tags">
                  {cat.tags.slice(0, 2).map(t => (
                    <span key={t} className="tag tag-primary">{t}</span>
                  ))}
                </div>
                <div className="tutor-listing-footer">
                  <span className="tutor-listing-rate">₦{mockRates[i % mockRates.length].toLocaleString()}<span>/hr</span></span>
                  <button className="btn-primary" style={{ fontSize: 13, padding: '7px 18px' }}>Book</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function HowItWorks() {
  const steps = [
    {
      n: '01',
      title: 'Search your subject',
      desc: 'Browse hundreds of verified tutors by subject, university, price range, or availability. Read reviews from real students.',
    },
    {
      n: '02',
      title: 'Book a session',
      desc: 'Pick a time that works for you. Sessions happen live via our built-in video platform — no third-party tools needed.',
    },
    {
      n: '03',
      title: 'Ace your goals',
      desc: 'Learn from someone who\'s been exactly where you are. Track your progress and rebook anytime with one click.',
    },
  ]

  return (
    <section className="section how-section">
      <div className="section-inner">
        <div className="section-header">
          <div className="section-eyebrow">How TutorMatch works</div>
          <h2 className="section-title">Three steps to your first session</h2>
          <p className="section-desc">
            We made it ridiculously simple to go from "I need help" to
            actually getting it.
          </p>
        </div>

        <div className="steps-grid">
          <div className="steps-connector" />
          {steps.map((s) => (
            <div className="step" key={s.n}>
              <div className="step-number">{s.n}</div>
              <div className="step-title">{s.title}</div>
              <p className="step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CtaBanner() {
  return (
    <section className="cta-section">
      <div className="cta-inner">
        <h2>Ready to find your tutor?</h2>
        <p>
          Join thousands of students getting better grades with peer tutors
          who actually understand what you're going through.
        </p>
        <div className="cta-actions">
          <button className="btn-white">Find a tutor now</button>
          <button className="btn-outline-white">Become a tutor</button>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-logo">
          <div className="footer-logo-mark">T</div>
          TutorMatch
        </div>

        <div className="footer-links">
          <a href="#">About</a>
          <a href="#">For Tutors</a>
          <a href="#">Pricing</a>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
        </div>

        <div className="footer-copy">
          © 2026 TutorMatch. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

function App() {
  const [selectedCat, setSelectedCat] = useState<Category | null>(null)

  const handleBack = useCallback(() => {
    setSelectedCat(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <>
      <Nav />
      {selectedCat ? (
        <main>
          <CategoryPage cat={selectedCat} onBack={handleBack} />
        </main>
      ) : (
        <main>
          <Hero />
          <Categories onSelect={(c) => { setSelectedCat(c); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
          <HowItWorks />
          <CtaBanner />
        </main>
      )}
      <Footer />
    </>
  )
}

export default App
