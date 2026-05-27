import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getBookings, cancelBooking, createReview, type Booking } from '../lib/api'

const BRAND = '#A93BFF'

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export default function BookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    setLoading(true)
    getBookings(user.uid)
      .then(data => setBookings(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  async function handleCancel(bookingId: string) {
    if (!user) return
    try {
      const updated = await cancelBooking(user.uid, bookingId)
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: updated.status } : b))
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to cancel')
    }
  }

  function handleReviewed(bookingId: string) {
    setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: 'completed' as const } : b))
  }

  return (
    <div className="bookings-page">
      <div className="bookings-header">
        <div className="bookings-header-inner">
          <h1 className="bookings-title">My Bookings</h1>
          <p className="bookings-sub">Track and manage your lesson bookings.</p>
        </div>
      </div>

      <div className="bookings-body">
        {loading && (
          <div className="bookings-list">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="booking-card skel-booking-card">
                <div className="skel" style={{ height: 14, width: '30%' }} />
                <div className="skel" style={{ height: 20, width: '60%', marginTop: 6 }} />
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <div className="skel" style={{ width: 36, height: 36, borderRadius: '50%' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <div className="skel" style={{ height: 13, width: '40%' }} />
                    <div className="skel" style={{ height: 12, width: '25%' }} />
                  </div>
                  <div className="skel" style={{ height: 24, width: 80, borderRadius: 20, alignSelf: 'center' }} />
                </div>
                <div className="skel" style={{ height: 12, width: '45%', marginTop: 10 }} />
              </div>
            ))}
          </div>
        )}

        {!loading && error && <p className="bookings-empty">Failed to load bookings: {error}</p>}

        {!loading && !error && bookings.length === 0 && (
          <div className="bookings-empty-state">
            <div className="bookings-empty-icon">📚</div>
            <h2>No bookings yet</h2>
            <p>Browse lessons and book your first session.</p>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="bookings-list">
            {bookings.map(booking => (
              <BookingCard
                key={booking._id}
                booking={booking}
                uid={user?.uid ?? ''}
                onCancel={() => handleCancel(booking._id)}
                onReviewed={() => handleReviewed(booking._id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function BookingCard({ booking, uid, onCancel, onReviewed }: {
  booking: Booking
  uid: string
  onCancel: () => void
  onReviewed: () => void
}) {
  const lesson = booking.lessonId
  const tutor = booking.tutorProfileId
  const color = BRAND
  const tutorName = tutor?.userId?.displayName ?? 'Tutor'
  const tutorPhoto = tutor?.profilePhoto ?? null
  const [cancelling, setCancelling] = useState(false)
  const [showReview, setShowReview] = useState(false)

  async function handleCancel() {
    setCancelling(true)
    try { await onCancel() } finally { setCancelling(false) }
  }

  const canCancel = booking.status === 'pending' || booking.status === 'confirmed'
  const canReview = booking.status === 'confirmed'

  return (
    <div className={`booking-card booking-card--${booking.status}`}>
      <div className="booking-card-accent" style={{ background: color }} />
      <div className="booking-card-body">
        <div className="booking-card-top">
          <span className="booking-lesson-category" style={{ color }}>{lesson?.category ?? '—'}</span>
          <span className={`booking-status-badge booking-status-badge--${booking.status}`}>
            {STATUS_LABEL[booking.status]}
          </span>
        </div>

        <div className="booking-lesson-title">{lesson?.title ?? 'Lesson unavailable'}</div>

        <div className="booking-tutor-row">
          {tutorPhoto ? (
            <img src={tutorPhoto} alt={tutorName} className="booking-tutor-avatar" referrerPolicy="no-referrer" />
          ) : (
            <div className="booking-tutor-avatar booking-tutor-avatar--initial">
              {tutorName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="booking-tutor-name">{tutorName}</div>
            {tutor?.rating ? <div className="booking-tutor-rating">★ {tutor.rating.toFixed(1)}</div> : null}
          </div>
        </div>

        <div className="booking-meta-row">
          <span className="booking-price">
            {booking.currency === 'NGN' ? '₦' : '$'}{booking.totalPrice.toLocaleString()}
            <span className="booking-duration"> · {booking.duration} min</span>
          </span>
          <span className="booking-date">
            Booked {new Date(booking.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {canCancel && (
            <button className="booking-cancel-btn" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? 'Cancelling…' : 'Cancel booking'}
            </button>
          )}
          {canReview && !showReview && (
            <button className="booking-review-btn" onClick={() => setShowReview(true)}>
              Leave a review
            </button>
          )}
        </div>

        {showReview && (
          <ReviewForm
            bookingId={booking._id}
            uid={uid}
            onSubmitted={() => { setShowReview(false); onReviewed() }}
            onCancel={() => setShowReview(false)}
          />
        )}
      </div>
    </div>
  )
}

function ReviewForm({ bookingId, uid, onSubmitted, onCancel }: {
  bookingId: string
  uid: string
  onSubmitted: () => void
  onCancel: () => void
}) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (rating === 0) { setError('Please select a rating.'); return }
    setSubmitting(true)
    setError('')
    try {
      await createReview(uid, bookingId, rating, comment)
      onSubmitted()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit')
      setSubmitting(false)
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <p className="review-form-label">Rate your session</p>
      <div className="review-stars-input">
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            type="button"
            className={`review-star-btn${n <= (hovered || rating) ? ' active' : ''}`}
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => setRating(n)}
          >★</button>
        ))}
      </div>
      <textarea
        className="review-comment"
        placeholder="Share your experience (optional)"
        value={comment}
        onChange={e => setComment(e.target.value)}
        rows={3}
        maxLength={1000}
      />
      {error && <p className="review-error">{error}</p>}
      <div className="review-form-actions">
        <button type="button" className="review-cancel-btn" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button type="submit" className="review-submit-btn" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit review'}
        </button>
      </div>
    </form>
  )
}
