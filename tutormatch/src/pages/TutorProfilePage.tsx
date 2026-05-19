import { useParams, Link, Navigate } from 'react-router-dom'
import { categories, categoryColors, categoryTutors } from '../data/categories'
import { slugify, avatarUrl, buildTutor } from '../lib/utils'
import { HugeiconsIcon } from '@hugeicons/react'
import { StarIcon, Tick01Icon, Calendar01Icon, Message01Icon } from '@hugeicons/core-free-icons'

export default function TutorProfilePage() {
  const { categorySlug, tutorSlug } = useParams<{ categorySlug: string; tutorSlug: string }>()

  const cat = categories.find(c => slugify(c.name) === categorySlug)
  if (!cat) return <Navigate to="/" replace />

  const tutorNames = categoryTutors[cat.name] || []
  const tutorIndex = tutorNames.findIndex(n => slugify(n) === tutorSlug)
  if (tutorIndex === -1) return <Navigate to={`/subjects/${categorySlug}`} replace />

  const tutor = buildTutor(tutorNames[tutorIndex], cat, tutorIndex)
  const color = categoryColors[tutor.category] || 'var(--primary)'

  const similarTutors = tutorNames
    .filter((_, i) => i !== tutorIndex)
    .slice(0, 4)
    .map((name, i) => buildTutor(name, cat, i >= tutorIndex ? i + 1 : i))

  return (
    <div className="profile-page">
      {/* ── Hero ── */}
      <div className="profile-hero" style={{ '--cat-color': color } as React.CSSProperties}>
        <div className="profile-hero-inner">
          <nav className="cat-breadcrumb">
            <Link to="/" className="cat-breadcrumb-home">Home</Link>
            <span className="cat-breadcrumb-sep">›</span>
            <Link to={`/subjects/${categorySlug}`} className="cat-breadcrumb-home">{cat.name}</Link>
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
                  <HugeiconsIcon icon={StarIcon} size={14} style={{ verticalAlign: 'middle' }} /> {tutor.rating}
                </div>
              </div>
              <div className="profile-meta">
                {tutor.degree} · {tutor.uni}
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
                        <div className="profile-review-stars">
                          {[...Array(5)].map((_, i) => (
                            <HugeiconsIcon key={i} icon={StarIcon} size={13} style={{ verticalAlign: 'middle' }} />
                          ))}
                        </div>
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
              <div className="profile-card-stats">
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val">{tutor.sessions}</span>
                  <span className="profile-card-stat-lbl">Sessions</span>
                </div>
                <div className="profile-card-stat-div" />
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val">{tutor.years} yrs</span>
                  <span className="profile-card-stat-lbl">Experience</span>
                </div>
                <div className="profile-card-stat-div" />
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val">&lt; 2 hrs</span>
                  <span className="profile-card-stat-lbl">Response</span>
                </div>
              </div>
              <button className="profile-book-btn">
                <HugeiconsIcon icon={Calendar01Icon} size={22} strokeWidth={2} />
                Book a Session
              </button>
              <button className="profile-msg-btn">
                <HugeiconsIcon icon={Message01Icon} size={22} strokeWidth={2} />
                Send Message
              </button>
              <div className="profile-booking-perks">
                <div className="profile-perk">
                  <HugeiconsIcon icon={Tick01Icon} size={14} strokeWidth={2.5} />
                  Free 15-min intro call
                </div>
                <div className="profile-perk">
                  <HugeiconsIcon icon={Tick01Icon} size={14} strokeWidth={2.5} />
                  Money-back guarantee
                </div>
                <div className="profile-perk">
                  <HugeiconsIcon icon={Tick01Icon} size={14} strokeWidth={2.5} />
                  Responds within 2 hours
                </div>
                <div className="profile-perk">
                  <HugeiconsIcon icon={Tick01Icon} size={14} strokeWidth={2.5} />
                  {tutor.sessions} sessions completed
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ── Similar Tutors ── */}
      {similarTutors.length > 0 && (
        <div className="similar-tutors-section">
          <div className="similar-tutors-inner">
            <h2 className="similar-tutors-heading">Similar Tutors</h2>
            <div className="similar-tutors-grid">
              {similarTutors.map((st) => (
                <Link
                  key={st.name}
                  to={`/subjects/${categorySlug}/${slugify(st.name)}`}
                  className="similar-tutor-card"
                >
                  <div className="similar-tutor-avatar-wrap">
                    <img src={avatarUrl(st.name)} alt={st.name} className="similar-tutor-avatar" />
                    <span className="similar-tutor-verified">✓</span>
                  </div>
                  <div className="similar-tutor-info">
                    <div className="similar-tutor-name">{st.name}</div>
                    <div className="similar-tutor-meta">{st.degree}</div>
                    <div className="similar-tutor-bottom">
                      <span className="similar-tutor-rating">
                        <HugeiconsIcon icon={StarIcon} size={12} style={{ verticalAlign: 'middle' }} /> {st.rating}
                      </span>
                      <span className="similar-tutor-rate">₦{st.rate.toLocaleString()}/hr</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
