import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getTutorProfile, getTutorLessons, getTutorStudents, getTutorBookings, completeBooking, type TutorProfile, type TutorLesson, type TutorStudent, type TutorBooking } from '../lib/api'
const BRAND = '#A93BFF'
import CreateLessonModal from '../components/CreateLessonModal'

export default function TutorDashboardPage() {
  const { user, dbUser, walletBalance } = useAuth()
  const [profile, setProfile] = useState<TutorProfile | null>(null)
  const [lessons, setLessons] = useState<TutorLesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [students, setStudents] = useState<TutorStudent[]>([])
  const [bookings, setBookings] = useState<TutorBooking[]>([])

  const displayName = user?.displayName ?? dbUser?.displayName ?? user?.email?.split('@')[0] ?? 'Tutor'
  const firstName = displayName.split(' ')[0]

  useEffect(() => {
    if (!user) return
    setLoading(true)
    Promise.all([
      getTutorProfile(user.uid),
      getTutorLessons(user.uid),
      getTutorStudents(user.uid),
      getTutorBookings(user.uid),
    ])
      .then(([p, l, s, b]) => { setProfile(p); setLessons(l); setStudents(s); setBookings(b) })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  if (error) return <div className="tutor-dash-loading">Failed to load: {error}</div>

  const activeLessons = lessons.filter(l => l.status === 'active')
  const draftLessons = lessons.filter(l => l.status === 'draft')

  const avgRate = lessons.length
    ? Math.round(lessons.reduce((sum, l) => sum + l.price, 0) / lessons.length)
    : null

  return (
    <div className="tutor-dash">
      {/* Header */}
      <div className="tutor-dash-header">
        <div className="tutor-dash-header-inner">
          <div className="tutor-dash-welcome">
            <div className="tutor-dash-avatar">
              {loading ? (
                <div className="skel" style={{ width: 52, height: 52, borderRadius: '50%' }} />
              ) : user?.photoURL ? (
                <img src={user.photoURL} alt={displayName} referrerPolicy="no-referrer" />
              ) : (
                <span>{firstName.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {loading ? (
                <>
                  <div className="skel" style={{ height: 22, width: 200 }} />
                  <div className="skel" style={{ height: 14, width: 150 }} />
                </>
              ) : (
                <>
                  <h1 className="tutor-dash-title">Welcome back, {firstName}</h1>
                  {profile && <p className="tutor-dash-headline">{profile.headline}</p>}
                </>
              )}
            </div>
          </div>
          <div className="tutor-dash-header-actions">
            <Link to="/become-tutor" className="tutor-dash-action-btn tutor-dash-action-btn--ghost">
              Edit Profile
            </Link>
            <button className="tutor-dash-action-btn" onClick={() => setShowCreateModal(true)} disabled={loading}>+ New Lesson</button>
          </div>
        </div>
      </div>

      <div className="tutor-dash-body">
        {/* Stats row */}
        <div className="tutor-dash-stats">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="category-card profile-stat-card">
                <div className="skel" style={{ height: 30, width: '50%', marginBottom: 8 }} />
                <div className="skel" style={{ height: 13, width: '70%' }} />
              </div>
            ))
          ) : (
            <>
              <div className="category-card profile-stat-card">
                <div className="tutor-stat-num">{profile?.totalSessions ?? 0}</div>
                <div className="tutor-stat-label">Total Sessions</div>
              </div>
              <div className="category-card profile-stat-card">
                <div className="tutor-stat-num">
                  {profile?.rating ? profile.rating.toFixed(1) : '—'}
                </div>
                <div className="tutor-stat-label">Avg Rating</div>
              </div>
              <div className="category-card profile-stat-card">
                <div className="tutor-stat-num">{profile?.totalReviews ?? 0}</div>
                <div className="tutor-stat-label">Reviews</div>
              </div>
              <div className="category-card profile-stat-card profile-stat-highlight">
                <div className="tutor-stat-num">₦{walletBalance.toLocaleString()}</div>
                <div className="tutor-stat-label">Wallet Balance</div>
              </div>
            </>
          )}
        </div>

        {/* Profile + Lessons side by side */}
        <div className="tutor-dash-main-grid">
          {/* Left: Your Profile */}
          {(loading || profile) && (
            <div className="category-card profile-detail-card">
              <div className="profile-detail-card-inner">
                <h2 className="tutor-dash-section-title">Your Profile</h2>
                <div className="tutor-profile-summary profile-summary-flat">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="skel-profile-row">
                        <div className="skel" style={{ height: 13, width: '30%' }} />
                        <div className="skel" style={{ height: 13, width: '45%' }} />
                      </div>
                    ))
                  ) : profile && (
                    <>
                      <div className="tutor-profile-summary-row">
                        <span className="tutor-profile-label">Category</span>
                        <span className="tutor-profile-value">{profile.category}</span>
                      </div>
                      <div className="tutor-profile-summary-row">
                        <span className="tutor-profile-label">Subjects</span>
                        <span className="tutor-profile-value">{profile.subjects.join(', ')}</span>
                      </div>
                      <div className="tutor-profile-summary-row">
                        <span className="tutor-profile-label">Avg. Rate</span>
                        <span className="tutor-profile-value">
                          {avgRate !== null
                            ? `${profile.currency === 'NGN' ? '₦' : '$'}${avgRate.toLocaleString()} / lesson`
                            : '—'}
                        </span>
                      </div>
                      <div className="tutor-profile-summary-row">
                        <span className="tutor-profile-label">Format</span>
                        <span className="tutor-profile-value" style={{ textTransform: 'capitalize' }}>{profile.format}</span>
                      </div>
                      <div className="tutor-profile-summary-row">
                        <span className="tutor-profile-label">Status</span>
                        <span className={`tutor-status-badge tutor-status-badge--${profile.status}`}>
                          {profile.status}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Right: Your Lessons */}
          <div className="tutor-dash-section">
            <div className="tutor-dash-section-header">
              <h2 className="tutor-dash-section-title">Your Lessons</h2>
              {!loading && (
                <span className="tutor-lessons-count">
                  {activeLessons.length} active · {draftLessons.length} draft
                </span>
              )}
            </div>

            {loading ? (
              <div className="tutor-lessons-grid">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="skel-tutor-lesson-card">
                    <div className="skel" style={{ height: 4 }} />
                    <div className="skel-tutor-lesson-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div className="skel" style={{ height: 12, width: '35%' }} />
                        <div className="skel" style={{ height: 20, width: 50, borderRadius: 20 }} />
                      </div>
                      <div className="skel" style={{ height: 18, width: '75%' }} />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <div className="skel" style={{ height: 22, width: 52, borderRadius: 20 }} />
                        <div className="skel" style={{ height: 22, width: 44, borderRadius: 20 }} />
                      </div>
                    </div>
                    <div className="skel-tutor-lesson-footer">
                      <div className="skel" style={{ height: 14, width: 80 }} />
                      <div className="skel" style={{ height: 12, width: 70 }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : lessons.length === 0 ? (
              <div className="tutor-dash-empty">
                <p>No lessons yet.</p>
                <p className="tutor-dash-empty-sub">Create your first lesson to start getting bookings.</p>
                <button className="tutor-dash-action-btn" style={{ marginTop: 16 }} onClick={() => setShowCreateModal(true)}>+ Create Lesson</button>
              </div>
            ) : (
              <div className="tutor-lessons-grid">
                {lessons.map(lesson => (
                  <TutorLessonCard key={lesson._id} lesson={lesson} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Bookings */}
        <div className="tutor-dash-section" style={{ marginTop: 24 }}>
          <div className="tutor-dash-section-header">
            <h2 className="tutor-dash-section-title">Bookings</h2>
            {!loading && (
              <span className="tutor-lessons-count">
                {bookings.filter(b => b.status === 'confirmed').length} upcoming
              </span>
            )}
          </div>

          {loading ? (
            <div className="tutor-students-list">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="tutor-student-row">
                  <div className="skel" style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="skel" style={{ height: 14, width: '40%' }} />
                    <div className="skel" style={{ height: 12, width: '25%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="tutor-dash-empty">
              <p>No bookings yet.</p>
              <p className="tutor-dash-empty-sub">Bookings from students will appear here.</p>
            </div>
          ) : (
            <div className="tutor-students-list">
              {bookings.map(b => (
                <TutorBookingRow
                  key={b._id}
                  booking={b}
                  onComplete={async () => {
                    if (!user) return
                    const updated = await completeBooking(user.uid, b._id)
                    setBookings(prev => prev.map(x => x._id === updated._id ? { ...x, status: updated.status } : x))
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* My Students */}
        <div className="tutor-dash-section" style={{ marginTop: 24 }}>
          <div className="tutor-dash-section-header">
            <h2 className="tutor-dash-section-title">My Students</h2>
            {!loading && (
              <span className="tutor-lessons-count">
                {students.length} student{students.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {loading ? (
            <div className="tutor-students-list">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="tutor-student-row">
                  <div className="skel" style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="skel" style={{ height: 14, width: '40%' }} />
                    <div className="skel" style={{ height: 12, width: '25%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : students.length === 0 ? (
            <div className="tutor-dash-empty">
              <p>No students yet.</p>
              <p className="tutor-dash-empty-sub">Students will appear here once they book your lessons.</p>
            </div>
          ) : (
            <div className="tutor-students-list">
              {students.map(s => (
                <Link key={s.studentId} to={`/messages?with=${s.firebaseUid ?? s.studentId}`} className="tutor-student-row" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="tutor-student-avatar">
                    {s.photoURL
                      ? <img src={s.photoURL} alt={s.displayName ?? 'Student'} referrerPolicy="no-referrer" />
                      : <span>{(s.displayName ?? '?').charAt(0).toUpperCase()}</span>
                    }
                  </div>
                  <div className="tutor-student-info">
                    <span className="tutor-student-name">{s.displayName ?? 'Unknown Student'}</span>
                    <span className="tutor-student-meta">
                      {s.totalSessions} session{s.totalSessions !== 1 ? 's' : ''} · last {new Date(s.lastBookingAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`tutor-student-badge${s.isActive ? ' tutor-student-badge--active' : ''}`}>
                    {s.isActive ? 'Active' : 'Past'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCreateModal && user && profile && (
        <CreateLessonModal
          uid={user.uid}
          tutorCurrency={profile.currency}
          onClose={() => setShowCreateModal(false)}
          onCreated={lesson => {
            setLessons(prev => [lesson, ...prev])
            setShowCreateModal(false)
          }}
        />
      )}
    </div>
  )
}

function TutorBookingRow({ booking, onComplete }: { booking: TutorBooking; onComplete: () => Promise<void> }) {
  const [loading, setLoading] = useState(false)
  const student = booking.studentId
  const lesson = booking.lessonId
  const isCompleted = booking.status === 'completed'

  return (
    <div className="tutor-student-row" style={{ alignItems: 'flex-start' }}>
      <div className="tutor-student-avatar" style={{ flexShrink: 0 }}>
        {student?.photoURL
          ? <img src={student.photoURL} alt={student.displayName ?? 'Student'} referrerPolicy="no-referrer" />
          : <span>{(student?.displayName ?? '?').charAt(0).toUpperCase()}</span>
        }
      </div>
      <div className="tutor-student-info" style={{ flex: 1 }}>
        <span className="tutor-student-name">{student?.displayName ?? 'Unknown Student'}</span>
        <span className="tutor-student-meta">
          {lesson?.title ?? 'Lesson'} · {new Date(booking.scheduledAt).toLocaleDateString()} · {booking.currency === 'NGN' ? '₦' : '$'}{booking.totalPrice.toLocaleString()}
        </span>
      </div>
      {isCompleted ? (
        <span className="tutor-student-badge tutor-student-badge--active">Completed</span>
      ) : (
        <button
          className="tutor-dash-action-btn"
          style={{ fontSize: 12, padding: '6px 12px', flexShrink: 0 }}
          disabled={loading}
          onClick={async () => {
            setLoading(true)
            try { await onComplete() } finally { setLoading(false) }
          }}
        >
          {loading ? '...' : 'Mark Complete'}
        </button>
      )}
    </div>
  )
}

function TutorLessonCard({ lesson }: { lesson: TutorLesson }) {
  const color = BRAND

  return (
    <div className="category-card">
      <div className="category-card-accent" style={{ background: color }} />
      <div className="category-card-body">
        <div className="tutor-lesson-card-top">
          <span className="tutor-lesson-category" style={{ color }}>{lesson.category}</span>
          <span className={`tutor-lesson-status tutor-lesson-status--${lesson.status}`}>
            {lesson.status}
          </span>
        </div>
        <div className="tutor-lesson-title">{lesson.title}</div>
        <div className="tutor-lesson-tags" style={{ marginTop: 'auto', paddingTop: 10 }}>
          {lesson.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag tag-primary" style={{ '--cat-color': color } as React.CSSProperties}>
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="category-card-footer lesson-card-footer">
        <div className="tutor-lesson-price">
          <span className="tutor-lesson-price-num">
            {lesson.currency === 'NGN' ? '₦' : '$'}{lesson.price.toLocaleString()}
          </span>
          <span className="tutor-lesson-price-unit"> / {lesson.duration} min</span>
        </div>
        <span className="tutor-lesson-bookings">{lesson.totalBookings} bookings</span>
      </div>
    </div>
  )
}
