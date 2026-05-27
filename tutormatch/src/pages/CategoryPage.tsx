import { useState, useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { categories, categoryImages } from '../data/categories'

const BRAND = '#A93BFF'
import { slugify } from '../lib/utils'
import { getTutors, type TutorListItem } from '../lib/api'

export default function CategoryPage() {
  const { categorySlug } = useParams<{ categorySlug: string }>()

  const cat = categories.find(c => slugify(c.name) === categorySlug)
  if (!cat) return <Navigate to="/" replace />

  const color = BRAND
  const heroImage = categoryImages[cat.name]

  const [tutors, setTutors] = useState<TutorListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getTutors(cat.name)
      .then(data => setTutors(data))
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
          <h1 className="cat-page-title">{cat.name} Tutors</h1>
          <p className="cat-page-sub">
            {loading ? 'Loading tutors…' : `${tutors.length} tutor${tutors.length !== 1 ? 's' : ''} available`}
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
            <div className="tutor-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="tutor-listing-card">
                  <div className="tutor-listing-header">
                    <div className="skel" style={{ width: 48, height: 48, borderRadius: '50%', flexShrink: 0 }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div className="skel" style={{ height: 14, width: '70%' }} />
                      <div className="skel" style={{ height: 12, width: '50%' }} />
                    </div>
                    <div className="skel" style={{ height: 14, width: 36 }} />
                  </div>
                  <div style={{ display: 'flex', gap: 6, padding: '10px 0' }}>
                    <div className="skel" style={{ height: 24, width: 64, borderRadius: 20 }} />
                    <div className="skel" style={{ height: 24, width: 56, borderRadius: 20 }} />
                  </div>
                  <div className="tutor-listing-footer">
                    <div className="skel" style={{ height: 16, width: 80 }} />
                    <div className="skel" style={{ height: 34, width: 100, borderRadius: 8 }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
              Failed to load tutors: {error}
            </p>
          )}

          {!loading && !error && tutors.length === 0 && (
            <div style={{ textAlign: 'center', padding: '64px 24px' }}>
              <p style={{ fontSize: 48, marginBottom: 16 }}>🎓</p>
              <h2 style={{ fontWeight: 700, marginBottom: 8 }}>No tutors yet</h2>
              <p style={{ color: 'var(--text-muted)' }}>Be the first to offer {cat.name} lessons.</p>
            </div>
          )}

          {!loading && !error && tutors.length > 0 && (
            <div className="tutor-grid">
              {tutors.map(tutor => (
                <TutorCard key={tutor._id} tutor={tutor} color={color} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function TutorCard({ tutor, color }: { tutor: TutorListItem; color: string }) {
  const displayName = tutor.userId?.displayName ?? 'Tutor'
  const photo = tutor.profilePhoto ?? tutor.userId?.photoURL ?? null
  const currencySymbol = tutor.currency === 'NGN' ? '₦' : tutor.currency === 'GBP' ? '£' : tutor.currency === 'EUR' ? '€' : '$'

  return (
    <div className="tutor-listing-card">
      <div className="tutor-listing-header">
        {photo ? (
          <img src={photo} alt={displayName} className="tutor-listing-avatar" referrerPolicy="no-referrer" />
        ) : (
          <div className="tutor-listing-avatar tutor-listing-avatar--initial" style={{ background: color }}>
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="tutor-listing-info">
          <div className="tutor-listing-name">{displayName}</div>
          <div className="tutor-listing-subject">{tutor.headline}</div>
        </div>
        {tutor.rating > 0 && (
          <div className="tutor-listing-rating">
            <span className="star">★</span> {tutor.rating.toFixed(1)}
          </div>
        )}
      </div>

      <div className="tutor-listing-tags">
        {tutor.subjects.slice(0, 3).map(s => (
          <span key={s} className="tag tag-primary" style={{ '--cat-color': color } as React.CSSProperties}>{s}</span>
        ))}
      </div>

      <div className="tutor-listing-footer">
        <span className="tutor-listing-rate">
          {currencySymbol}{tutor.hourlyRate.toLocaleString()}<span>/hr</span>
        </span>
        <Link
          to={`/tutor/${tutor.firebaseUid}`}
          className="btn-primary"
          style={{ fontSize: 13, padding: '7px 18px', textDecoration: 'none' }}
        >
          View Profile
        </Link>
      </div>
    </div>
  )
}
