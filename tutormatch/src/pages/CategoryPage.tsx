import { useParams, useNavigate, Link, Navigate } from 'react-router-dom'
import { categories, categoryColors, categoryTutors, categoryImages } from '../data/categories'
import { slugify, avatarUrl, buildTutor } from '../lib/utils'

export default function CategoryPage() {
  const { categorySlug } = useParams<{ categorySlug: string }>()
  const navigate = useNavigate()

  const cat = categories.find(c => slugify(c.name) === categorySlug)
  if (!cat) return <Navigate to="/" replace />

  const color = categoryColors[cat.name] || 'var(--primary)'
  const tutorNames = categoryTutors[cat.name] || []
  const heroImage = categoryImages[cat.name]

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
            {tutorNames.map((name, i) => {
              const tutor = buildTutor(name, cat, i)
              return (
                <div
                  className="tutor-listing-card"
                  key={name}
                  onClick={() => navigate(`/subjects/${categorySlug}/${slugify(name)}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="tutor-listing-header">
                    <img src={avatarUrl(name)} alt={name} className="tutor-listing-avatar" />
                    <div className="tutor-listing-info">
                      <div className="tutor-listing-name">{name}</div>
                      <div className="tutor-listing-subject">{cat.name} · Verified</div>
                    </div>
                    <div className="tutor-listing-rating">
                      <span className="star">★</span> {tutor.rating}
                    </div>
                  </div>
                  <div className="tutor-listing-tags">
                    {cat.tags.slice(0, 2).map(t => (
                      <span key={t} className="tag tag-primary">{t}</span>
                    ))}
                  </div>
                  <div className="tutor-listing-footer">
                    <span className="tutor-listing-rate">₦{tutor.rate.toLocaleString()}<span>/hr</span></span>
                    <button
                      className="btn-primary"
                      style={{ fontSize: 13, padding: '7px 18px' }}
                      onClick={e => { e.stopPropagation(); navigate(`/subjects/${categorySlug}/${slugify(name)}`) }}
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
