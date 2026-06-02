import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  getConversations,
  getMessageThread,
  sendMessage,
  markThreadRead,
  getMessageUserInfo,
  sendOffer,
  acceptOffer,
  declineOffer,
  cancelOffer,
  getTutorLessons,
  getLesson,
  getBookingsBetween,
  type Conversation,
  type Message,
  type TutorLesson,
  type DbLessonDetail,
  type Booking,
} from '../lib/api'
import BookingOfferCard from '../components/BookingOfferCard'

const BRAND = '#A93BFF'

export default function MessagesPage() {
  const { user, dbUser, refreshWallet } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const withUid = searchParams.get('with')
  const lessonIdParam = searchParams.get('lessonId')

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [contextLesson, setContextLesson] = useState<DbLessonDetail | null>(null)
  const [selectedUid, setSelectedUid] = useState<string | null>(withUid)
  const [thread, setThread] = useState<Message[]>([])
  const [partnerName, setPartnerName] = useState('')
  const [partnerPhoto, setPartnerPhoto] = useState<string | null>(null)
  const [partnerRole, setPartnerRole] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingThread, setLoadingThread] = useState(false)
  const threadEndRef = useRef<HTMLDivElement>(null)

  // Offer modal state
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [tutorLessons, setTutorLessons] = useState<TutorLesson[]>([])
  const [offerForm, setOfferForm] = useState({
    lessonId: '',
    title: '',
    description: '',
    price: '',
    currency: 'NGN',
    duration: '',
    scheduledAt: '',
  })
  const [sendingOffer, setSendingOffer] = useState(false)
  const [offerError, setOfferError] = useState<string | null>(null)

  const isTutor = dbUser?.activeRole === 'tutor'

  const [activeBooking, setActiveBooking] = useState<Booking | null>(null)

  // Load conversations
  useEffect(() => {
    if (!user) return
    getConversations(user.uid).then(setConversations).catch(() => {})
  }, [user])

  // If ?with= uid is not yet in conversations, pre-load their info
  useEffect(() => {
    if (!withUid || !user) return
    setSelectedUid(withUid)
    const existing = conversations.find(c => c._id === withUid)
    if (existing) {
      setPartnerName(existing.partnerInfo?.displayName ?? 'Tutor')
      setPartnerPhoto(existing.partnerInfo?.photoURL ?? null)
      setPartnerRole(existing.partnerInfo?.role ?? null)
    } else {
      getMessageUserInfo(withUid)
        .then(info => {
          setPartnerName(info.displayName ?? 'Tutor')
          setPartnerPhoto(info.photoURL ?? null)
          setPartnerRole(info.role ?? null)
        })
        .catch(() => setPartnerName('Tutor'))
    }
  }, [withUid, user, conversations.length])

  // Fetch lesson context when lessonId param is present
  useEffect(() => {
    if (!lessonIdParam) { setContextLesson(null); return }
    getLesson(lessonIdParam).then(setContextLesson).catch(() => setContextLesson(null))
  }, [lessonIdParam])

  // Fetch active booking between the two users when conversation changes
  useEffect(() => {
    if (!user || !selectedUid) { setActiveBooking(null); return }
    getBookingsBetween(user.uid, selectedUid)
      .then(bookings => setActiveBooking(bookings[0] ?? null))
      .catch(() => setActiveBooking(null))
  }, [selectedUid, user])

  // Load thread when selectedUid changes
  useEffect(() => {
    if (!user || !selectedUid) return
    setLoadingThread(true)
    getMessageThread(user.uid, selectedUid)
      .then(msgs => { setThread(msgs); markThreadRead(user.uid, selectedUid).catch(() => {}) })
      .catch(() => {})
      .finally(() => setLoadingThread(false))

    const conv = conversations.find(c => c._id === selectedUid)
    if (conv?.partnerInfo) {
      setPartnerName(conv.partnerInfo.displayName ?? 'Tutor')
      setPartnerPhoto(conv.partnerInfo.photoURL ?? null)
      setPartnerRole(conv.partnerInfo.role ?? null)
    }
  }, [selectedUid, user])

  // Scroll to bottom when thread updates
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [thread])

  // Load tutor's lessons when offer modal opens
  useEffect(() => {
    if (!showOfferModal || !user || !isTutor) return
    getTutorLessons(user.uid)
      .then(lessons => {
        const active = lessons.filter(l => l.status === 'active')
        setTutorLessons(active)
        if (active.length > 0) {
          const l = active[0]
          setOfferForm(f => ({
            ...f,
            lessonId: l._id,
            title: l.title,
            price: String(l.price),
            currency: l.currency,
            duration: String(l.duration),
          }))
        }
      })
      .catch(() => {})
  }, [showOfferModal, user, isTutor])

  function selectConversation(conv: Conversation) {
    setSelectedUid(conv._id)
    setPartnerName(conv.partnerInfo?.displayName ?? 'Tutor')
    setPartnerPhoto(conv.partnerInfo?.photoURL ?? null)
    setPartnerRole(conv.partnerInfo?.role ?? null)
    navigate(`/messages?with=${conv._id}`, { replace: true })
    setConversations(prev =>
      prev.map(c => c._id === conv._id ? { ...c, unreadCount: 0 } : c)
    )
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !selectedUid || !input.trim() || sending) return
    setSending(true)
    const content = input.trim()
    setInput('')
    try {
      const msg = await sendMessage(user.uid, selectedUid, content)
      setThread(prev => [...prev, msg])
      setConversations(prev => {
        const existing = prev.find(c => c._id === selectedUid)
        if (existing) {
          return [{ ...existing, lastMessage: msg }, ...prev.filter(c => c._id !== selectedUid)]
        }
        return prev
      })
    } catch {
      setInput(content)
    } finally {
      setSending(false)
    }
  }

  function handleLessonChange(lessonId: string) {
    const lesson = tutorLessons.find(l => l._id === lessonId)
    if (!lesson) return
    setOfferForm(f => ({
      ...f,
      lessonId,
      title: lesson.title,
      price: String(lesson.price),
      currency: lesson.currency,
      duration: String(lesson.duration),
    }))
  }

  async function handleSendOffer(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !selectedUid || sendingOffer) return
    setOfferError(null)
    setSendingOffer(true)
    try {
      const msg = await sendOffer({
        senderUid: user.uid,
        receiverUid: selectedUid,
        lessonId: offerForm.lessonId,
        title: offerForm.title,
        description: offerForm.description,
        price: Number(offerForm.price),
        currency: offerForm.currency,
        duration: Number(offerForm.duration),
        scheduledAt: new Date(offerForm.scheduledAt).toISOString(),
      })
      setThread(prev => [...prev, msg])
      setConversations(prev => {
        const existing = prev.find(c => c._id === selectedUid)
        if (existing) {
          return [{ ...existing, lastMessage: msg }, ...prev.filter(c => c._id !== selectedUid)]
        }
        return prev
      })
      setShowOfferModal(false)
      setOfferForm({ lessonId: '', title: '', description: '', price: '', currency: 'NGN', duration: '', scheduledAt: '' })
    } catch (err: unknown) {
      setOfferError(err instanceof Error ? err.message : 'Failed to send offer')
    } finally {
      setSendingOffer(false)
    }
  }

  async function handleAcceptOffer(messageId: string) {
    if (!user) return
    const { message: updated } = await acceptOffer(messageId, user.uid)
    setThread(prev => prev.map(m => m._id === messageId ? updated : m))
    refreshWallet()
  }

  async function handleDeclineOffer(messageId: string) {
    if (!user) return
    const updated = await declineOffer(messageId, user.uid)
    setThread(prev => prev.map(m => m._id === messageId ? updated : m))
  }

  async function handleCancelOffer(messageId: string) {
    if (!user) return
    const updated = await cancelOffer(messageId, user.uid)
    setThread(prev => prev.map(m => m._id === messageId ? updated : m))
  }

  async function handleSendVideoCall() {
    if (!user || !selectedUid || sending) return
    const roomId = `tutormatch-${Math.random().toString(36).slice(2, 10)}`
    const link = `https://meet.jit.si/${roomId}`
    setSending(true)
    try {
      const msg = await sendMessage(user.uid, selectedUid, link)
      setThread(prev => [...prev, msg])
      setConversations(prev => {
        const existing = prev.find(c => c._id === selectedUid)
        if (existing) {
          return [{ ...existing, lastMessage: msg }, ...prev.filter(c => c._id !== selectedUid)]
        }
        return prev
      })
      window.open(link, '_blank', 'noopener,noreferrer')
    } finally {
      setSending(false)
    }
  }

  if (!user) return null

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0)

  return (
    <div className="messages-page">
      {/* Sidebar */}
      <aside className="messages-sidebar">
        <div className="messages-sidebar-header">
          <h2 className="messages-sidebar-title">
            Messages
            {totalUnread > 0 && <span className="messages-unread-badge">{totalUnread}</span>}
          </h2>
        </div>

        {conversations.length === 0 && !withUid && (
          <div className="messages-empty-sidebar">
            <p>No conversations yet.</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
              Visit a tutor's profile and tap the chat icon to start.
            </p>
          </div>
        )}

        {withUid && !conversations.find(c => c._id === withUid) && (
          <button
            className={`messages-conv-item messages-conv-item--active`}
            onClick={() => {}}
          >
            <div className="messages-conv-avatar messages-conv-avatar--initial" style={{ background: BRAND }}>
              {partnerName.charAt(0).toUpperCase() || 'T'}
            </div>
            <div className="messages-conv-info">
              <span className="messages-conv-name">{partnerName || 'New conversation'}</span>
              <span className="messages-conv-preview">Start a conversation</span>
            </div>
          </button>
        )}

        {conversations.map(conv => (
          <button
            key={conv._id}
            className={`messages-conv-item${selectedUid === conv._id ? ' messages-conv-item--active' : ''}`}
            onClick={() => selectConversation(conv)}
          >
            {conv.partnerInfo?.photoURL ? (
              <img
                src={conv.partnerInfo.photoURL}
                alt={conv.partnerInfo.displayName ?? ''}
                className="messages-conv-avatar"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="messages-conv-avatar messages-conv-avatar--initial" style={{ background: BRAND }}>
                {(conv.partnerInfo?.displayName ?? 'T').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="messages-conv-info">
              <div className="messages-conv-name-row">
                <span className="messages-conv-name">{conv.partnerInfo?.displayName ?? 'User'}</span>
                <span className="messages-conv-time">
                  {formatTime(conv.lastMessage.createdAt)}
                </span>
              </div>
              <div className="messages-conv-preview-row">
                <span className="messages-conv-preview">
                  {conv.lastMessage.senderUid === user.uid ? 'You: ' : ''}
                  {conv.lastMessage.type === 'offer' ? 'Custom offer' : conv.lastMessage.content}
                </span>
                {conv.unreadCount > 0 && (
                  <span className="messages-conv-unread">{conv.unreadCount}</span>
                )}
              </div>
            </div>
          </button>
        ))}
      </aside>

      {/* Thread pane */}
      <div className="messages-thread-pane">
        {!selectedUid ? (
          <div className="messages-thread-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ marginBottom: 12, opacity: 0.35 }}>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            <p style={{ fontWeight: 600, marginBottom: 6 }}>Select a conversation</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              Or visit a tutor's profile to start chatting.
            </p>
          </div>
        ) : (
          <>
            <div className="messages-thread-header">
              {partnerRole === 'tutor' ? (
                <Link to={`/tutor/${selectedUid}`} className="messages-thread-header-link">
                  {partnerPhoto ? (
                    <img src={partnerPhoto} alt={partnerName} className="messages-thread-avatar" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="messages-thread-avatar messages-thread-avatar--initial" style={{ background: BRAND }}>
                      {partnerName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="messages-thread-name">{partnerName}</span>
                </Link>
              ) : (
                <>
                  {partnerPhoto ? (
                    <img src={partnerPhoto} alt={partnerName} className="messages-thread-avatar" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="messages-thread-avatar messages-thread-avatar--initial" style={{ background: BRAND }}>
                      {partnerName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="messages-thread-name">{partnerName}</span>
                </>
              )}
            </div>

            <div className="messages-thread-body">
              {contextLesson && (
                <div className="messages-lesson-context">
                  <span className="messages-lesson-context-label">Enquiring about</span>
                  <div className="messages-lesson-context-card">
                    {contextLesson.coverImage && (
                      <div className="messages-lesson-context-cover" style={{ backgroundImage: `url(${contextLesson.coverImage})` }} />
                    )}
                    <div className="messages-lesson-context-info">
                      <span className="messages-lesson-context-cat">{contextLesson.category}</span>
                      <span className="messages-lesson-context-title">{contextLesson.title}</span>
                      <span className="messages-lesson-context-price">
                        ₦{contextLesson.price.toLocaleString()} · {contextLesson.duration} min
                      </span>
                    </div>
                  </div>
                </div>
              )}
              {loadingThread && (
                <div className="messages-thread-loading">Loading…</div>
              )}
              {!loadingThread && thread.length === 0 && (
                <div className="messages-thread-loading" style={{ color: 'var(--text-muted)' }}>
                  No messages yet. Say hello!
                </div>
              )}
              {thread.map(msg => (
                <div
                  key={msg._id}
                  className={`messages-bubble-row${msg.senderUid === user.uid ? ' messages-bubble-row--mine' : ''}`}
                >
                  {msg.type === 'offer' && msg.offerData ? (
                    <BookingOfferCard
                      message={msg}
                      isMine={msg.senderUid === user.uid}
                      onAccept={handleAcceptOffer}
                      onDecline={handleDeclineOffer}
                      onCancel={handleCancelOffer}
                    />
                  ) : msg.content.startsWith('https://meet.jit.si/') ? (
                    <div className={`messages-bubble messages-bubble--video${msg.senderUid === user.uid ? ' messages-bubble--mine' : ''}`}>
                      <a
                        href={msg.content}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="messages-video-call-link"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                          <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                        </svg>
                        Join Video Call
                      </a>
                      <span className="messages-bubble-time">{formatTime(msg.createdAt)}</span>
                    </div>
                  ) : (
                    <div className={`messages-bubble${msg.senderUid === user.uid ? ' messages-bubble--mine' : ''}`}>
                      {msg.content}
                      <span className="messages-bubble-time">{formatTime(msg.createdAt)}</span>
                    </div>
                  )}
                </div>
              ))}
              <div ref={threadEndRef} />
            </div>

            <form className="messages-input-row" onSubmit={handleSend}>
              <button
                type="button"
                className="messages-offer-btn"
                onClick={handleSendVideoCall}
                title="Send video call link"
                disabled={sending}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              </button>
              {isTutor && (
                <button
                  type="button"
                  className="messages-offer-btn"
                  onClick={() => { setShowOfferModal(true); setOfferError(null) }}
                  title="Send a custom offer"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16.5 9.4 7.55 4.24" /><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><path d="M3.27 6.96 12 12.01l8.73-5.05" /><path d="M12 22.08V12" />
                  </svg>
                </button>
              )}
              <input
                className="messages-input"
                type="text"
                placeholder="Type a message…"
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={sending}
                autoFocus
              />
              <button
                type="submit"
                className="messages-send-btn"
                style={{ background: BRAND }}
                disabled={!input.trim() || sending}
              >
                {sending ? '…' : 'Send'}
              </button>
            </form>
          </>
        )}
      </div>

      {/* Active Order Panel */}
      {selectedUid && (
        <aside className="messages-order-panel">
          <div className="messages-order-panel-header">
            <span className="messages-order-panel-title">Active Order</span>
          </div>
          {activeBooking ? (
            <div className="messages-order-card">
              <div className="messages-order-card-header" style={{ background: BRAND }}>
                <span className="messages-order-card-label">Active Booking</span>
                <span className={`messages-order-card-status messages-order-card-status--${activeBooking.status}`}>
                  {activeBooking.status}
                </span>
              </div>
              <div className="messages-order-card-body">
                {activeBooking.lessonId?.coverImage && (
                  <div
                    className="messages-order-card-cover"
                    style={{ backgroundImage: `url(${activeBooking.lessonId.coverImage})` }}
                  />
                )}
                {activeBooking.lessonId?.category && (
                  <span className="messages-order-card-cat">{activeBooking.lessonId.category}</span>
                )}
                <p className="messages-order-card-title">{activeBooking.lessonId?.title ?? 'Lesson'}</p>
                <div className="messages-order-card-meta">
                  <span className="messages-order-card-price">
                    {activeBooking.currency === 'NGN' ? '₦' : activeBooking.currency}
                    {activeBooking.totalPrice.toLocaleString()}
                  </span>
                  <span className="messages-order-card-dot">·</span>
                  <span className="messages-order-card-duration">{activeBooking.duration} min</span>
                </div>
                <div className="messages-order-card-date">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  {new Date(activeBooking.scheduledAt).toLocaleString([], {
                    month: 'short', day: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </div>
              </div>
              <div className="messages-order-card-footer">
                <button
                  className="messages-order-card-view-btn"
                  onClick={() => navigate('/bookings')}
                >
                  View Booking →
                </button>
              </div>
            </div>
          ) : (
            <div className="messages-order-empty">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.3, marginBottom: 8 }}>
                <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
              </svg>
              <p>No active order</p>
            </div>
          )}
        </aside>
      )}

      {/* Send Offer Modal */}
      {showOfferModal && (
        <div className="offer-modal-overlay" onClick={() => setShowOfferModal(false)}>
          <div className="offer-modal" onClick={e => e.stopPropagation()}>
            <div className="offer-modal-header">
              <h3 className="offer-modal-title">Send Custom Offer</h3>
              <button className="offer-modal-close" onClick={() => setShowOfferModal(false)}>×</button>
            </div>

            {tutorLessons.length === 0 ? (
              <p style={{ padding: '20px', color: 'var(--text-muted)', fontSize: 14 }}>
                You need at least one active lesson to send an offer.
              </p>
            ) : (
              <form onSubmit={handleSendOffer} className="offer-modal-form">
                <label className="offer-modal-label">
                  Lesson
                  <select
                    className="offer-modal-input"
                    value={offerForm.lessonId}
                    onChange={e => handleLessonChange(e.target.value)}
                    required
                  >
                    {tutorLessons.map(l => (
                      <option key={l._id} value={l._id}>{l.title}</option>
                    ))}
                  </select>
                </label>

                <label className="offer-modal-label">
                  Offer title
                  <input
                    className="offer-modal-input"
                    type="text"
                    value={offerForm.title}
                    onChange={e => setOfferForm(f => ({ ...f, title: e.target.value }))}
                    required
                    maxLength={160}
                  />
                </label>

                <label className="offer-modal-label">
                  Note to student <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional)</span>
                  <textarea
                    className="offer-modal-input offer-modal-textarea"
                    value={offerForm.description}
                    onChange={e => setOfferForm(f => ({ ...f, description: e.target.value }))}
                    maxLength={500}
                    rows={2}
                  />
                </label>

                <div className="offer-modal-row">
                  <label className="offer-modal-label" style={{ flex: 1 }}>
                    Price (₦)
                    <input
                      className="offer-modal-input"
                      type="number"
                      min={0}
                      value={offerForm.price}
                      onChange={e => setOfferForm(f => ({ ...f, price: e.target.value }))}
                      required
                    />
                  </label>
                  <label className="offer-modal-label" style={{ flex: 1 }}>
                    Duration (min)
                    <input
                      className="offer-modal-input"
                      type="number"
                      min={15}
                      value={offerForm.duration}
                      onChange={e => setOfferForm(f => ({ ...f, duration: e.target.value }))}
                      required
                    />
                  </label>
                </div>

                <label className="offer-modal-label">
                  Proposed date & time
                  <input
                    className="offer-modal-input"
                    type="datetime-local"
                    value={offerForm.scheduledAt}
                    onChange={e => setOfferForm(f => ({ ...f, scheduledAt: e.target.value }))}
                    required
                  />
                </label>

                {offerError && <p className="offer-modal-error">{offerError}</p>}

                <button
                  type="submit"
                  className="offer-modal-submit"
                  style={{ background: BRAND }}
                  disabled={sendingOffer}
                >
                  {sendingOffer ? 'Sending…' : 'Send Offer'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000)
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return d.toLocaleDateString([], { weekday: 'short' })
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}
