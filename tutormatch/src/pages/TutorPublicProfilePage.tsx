import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getTutorProfile, getTutorLessons, getTutors, createBooking, type TutorProfile, type TutorLesson, type TutorListItem } from '../lib/api'
import { HugeiconsIcon } from '@hugeicons/react'
import { StarIcon, Tick01Icon, Calendar01Icon } from '@hugeicons/core-free-icons'

const BRAND = '#A93BFF'

export default function TutorPublicProfilePage() {
  const { uid } = useParams<{ uid: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [profile, setProfile] = useState<TutorProfile | null>(null)
  const [lessons, setLessons] = useState<TutorLesson[]>([])
  const [similar, setSimilar] = useState<TutorListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!uid) return
    setLoading(true)
    setNotFound(false)
    getTutorProfile(uid)
      .then(async p => {
        setProfile(p)
        const [ls, sim] = await Promise.all([
          getTutorLessons(uid),
          getTutors(p.category),
        ])
        setLessons(ls.filter(l => l.status === 'active'))
        setSimilar(sim.filter(t => t.firebaseUid !== uid).slice(0, 4))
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
                {profile.rating > 0 && (
                  <div className="profile-rating-badge">
                    <HugeiconsIcon icon={StarIcon} size={13} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                    {profile.rating.toFixed(1)} ({profile.totalReviews})
                  </div>
                )}
              </div>
              <div className="profile-meta">{profile.headline}</div>
              <div className="profile-tags">
                {profile.subjects.slice(0, 5).map(s => (
                  <span key={s} className="profile-tag">{s}</span>
                ))}
              </div>
              <div className="profile-stats-row">
                <div className="profile-stat">
                  <span className="profile-stat-val">{profile.totalSessions}</span>
                  <span className="profile-stat-lbl">Sessions</span>
                </div>
                {profile.yearsExperience > 0 && (
                  <>
                    <div className="profile-stat-div" />
                    <div className="profile-stat">
                      <span className="profile-stat-val">{profile.yearsExperience} yrs</span>
                      <span className="profile-stat-lbl">Experience</span>
                    </div>
                  </>
                )}
                <div className="profile-stat-div" />
                <div className="profile-stat">
                  <span className="profile-stat-val">{profile.format}</span>
                  <span className="profile-stat-lbl">Format</span>
                </div>
                {profile.languages.length > 0 && (
                  <>
                    <div className="profile-stat-div" />
                    <div className="profile-stat">
                      <span className="profile-stat-val">{profile.languages[0]}</span>
                      <span className="profile-stat-lbl">Language</span>
                    </div>
                  </>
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
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {lessons.map(lesson => (
                    <LessonRow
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
              <div className="profile-booking-perks">
                <div className="profile-perk">
                  <HugeiconsIcon icon={Tick01Icon} size={14} strokeWidth={2.5} />
                  {profile.format === 'online' ? 'Online sessions' : profile.format === 'in-person' ? 'In-person sessions' : 'Online & in-person'}
                </div>
                {profile.totalSessions > 0 && (
                  <div className="profile-perk">
                    <HugeiconsIcon icon={Tick01Icon} size={14} strokeWidth={2.5} />
                    {profile.totalSessions} sessions completed
                  </div>
                )}
                {profile.yearsExperience > 0 && (
                  <div className="profile-perk">
                    <HugeiconsIcon icon={Tick01Icon} size={14} strokeWidth={2.5} />
                    {profile.yearsExperience} years experience
                  </div>
                )}
                <div className="profile-perk">
                  <HugeiconsIcon icon={Tick01Icon} size={14} strokeWidth={2.5} />
                  {profile.languages.join(', ')}
                </div>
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

function LessonRow({ lesson, color, currentUid, tutorUid }: {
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

  return (
    <div className="profile-lesson-row" style={{ '--lesson-color': color } as React.CSSProperties}>
      <div className="profile-lesson-info">
        <div className="profile-lesson-title">{lesson.title}</div>
        <div className="profile-lesson-meta">
          {lesson.subject} · {lesson.duration} min · <span style={{ textTransform: 'capitalize' }}>{lesson.format}</span>
        </div>
        {lesson.tags.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
            {lesson.tags.slice(0, 4).map(t => (
              <span key={t} className="profile-expertise-tag" style={{ '--tag-color': color, fontSize: 11, padding: '2px 10px' } as React.CSSProperties}>{t}</span>
            ))}
          </div>
        )}
      </div>
      <div className="profile-lesson-right">
        <div className="profile-lesson-price">{sym}{lesson.price.toLocaleString()}</div>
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
            {state === 'loading' ? '…' : 'Book'}
          </button>
        )}
        {state === 'error' && <span style={{ fontSize: 11, color: '#dc2626' }}>{errMsg}</span>}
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
