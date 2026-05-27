import { useState, useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { categories, categoryImages } from '../data/categories'
import { slugify } from '../lib/utils'
import { getLessons, type DbLesson } from '../lib/api'
import { LessonCard, SkeletonLessonCard } from '../components/LessonCard'
import { useAuth } from '../contexts/AuthContext'

const BRAND = '#A93BFF'

export default function CategoryPage() {
  const { categorySlug } = useParams<{ categorySlug: string }>()
  const { user, refreshWallet } = useAuth()

  const cat = categories.find(c => slugify(c.name) === categorySlug)
  if (!cat) return <Navigate to="/" replace />

  const color = BRAND
  const heroImage = categoryImages[cat.name]

  const [lessons, setLessons] = useState<DbLesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getLessons({ category: cat.name })
      .then(data => setLessons(data.lessons))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [cat.name])

  return (
    <div className="cat-page" style={{ '--cat-color': color } as React.CSSProperties}>
      <div className="cat-page-hero">
        {heroImage && (
          <div className="cat-page-hero-image">
            <img src={heroImage} alt={cat.name} />
          </div>
        )}
        <div className="cat-page-inner">
          <nav className="cat-breadcrumb">
            <Link to="/" className="cat-breadcrumb-home">Home</Link>
            <span className="cat-breadcrumb-sep">›</span>
            <span className="cat-breadcrumb-current">{cat.name}</span>
          </nav>
          <h1 className="cat-page-title">{cat.name} Lessons</h1>
          <p className="cat-page-sub">
            {loading ? 'Loading lessons…' : `${lessons.length} lesson${lessons.length !== 1 ? 's' : ''} available`}
          </p>
          <div className="cat-page-tags">
            {cat.tags.map(t => (
              <span key={t} className="cat-page-tag">{t}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="cat-page-body">
        <div className="cat-page-inner">
          {loading && (
            <div className="dash-lessons-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonLessonCard key={i} />
              ))}
            </div>
          )}

          {!loading && error && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
              Failed to load lessons: {error}
            </p>
          )}

          {!loading && !error && lessons.length === 0 && (
            <div style={{ textAlign: 'center', padding: '64px 24px' }}>
              <p style={{ fontSize: 48, marginBottom: 16 }}>🎓</p>
              <h2 style={{ fontWeight: 700, marginBottom: 8 }}>No lessons yet</h2>
              <p style={{ color: 'var(--text-muted)' }}>Be the first to offer {cat.name} lessons.</p>
            </div>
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
    </div>
  )
}
