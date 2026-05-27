import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getLessons, getBookings, type DbLesson } from '../lib/api'
import { categories } from '../data/categories'
import { LessonCard, SkeletonLessonCard } from '../components/LessonCard'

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

