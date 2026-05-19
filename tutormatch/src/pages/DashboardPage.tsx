import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { mockLessons, ALL_CATEGORIES } from '../data/mockLessons'
import { categoryColors } from '../data/categories'

export default function DashboardPage() {
  const { user, dbUser } = useAuth()
  const [activeCategory, setActiveCategory] = useState('All')

  const displayName = user?.displayName ?? dbUser?.displayName ?? user?.email?.split('@')[0] ?? 'there'
  const firstName = displayName.split(' ')[0]

  const filtered = activeCategory === 'All'
    ? mockLessons
    : mockLessons.filter(l => l.category === activeCategory)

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
          <h2 className="dash-section-title">Browse lessons</h2>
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

        <div className="dash-lessons-grid">
          {filtered.map(lesson => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      </div>
    </div>
  )
}

function LessonCard({ lesson }: { lesson: (typeof mockLessons)[0] }) {
  const color = categoryColors[lesson.category] ?? '#A93BFF'

  return (
    <div className="category-card lesson-card-override">
      {/* Colored accent bar — same as category cards */}
      <div className="category-card-accent" style={{ background: color }} />

      <div className="category-card-body">
        <div className="lesson-card-category" style={{ color }}>
          {lesson.category}
        </div>
        <div className="category-name">{lesson.title}</div>

        {/* Tutor row */}
        <div className="lesson-card-tutor-row">
          <img
            src={lesson.tutor.photo}
            alt={lesson.tutor.name}
            className="lesson-card-initials"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="lesson-card-tutor-name">{lesson.tutor.name}</div>
            <div className="category-count">
              ★ {lesson.tutor.rating} · {lesson.tutor.sessions} sessions
            </div>
          </div>
        </div>

        {/* Subject tags — same chip style as home page */}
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
      </div>

      {/* Footer — border-top, price + book button */}
      <div className="category-card-footer lesson-card-footer">
        <div className="lesson-price">
          <span className="lesson-price-num">₦{lesson.price.toLocaleString()}</span>
          <span className="lesson-price-unit"> / {lesson.duration} min</span>
        </div>
        <button
          className="lesson-book-btn"
          style={{ background: color }}
        >
          Book
        </button>
      </div>
    </div>
  )
}
