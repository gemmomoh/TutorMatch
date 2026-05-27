import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Message } from '../lib/api'

const BRAND = '#A93BFF'

interface BookingOfferCardProps {
  message: Message
  isMine: boolean
  onAccept: (messageId: string) => Promise<void>
  onDecline: (messageId: string) => Promise<void>
  onCancel: (messageId: string) => Promise<void>
}

export default function BookingOfferCard({ message, isMine, onAccept, onDecline, onCancel }: BookingOfferCardProps) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState<'accept' | 'decline' | 'cancel' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const od = message.offerData!
  const isPending = od.status === 'pending'
  const currencySymbol = od.currency === 'NGN' ? '₦' : '$'
  const scheduledDate = new Date(od.scheduledAt).toLocaleString([], {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

  async function handle(action: 'accept' | 'decline' | 'cancel') {
    setLoading(action)
    setError(null)
    try {
      if (action === 'accept') await onAccept(message._id)
      else if (action === 'decline') await onDecline(message._id)
      else await onCancel(message._id)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className={`offer-card${isMine ? ' offer-card--mine' : ''}`}>
      <div className="offer-card-header" style={{ background: BRAND }}>
        <span className="offer-card-label">📦 Custom Session Offer</span>
        <span className={`offer-card-status-badge offer-card-status-badge--${od.status}`}>
          {od.status}
        </span>
      </div>

      <div className="offer-card-body">
        <p className="offer-card-title">{od.title}</p>
        {od.description && <p className="offer-card-desc">{od.description}</p>}
        <div className="offer-card-meta">
          <span className="offer-card-price">{currencySymbol}{od.price.toLocaleString()}</span>
          <span className="offer-card-dot">·</span>
          <span className="offer-card-duration">{od.duration} min</span>
        </div>
        <div className="offer-card-date">📅 {scheduledDate}</div>
      </div>

      {error && <div className="offer-card-error">{error}</div>}

      <div className="offer-card-actions">
        {isPending && !isMine && (
          <>
            <button
              className="offer-card-btn offer-card-btn--accept"
              style={{ background: BRAND }}
              disabled={loading !== null}
              onClick={() => handle('accept')}
            >
              {loading === 'accept' ? '…' : `Accept — Pay ${currencySymbol}${od.price.toLocaleString()}`}
            </button>
            <button
              className="offer-card-btn offer-card-btn--ghost"
              disabled={loading !== null}
              onClick={() => handle('decline')}
            >
              {loading === 'decline' ? '…' : 'Decline'}
            </button>
          </>
        )}

        {isPending && isMine && (
          <button
            className="offer-card-btn offer-card-btn--ghost offer-card-btn--danger"
            disabled={loading !== null}
            onClick={() => handle('cancel')}
          >
            {loading === 'cancel' ? '…' : 'Cancel Offer'}
          </button>
        )}

        {od.status === 'accepted' && (
          <button
            className="offer-card-btn offer-card-btn--view"
            onClick={() => navigate('/bookings')}
          >
            ✓ Accepted · View Booking →
          </button>
        )}

        {od.status === 'declined' && (
          <span className="offer-card-resolved">Offer declined</span>
        )}

        {od.status === 'cancelled' && (
          <span className="offer-card-resolved">Offer was cancelled</span>
        )}
      </div>
    </div>
  )
}
