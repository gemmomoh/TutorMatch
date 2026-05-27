import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getTutorProfile, getTutorLessons, getTutors, createBooking, getReviews, type TutorProfile, type TutorLesson, type TutorListItem, type Review } from '../lib/api'
import { HugeiconsIcon } from '@hugeicons/react'
import { StarIcon, Calendar01Icon, Video01Icon, Location01Icon, Message01Icon } from '@hugeicons/core-free-icons'

const BRAND = '#A93BFF'

export default function TutorPublicProfilePage() {
  const { uid } = useParams<{ uid: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile] = useState<TutorProfile | null>(null)
  const [lessons, setLessons] = useState<TutorLesson[]>([])
  const [similar, setSimilar] = useState<TutorListItem[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!uid) return
    setLoading(true)
    setNotFound(false)
    getTutorProfile(uid)
      .then(async p => {
        setProfile(p)
        const [ls, sim, revs] = await Promise.all([
          getTutorLessons(uid),
          getTutors(p.category),
          getReviews(uid),
        ])
        setLessons(ls.filter(l => l.status === 'active'))
        setSimilar(sim.filter(t => t.firebaseUid !== uid).slice(0, 4))
        setReviews(revs)
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [uid])

  if (loading) return <ProfileSkeleton />
  if (notFound || !profile) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 24px' }}>
        <p style={{ fontSize: 48, marginBottom: 16 }}>🔍</p>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Tutor not found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>This profile doesn't exist or is no longer active.</p>
        <Link to="/" className="btn-primary">Back to Home</Link>
      </div>
    )
  }

  const color = BRAND
  const tutorName = profile.userId?.displayName ?? 'Tutor'
  const photo = profile.profilePhoto ?? profile.userId?.photoURL ?? null

  const currencySymbol = profile.currency === 'NGN' ? '₦'
    : profile.currency === 'GBP' ? '£'
    : profile.currency === 'EUR' ? '€' : '$'

  return (
    <div className="profile-page" style={{ '--cat-color': color } as React.CSSProperties}>
      {/* Hero */}
      <div className="profile-hero">
        <div className="profile-hero-inner">
          <nav className="cat-breadcrumb">
            <Link to="/" className="cat-breadcrumb-home">Home</Link>
            <span className="cat-breadcrumb-sep">›</span>
            <Link to={`/subjects/${profile.category.toLowerCase().replace(/ /g, '-')}`} className="cat-breadcrumb-home">{profile.category}</Link>
            <span className="cat-breadcrumb-sep">›</span>
            <span className="cat-breadcrumb-current">{tutorName}</span>
          </nav>

          <div className="profile-hero-body">
            <div className="profile-avatar-wrap">
              {photo ? (
                <img src={photo} alt={tutorName} className="profile-avatar" referrerPolicy="no-referrer" />
              ) : (
                <div className="profile-avatar profile-avatar-initial" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: 44, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {tutorName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="profile-verified-badge">✓</span>
            </div>

            <div className="profile-hero-info">
              <div className="profile-name-row">
                <h1 className="profile-name">{tutorName}</h1>
                {profile.isVerified && (
                  <span style={{ background: '#dcfce7', color: '#16a34a', border: '1.5px solid #86efac', borderRadius: 20, padding: '3px 12px', fontSize: 13, fontWeight: 700 }}>
                    ✓ Verified
                  </span>
                )}
              </div>
              <div className="profile-meta" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span>{profile.headline}</span>
                {profile.rating > 0 && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    {[...Array(5)].map((_, i) => (
                      <span key={i} style={{ color: i < Math.round(profile.rating) ? '#fbbf24' : 'rgba(255,255,255,0.3)', fontSize: 13 }}>★</span>
                    ))}
                    <span style={{ fontWeight: 700, color: '#fff', marginLeft: 4, fontSize: 14 }}>{profile.rating.toFixed(1)}</span>
                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>({profile.totalReviews})</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="profile-body">
        <div className="profile-body-inner">
          {/* Main */}
          <div className="profile-main">
            <div className="profile-section">
              <h2 className="profile-section-title">About</h2>
              <p className="profile-bio">{profile.bio}</p>
            </div>

            <div className="profile-section">
              <h2 className="profile-section-title">Expertise</h2>
              <div className="profile-expertise-tags">
                {profile.subjects.map(s => (
                  <span key={s} className="profile-expertise-tag" style={{ '--tag-color': color } as React.CSSProperties}>{s}</span>
                ))}
                {profile.tags.map(t => (
                  <span key={t} className="profile-expertise-tag" style={{ '--tag-color': color } as React.CSSProperties}>{t}</span>
                ))}
              </div>
            </div>

            {lessons.length > 0 && (
              <div className="profile-section" id="lessons">
                <h2 className="profile-section-title">Available Lessons</h2>
                <div className="lessons-grid">
                  {lessons.map(lesson => (
                    <LessonCard
                      key={lesson._id}
                      lesson={lesson}
                      color={color}
                      currentUid={user?.uid}
                      tutorUid={uid!}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="profile-section">
              <h2 className="profile-section-title">Student Reviews</h2>
              {reviews.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No reviews yet.</p>
              ) : (
                reviews.map(review => {
                  const authorName = review.studentId?.displayName ?? 'Student'
                  const authorPhoto = review.studentId?.photoURL ?? null
                  return (
                    <div key={review._id} className="profile-review">
                      <div className="profile-review-header">
                        {authorPhoto ? (
                          <img src={authorPhoto} alt={authorName} className="profile-review-avatar" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="profile-review-avatar" style={{ background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16 }}>
                            {authorName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="profile-review-author">{authorName}</div>
                          <div className="profile-review-stars">
                            {[...Array(review.rating)].map((_, i) => <span key={i} style={{ color: '#f59e0b' }}>★</span>)}
                            {[...Array(5 - review.rating)].map((_, i) => <span key={i} style={{ color: '#d1d5db' }}>★</span>)}
                            <span style={{ marginLeft: 8, color: 'var(--text-muted)', fontSize: 12 }}>
                              {new Date(review.createdAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="profile-review-text">{review.comment}</p>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="profile-sidebar">
            <div className="profile-booking-card">
              <div className="profile-booking-rate">
                {currencySymbol}{profile.hourlyRate.toLocaleString()}
                <span>/hr</span>
              </div>
              <div className="profile-card-stats">
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val">{profile.totalSessions}</span>
                  <span className="profile-card-stat-lbl">Sessions</span>
                </div>
                <div className="profile-card-stat-div" />
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val">{profile.rating > 0 ? profile.rating.toFixed(1) : '—'}</span>
                  <span className="profile-card-stat-lbl">Rating</span>
                </div>
                <div className="profile-card-stat-div" />
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val">{profile.totalReviews}</span>
                  <span className="profile-card-stat-lbl">Reviews</span>
                </div>
              </div>
              <div className="profile-book-actions">
                <button
                  className="profile-book-btn"
                  onClick={() => {
                    if (!user) { navigate('/login'); return }
                    document.getElementById('lessons')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  <HugeiconsIcon icon={Calendar01Icon} size={20} strokeWidth={2} />
                  {lessons.length > 0 ? 'Book a Session' : 'No lessons yet'}
                </button>
                {uid && uid !== user?.uid && (
                  <button
                    className="profile-chat-btn"
                    onClick={() => {
                      if (!user) { navigate('/login'); return }
                      navigate(`/messages?with=${uid}`)
                    }}
                    title="Send a message"
                  >
                    <HugeiconsIcon icon={Message01Icon} size={20} strokeWidth={2} />
                  </button>
                )}
              </div>
              <div className="profile-quick-facts">
                <div className="profile-quick-fact">
                  <span className="profile-quick-fact-label">Format</span>
                  <span className="profile-quick-fact-val" style={{ textTransform: 'capitalize' }}>
                    {profile.format === 'both' ? 'Online & In-person' : profile.format}
                  </span>
                </div>
                {profile.yearsExperience > 0 && (
                  <div className="profile-quick-fact">
                    <span className="profile-quick-fact-label">Experience</span>
                    <span className="profile-quick-fact-val">{profile.yearsExperience} yrs</span>
                  </div>
                )}
                {profile.languages.length > 0 && (
                  <div className="profile-quick-fact">
                    <span className="profile-quick-fact-label">Language</span>
                    <span className="profile-quick-fact-val">{profile.languages.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Similar Tutors */}
      {similar.length > 0 && (
        <div className="similar-tutors-section">
          <div className="similar-tutors-inner">
            <h2 className="similar-tutors-heading">More {profile.category} Tutors</h2>
            <div className="similar-tutors-grid">
              {similar.map(t => {
                const tName = t.userId?.displayName ?? 'Tutor'
                const tPhoto = t.profilePhoto ?? t.userId?.photoURL ?? null
                const tColor = BRAND
                return (
                  <Link key={t._id} to={`/tutor/${t.firebaseUid}`} className="similar-tutor-card">
                    <div className="similar-tutor-avatar-wrap">
                      {tPhoto ? (
                        <img src={tPhoto} alt={tName} className="similar-tutor-avatar" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="similar-tutor-avatar similar-tutor-avatar--initial" style={{ background: tColor }}>
                          {tName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="similar-tutor-verified">✓</span>
                    </div>
                    <div className="similar-tutor-info">
                      <div className="similar-tutor-name">{tName}</div>
                      <div className="similar-tutor-meta">{t.headline}</div>
                      <div className="similar-tutor-bottom">
                        {t.rating > 0 && (
                          <span className="similar-tutor-rating">
                            <HugeiconsIcon icon={StarIcon} size={12} style={{ verticalAlign: 'middle' }} /> {t.rating.toFixed(1)}
                          </span>
                        )}
                        <span className="similar-tutor-rate">
                          {t.currency === 'NGN' ? '₦' : '$'}{t.hourlyRate.toLocaleString()}/hr
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function LessonCard({ lesson, color, currentUid, tutorUid }: {
  lesson: TutorLesson
  color: string
  currentUid?: string
  tutorUid: string
}) {
  const isOwn = !!currentUid && currentUid === tutorUid
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'insufficient' | 'error'>('idle')
  const [errMsg, setErrMsg] = useState('')
  const navigate = useNavigate()
  const { refreshWallet } = useAuth()

  async function handleBook() {
    if (!currentUid) { navigate('/login'); return }
    setState('loading')
    try {
      await createBooking(currentUid, lesson._id)
      setState('done')
      refreshWallet()
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed'
      if (msg.startsWith('Insufficient balance')) {
        setState('insufficient')
      } else {
        setErrMsg(msg)
        setState('error')
      }
    }
  }

  const sym = lesson.currency === 'NGN' ? '₦' : lesson.currency === 'GBP' ? '£' : lesson.currency === 'EUR' ? '€' : '$'
  const formatIcon = lesson.format === 'online' ? Video01Icon : lesson.format === 'in-person' ? Location01Icon : Video01Icon
  const formatLabel = lesson.format === 'both' ? 'Online & In-person' : lesson.format

  return (
    <div className="category-card lesson-card-override" style={{ '--lesson-color': color } as React.CSSProperties}>
      {lesson.coverImage && (
        <div className="lesson-card-cover" style={{ backgroundImage: `url(${lesson.coverImage})` }} />
      )}
      <div className="category-card-body lesson-card-link" style={{ cursor: 'default' }}>
        <div className="lesson-card-top-badges">
          <span className="lesson-badge-cat" style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}>
            {lesson.subject}
          </span>
          <span className="lesson-badge-duration">{lesson.duration} min</span>
        </div>

        <div className="lesson-card-main-title">{lesson.title}</div>

        <div className="lesson-card-top-badges" style={{ marginTop: 4 }}>
          <span className="lesson-badge-duration" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <HugeiconsIcon icon={formatIcon} size={11} />
            {formatLabel}
          </span>
        </div>

        {lesson.tags.length > 0 && (
          <div className="lesson-card-tags-row">
            {lesson.tags.slice(0, 3).map(t => (
              <span key={t} className="tag tag-primary" style={{ '--cat-color': color } as React.CSSProperties}>{t}</span>
            ))}
          </div>
        )}
      </div>

      <div className="category-card-footer lesson-card-footer">
        <div className="lesson-price">
          <span className="lesson-price-num">{sym}{lesson.price.toLocaleString()}</span>
          <span className="lesson-price-unit">/session</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          {isOwn ? (
            <span className="lesson-own-badge">Your lesson</span>
          ) : state === 'done' ? (
            <span className="lesson-own-badge" style={{ color: '#16a34a', borderColor: '#bbf7d0' }}>Booked ✓</span>
          ) : state === 'insufficient' ? (
            <Link to="/fund-wallet" className="lesson-fund-btn">Fund wallet</Link>
          ) : (
            <button
              className="lesson-book-btn"
              style={{ background: color }}
              onClick={handleBook}
              disabled={state === 'loading'}
            >
              {state === 'loading' ? '…' : 'Book Session'}
            </button>
          )}
          {state === 'error' && <span style={{ fontSize: 11, color: '#dc2626' }}>{errMsg}</span>}
        </div>
      </div>
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div className="profile-page">
      <div className="profile-hero" style={{ background: 'linear-gradient(135deg, #1a0533, #2d0a5e)' }}>
        <div className="profile-hero-inner">
          <div className="profile-hero-body" style={{ marginTop: 24 }}>
            <div className="skel-on-dark" style={{ width: 108, height: 108, borderRadius: '50%', flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="skel-on-dark" style={{ height: 36, width: 260 }} />
              <div className="skel-on-dark" style={{ height: 14, width: 340 }} />
              <div style={{ display: 'flex', gap: 8 }}>
                {[80, 70, 90, 75].map((w, i) => (
                  <div key={i} className="skel-on-dark" style={{ height: 26, width: w, borderRadius: 20 }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="profile-body">
        <div className="profile-body-inner">
          <div className="profile-main">
            {[180, 100, 240].map((h, i) => (
              <div key={i} className="profile-section">
                <div className="skel" style={{ height: 18, width: '30%', marginBottom: 16 }} />
                <div className="skel" style={{ height: h, width: '100%' }} />
              </div>
            ))}
          </div>
          <aside className="profile-sidebar">
            <div className="profile-booking-card">
              <div style={{ padding: '24px 24px 20px' }}>
                <div className="skel" style={{ height: 36, width: 120 }} />
              </div>
              <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-around' }}>
                {[40, 40, 40].map((w, i) => (
                  <div key={i} className="skel" style={{ height: 36, width: w }} />
                ))}
              </div>
              <div style={{ padding: '20px 24px' }}>
                <div className="skel" style={{ height: 44, width: '100%', borderRadius: 8 }} />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
