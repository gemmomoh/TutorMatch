import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getLessons, createBooking, type DbLesson } from '../lib/api'
import { categories } from '../data/categories'

const BRAND = '#A93BFF'

const ALL_CATEGORIES = ['All', ...categories.map(c => c.name)]

export default function DashboardPage() {
  const { user, dbUser, refreshWallet } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('q') ?? ''
  const [activeCategory, setActiveCategory] = useState('All')
  const [lessons, setLessons] = useState<DbLesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const displayName = user?.displayName ?? dbUser?.displayName ?? user?.email?.split('@')[0] ?? 'there'
  const firstName = displayName.split(' ')[0]

  useEffect(() => {
    setLoading(true)
    setError(null)
    getLessons({
      ...(activeCategory !== 'All' ? { category: activeCategory } : {}),
      ...(searchQuery ? { search: searchQuery } : {}),
    })
      .then(data => setLessons(data.lessons))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [activeCategory, searchQuery])

  function clearSearch() {
    setSearchParams({})
  }

  return (
    <div className="dashboard">
      {/* Welcome section */}
      <div className="dash-welcome">
        <div className="dash-welcome-inner">
          <div className="dash-welcome-text">
            <h1 className="dash-greeting">Welcome back, {firstName}</h1>
            <p className="dash-sub">Find your next lesson or continue where you left off.</p>
          </div>
          <div className="dash-stats">
            <div className="dash-stat">
              <span className="dash-stat-num">0</span>
              <span className="dash-stat-label">Upcoming sessions</span>
            </div>
            <div className="dash-stat">
              <span className="dash-stat-num">0</span>
              <span className="dash-stat-label">Lessons booked</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category filter + cards */}
      <div className="dash-body">
        <div className="dash-filter-row">
          <h2 className="dash-section-title">
            {searchQuery ? <>Results for "<strong>{searchQuery}</strong>"</> : 'Browse lessons'}
          </h2>
          {searchQuery && (
            <button className="dash-clear-search" onClick={clearSearch}>✕ Clear search</button>
          )}
          <div className="dash-cats">
            {ALL_CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`dash-cat-pill${activeCategory === cat ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="dash-lessons-grid">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonLessonCard key={i} />)}
          </div>
        )}
        {error && <p className="dash-empty">Failed to load lessons: {error}</p>}
        {!loading && !error && lessons.length === 0 && (
          <p className="dash-empty">No lessons found.</p>
        )}
        {!loading && !error && lessons.length > 0 && (
          <div className="dash-lessons-grid">
            {lessons.map(lesson => (
              <LessonCard key={lesson._id} lesson={lesson} currentUid={user?.uid} onBooked={refreshWallet} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function SkeletonLessonCard() {
  return (
    <div className="skel-lesson-card">
      <div className="skel skel-lesson-accent" />
      <div className="skel-lesson-body">
        <div className="skel" style={{ height: 12, width: '40%' }} />
        <div className="skel" style={{ height: 18, width: '80%' }} />
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 4 }}>
          <div className="skel" style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0 }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="skel" style={{ height: 12, width: '60%' }} />
            <div className="skel" style={{ height: 11, width: '40%' }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
          <div className="skel" style={{ height: 22, width: 56, borderRadius: 20 }} />
          <div className="skel" style={{ height: 22, width: 48, borderRadius: 20 }} />
        </div>
      </div>
      <div className="skel-lesson-footer">
        <div className="skel" style={{ height: 16, width: 80 }} />
        <div className="skel" style={{ height: 32, width: 64, borderRadius: 8 }} />
      </div>
    </div>
  )
}

function LessonCard({ lesson, currentUid, onBooked }: { lesson: DbLesson; currentUid?: string; onBooked?: () => void }) {
  const color = BRAND
  const tutorName = lesson.tutorId?.userId?.displayName ?? 'Tutor'
  const tutorPhoto = lesson.tutorId?.profilePhoto ?? null
  const rating = lesson.tutorId?.rating ?? 0
  const sessions = lesson.tutorId?.totalSessions ?? 0
  const isOwn = !!currentUid && lesson.tutorFirebaseUid === currentUid
  const [booking, setBooking] = useState<'idle' | 'loading' | 'done' | 'insufficient' | 'error'>('idle')
  const [bookError, setBookError] = useState('')

  async function handleBook() {
    if (!currentUid) return
    setBooking('loading')
    setBookError('')
    try {
      await createBooking(currentUid, lesson._id)
      setBooking('done')
      onBooked?.()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to book'
      if (msg.startsWith('Insufficient balance')) {
        setBooking('insufficient')
      } else {
        setBookError(msg)
        setBooking('error')
      }
    }
  }

  return (
    <div className="category-card lesson-card-override">
      {lesson.coverImage && (
        <div className="lesson-card-cover" style={{ backgroundImage: `url(${lesson.coverImage})` }} />
      )}
      <div className="category-card-accent" style={{ background: color }} />

      <Link to={`/tutor/${lesson.tutorFirebaseUid}`} className="category-card-body lesson-card-link">
        <div className="lesson-card-category" style={{ color }}>
          {lesson.category}
        </div>
        <div className="category-name">{lesson.title}</div>

        <div className="lesson-card-tutor-row">
          {tutorPhoto ? (
            <img
              src={tutorPhoto}
              alt={tutorName}
              className="lesson-card-initials"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="lesson-card-initials lesson-card-initials-placeholder">
              {tutorName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="lesson-card-tutor-name">{tutorName}</div>
            <div className="category-count">
              ★ {rating.toFixed(1)} · {sessions} sessions
            </div>
          </div>
        </div>

        <div className="category-tags" style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {lesson.tags.map(tag => (
            <span
              key={tag}
              className="tag tag-primary"
              style={{ '--cat-color': color } as React.CSSProperties}
            >
              {tag}
            </span>
          ))}
        </div>
      </Link>

      <div className="category-card-footer lesson-card-footer">
        <div className="lesson-price">
          <span className="lesson-price-num">₦{lesson.price.toLocaleString()}</span>
          <span className="lesson-price-unit"> / {lesson.duration} min</span>
        </div>
        {isOwn ? (
          <span className="lesson-own-badge">Your lesson</span>
        ) : booking === 'done' ? (
          <span className="lesson-own-badge" style={{ color: '#16a34a', borderColor: '#bbf7d0' }}>Booked ✓</span>
        ) : booking === 'insufficient' ? (
          <Link to="/fund-wallet" className="lesson-fund-btn">Fund wallet</Link>
        ) : (
          <>
            <button
              className="lesson-book-btn"
              style={{ background: color }}
              onClick={handleBook}
              disabled={booking === 'loading'}
            >
              {booking === 'loading' ? '…' : 'Book'}
            </button>
            {booking === 'error' && <span style={{ fontSize: 11, color: '#dc2626', marginTop: 4 }}>{bookError}</span>}
          </>
        )}
      </div>
    </div>
  )
}
