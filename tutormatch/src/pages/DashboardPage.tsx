import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getLessons, getBookings, createBooking, type DbLesson } from '../lib/api'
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
  // Maps lessonId -> booking status for active bookings
  const [bookedLessons, setBookedLessons] = useState<Map<string, string>>(new Map())

  const displayName = user?.displayName ?? dbUser?.displayName ?? user?.email?.split('@')[0] ?? 'there'
  const firstName = displayName.split(' ')[0]

  useEffect(() => {
    if (user) {
      getBookings(user.uid).then(bookings => {
        const map = new Map<string, string>()
        bookings
          .filter(b => b.status !== 'cancelled')
          .forEach(b => {
            const lid = b.lessonId?._id
            if (!lid) return
            const existing = map.get(lid)
            // active booking always wins over completed
            const isActive = b.status === 'pending' || b.status === 'confirmed'
            const existingActive = existing === 'pending' || existing === 'confirmed'
            if (!existing || (isActive && !existingActive)) map.set(lid, b.status)
          })
        setBookedLessons(map)
      }).catch(() => {})
    }
  }, [user])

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
              <LessonCard key={lesson._id} lesson={lesson} currentUid={user?.uid} onBooked={refreshWallet} bookingStatus={bookedLessons.get(lesson._id)} />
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

function LessonCard({ lesson, currentUid, onBooked, bookingStatus }: { lesson: DbLesson; currentUid?: string; onBooked?: () => void; bookingStatus?: string }) {
  const color = BRAND
  const tutorName = lesson.tutorId?.userId?.displayName ?? 'Tutor'
  const tutorPhoto = lesson.tutorId?.profilePhoto ?? null
  const rating = lesson.tutorId?.rating ?? 0
  const sessions = lesson.tutorId?.totalSessions ?? 0
  const isOwn = !!currentUid && lesson.tutorFirebaseUid === currentUid
  const [booking, setBooking] = useState<'idle' | 'loading' | 'done' | 'insufficient' | 'error'>('idle')
  const [bookError, setBookError] = useState('')

  useEffect(() => {
    // completed → allow re-booking; pending/confirmed → show booked
    if (bookingStatus && bookingStatus !== 'completed') setBooking('done')
  }, [bookingStatus])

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

      <Link to={`/lesson/${lesson._id}`} className="category-card-body lesson-card-link">
        <div className="lesson-card-top-badges">
          <span className="lesson-badge-cat" style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}>
            {lesson.category}
          </span>
          <span className="lesson-badge-duration">{lesson.duration} min</span>
        </div>

        <div className="lesson-card-main-title">{lesson.title}</div>

        <div className="lesson-card-tags-row">
          {lesson.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag tag-primary" style={{ '--cat-color': color } as React.CSSProperties}>
              {tag}
            </span>
          ))}
        </div>

        <div className="lesson-card-tutor-byline">
          {tutorPhoto ? (
            <img src={tutorPhoto} alt={tutorName} className="lesson-byline-avatar" referrerPolicy="no-referrer" />
          ) : (
            <div className="lesson-byline-avatar lesson-byline-avatar--initial" style={{ background: color }}>
              {tutorName.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="lesson-byline-name">{tutorName}</span>
          {rating > 0 && <span className="lesson-byline-rating">★ {rating.toFixed(1)}</span>}
        </div>
      </Link>

      <div className="category-card-footer lesson-card-footer">
        <div className="lesson-price">
          <span className="lesson-price-num">₦{lesson.price.toLocaleString()}</span>
          <span className="lesson-price-unit">/session</span>
        </div>
        {isOwn ? (
          <span className="lesson-own-badge">Your lesson</span>
        ) : booking === 'done' ? (
          <span className="lesson-own-badge" style={{ color: '#888', borderColor: '#e0e0e0' }}>Booked</span>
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
              {booking === 'loading' ? '…' : bookingStatus === 'completed' ? 'Book again' : 'Book'}
            </button>
            {booking === 'error' && <span style={{ fontSize: 11, color: '#dc2626', marginTop: 4 }}>{bookError}</span>}
          </>
        )}
      </div>
    </div>
  )
}
