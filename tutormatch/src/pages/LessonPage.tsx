import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getLesson, getBookings, createBooking, type DbLessonDetail } from '../lib/api'
import { HugeiconsIcon } from '@hugeicons/react'
import { Calendar01Icon, Video01Icon, Location01Icon, Clock01Icon } from '@hugeicons/core-free-icons'

const BRAND = '#A93BFF'

export default function LessonPage() {
  const { id } = useParams<{ id: string }>()
  const { user, refreshWallet } = useAuth()
  const navigate = useNavigate()

  const [lesson, setLesson] = useState<DbLessonDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [priorBookingStatus, setPriorBookingStatus] = useState<string | null>(null)
  const [booking, setBooking] = useState<'idle' | 'loading' | 'done' | 'insufficient' | 'error'>('idle')
  const [bookError, setBookError] = useState('')

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getLesson(id)
      .then(l => setLesson(l))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!user || !id) return
    getBookings(user.uid).then(bookings => {
      const relevant = bookings.filter(b => b.status !== 'cancelled' && b.lessonId?._id === id)
      const active = relevant.find(b => b.status === 'pending' || b.status === 'confirmed')
      const match = active ?? relevant.find(b => b.status === 'completed')
      if (match) {
        setPriorBookingStatus(match.status)
        if (match.status !== 'completed') setBooking('done')
      }
    }).catch(() => {})
  }, [user, id])

  async function handleBook() {
    if (!user || !lesson) { navigate('/login'); return }
    setBooking('loading')
    setBookError('')
    try {
      await createBooking(user.uid, lesson._id)
      setBooking('done')
      refreshWallet?.()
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

  if (loading) return <LessonSkeleton />

  if (notFound || !lesson) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 24px' }}>
        <p style={{ fontSize: 48, marginBottom: 16 }}>🔍</p>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Lesson not found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>This lesson doesn't exist or is no longer available.</p>
        <Link to="/" className="btn-primary">Back to Home</Link>
      </div>
    )
  }

  const tutorName = lesson.tutorId?.userId?.displayName ?? 'Tutor'
  const tutorPhoto = lesson.tutorId?.profilePhoto ?? null
  const tutorUid = lesson.tutorFirebaseUid
  const rating = lesson.tutorId?.rating ?? 0
  const totalReviews = lesson.tutorId?.totalReviews ?? 0
  const isOwn = !!user && lesson.tutorFirebaseUid === user.uid

  const formatLabel = lesson.format === 'online' ? 'Online' : lesson.format === 'in-person' ? 'In-person' : 'Online & In-person'
  const formatIcon = lesson.format === 'in-person' ? Location01Icon : Video01Icon

  const currencySymbol = lesson.currency === 'NGN' ? '₦' : lesson.currency === 'GBP' ? '£' : lesson.currency === 'EUR' ? '€' : '$'

  return (
    <div className="profile-page" style={{ '--cat-color': BRAND } as React.CSSProperties}>
      {/* Hero */}
      <div className="profile-hero">
        {lesson.coverImage && (
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 'inherit',
            backgroundImage: `url(${lesson.coverImage})`,
            backgroundSize: 'cover', backgroundPosition: 'center',
            opacity: 0.18, pointerEvents: 'none'
          }} />
        )}
        <div className="profile-hero-inner" style={{ position: 'relative' }}>
          <nav className="cat-breadcrumb">
            <Link to="/" className="cat-breadcrumb-home">Home</Link>
            <span className="cat-breadcrumb-sep">›</span>
            <Link to={`/subjects/${lesson.category.toLowerCase().replace(/ /g, '-')}`} className="cat-breadcrumb-home">{lesson.category}</Link>
            <span className="cat-breadcrumb-sep">›</span>
            <Link to={`/tutor/${tutorUid}`} className="cat-breadcrumb-home">{tutorName}</Link>
            <span className="cat-breadcrumb-sep">›</span>
            <span className="cat-breadcrumb-current">{lesson.title}</span>
          </nav>

          <div style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <span className="lesson-badge-cat" style={{ color: '#fff', background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 20, padding: '4px 12px', fontSize: 12, fontWeight: 600 }}>
                {lesson.category}
              </span>
              <span className="lesson-badge-duration" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <HugeiconsIcon icon={Clock01Icon} size={11} />
                {lesson.duration} min
              </span>
              <span className="lesson-badge-duration" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <HugeiconsIcon icon={formatIcon} size={11} />
                {formatLabel}
              </span>
            </div>

            <h1 style={{ fontSize: 34, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1.15, marginBottom: 10, maxWidth: 680 }}>
              {lesson.title}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <Link to={`/tutor/${tutorUid}`} style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none' }}>
                {tutorPhoto ? (
                  <img src={tutorPhoto} alt={tutorName} style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }} referrerPolicy="no-referrer" />
                ) : (
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#fff', fontSize: 13 }}>
                    {tutorName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: 600 }}>{tutorName}</span>
              </Link>
              {rating > 0 && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
                  <span style={{ color: '#fbbf24' }}>★</span>
                  <span style={{ color: '#fff', fontWeight: 700 }}>{rating.toFixed(1)}</span>
                  <span>({totalReviews})</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="profile-body">
        <div className="profile-body-inner">
          {/* Main */}
          <div className="profile-main">
            {lesson.description && (
              <div className="profile-section">
                <h2 className="profile-section-title">About this lesson</h2>
                <p className="profile-bio" style={{ whiteSpace: 'pre-wrap' }}>{lesson.description}</p>
              </div>
            )}

            {lesson.tags.length > 0 && (
              <div className="profile-section">
                <h2 className="profile-section-title">Topics covered</h2>
                <div className="profile-expertise-tags">
                  {lesson.tags.map(tag => (
                    <span key={tag} className="profile-expertise-tag" style={{ '--tag-color': BRAND } as React.CSSProperties}>{tag}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Tutor card */}
            <div className="profile-section">
              <h2 className="profile-section-title">Your tutor</h2>
              <Link to={`/tutor/${tutorUid}`} className="lesson-page-tutor-link">
                {tutorPhoto ? (
                  <img src={tutorPhoto} alt={tutorName} className="lesson-page-tutor-avatar" referrerPolicy="no-referrer" />
                ) : (
                  <div className="lesson-page-tutor-avatar lesson-page-tutor-avatar--initial" style={{ background: BRAND }}>
                    {tutorName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="lesson-page-tutor-name">{tutorName}</div>
                  {lesson.tutorId?.headline && (
                    <div className="lesson-page-tutor-headline">{lesson.tutorId.headline}</div>
                  )}
                  {rating > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 4, fontSize: 13, color: 'var(--text-muted)' }}>
                      {[...Array(5)].map((_, i) => (
                        <span key={i} style={{ color: i < Math.round(rating) ? '#fbbf24' : 'var(--border)', fontSize: 12 }}>★</span>
                      ))}
                      <span style={{ fontWeight: 700, color: 'var(--text-heading)', marginLeft: 4 }}>{rating.toFixed(1)}</span>
                      <span>({totalReviews} review{totalReviews !== 1 ? 's' : ''})</span>
                    </div>
                  )}
                </div>
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="profile-sidebar">
            <div className="profile-booking-card">
              <div className="profile-booking-rate">
                {currencySymbol}{lesson.price.toLocaleString()}
                <span>/session</span>
              </div>

              <div className="profile-card-stats">
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val">{lesson.duration}m</span>
                  <span className="profile-card-stat-lbl">Duration</span>
                </div>
                <div className="profile-card-stat-div" />
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val">{lesson.totalBookings ?? 0}</span>
                  <span className="profile-card-stat-lbl">Bookings</span>
                </div>
                <div className="profile-card-stat-div" />
                <div className="profile-card-stat">
                  <span className="profile-card-stat-val" style={{ textTransform: 'capitalize', fontSize: 12 }}>
                    {lesson.format === 'both' ? 'Both' : lesson.format}
                  </span>
                  <span className="profile-card-stat-lbl">Format</span>
                </div>
              </div>

              {!user ? (
                <button className="profile-book-btn" onClick={() => navigate('/login')}>
                  <HugeiconsIcon icon={Calendar01Icon} size={20} strokeWidth={2} />
                  Sign in to book
                </button>
              ) : isOwn ? (
                <div className="profile-book-btn" style={{ background: 'var(--surface)', color: 'var(--text-muted)', border: '1.5px solid var(--border)', cursor: 'default', justifyContent: 'center' }}>
                  Your lesson
                </div>
              ) : booking === 'done' ? (
                <div className="profile-book-btn" style={{ background: '#f0fdf4', color: '#16a34a', border: '1.5px solid #bbf7d0', cursor: 'default', justifyContent: 'center' }}>
                  Booked ✓
                </div>
              ) : booking === 'insufficient' ? (
                <Link to="/fund-wallet" className="profile-book-btn" style={{ background: '#fef9c3', color: '#854d0e', border: '1.5px solid #fde68a', justifyContent: 'center', textDecoration: 'none' }}>
                  Fund wallet to book
                </Link>
              ) : (
                <button
                  className="profile-book-btn"
                  onClick={handleBook}
                  disabled={booking === 'loading'}
                >
                  <HugeiconsIcon icon={Calendar01Icon} size={20} strokeWidth={2} />
                  {booking === 'loading' ? 'Booking…' : priorBookingStatus === 'completed' ? 'Book again' : 'Book this lesson'}
                </button>
              )}
              {booking === 'error' && (
                <p style={{ fontSize: 12, color: '#dc2626', marginTop: 8, textAlign: 'center' }}>{bookError}</p>
              )}

              <div className="profile-quick-facts">
                <div className="profile-quick-fact">
                  <span className="profile-quick-fact-label">Subject</span>
                  <span className="profile-quick-fact-val">{lesson.subject}</span>
                </div>
                <div className="profile-quick-fact">
                  <span className="profile-quick-fact-label">Category</span>
                  <span className="profile-quick-fact-val">{lesson.category}</span>
                </div>
              </div>

              {!isOwn && user && (
                <Link
                  to={`/messages?with=${tutorUid}&lessonId=${lesson._id}`}
                  className="lesson-page-msg-btn"
                >
                  💬 Message tutor
                </Link>
              )}

              <Link to={`/tutor/${tutorUid}`} className="lesson-page-view-tutor">
                View tutor profile →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function LessonSkeleton() {
  return (
    <div className="profile-page">
      <div className="profile-hero" style={{ background: 'linear-gradient(135deg, #1a0533, #2d0a5e)' }}>
        <div className="profile-hero-inner">
          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="skel-on-dark" style={{ height: 16, width: 200 }} />
            <div className="skel-on-dark" style={{ height: 36, width: 400 }} />
            <div className="skel-on-dark" style={{ height: 14, width: 160 }} />
          </div>
        </div>
      </div>
      <div className="profile-body">
        <div className="profile-body-inner">
          <div className="profile-main">
            {[160, 80].map((h, i) => (
              <div key={i} className="profile-section">
                <div className="skel" style={{ height: 18, width: '30%', marginBottom: 16 }} />
                <div className="skel" style={{ height: h, width: '100%' }} />
              </div>
            ))}
          </div>
          <aside className="profile-sidebar">
            <div className="profile-booking-card">
              <div style={{ padding: '4px 0 20px' }}>
                <div className="skel" style={{ height: 36, width: 120 }} />
              </div>
              <div className="skel" style={{ height: 44, width: '100%', borderRadius: 8 }} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
