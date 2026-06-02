import { useState, useEffect, useRef, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { categories } from '../data/categories'
import {
  getTutorProfile,
  updateTutorProfile,
  uploadDocument,
  addCredential,
} from '../lib/api'

const SUBJECTS_BY_CATEGORY: Record<string, string[]> = {
  'Mathematics':  ['Algebra', 'Calculus', 'Statistics', 'Geometry', 'Trigonometry', 'Linear Algebra'],
  'Sciences':     ['Physics', 'Chemistry', 'Biology', 'Environmental Science', 'Anatomy'],
  'Programming':  ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'React', 'Data Structures', 'Algorithms', 'Machine Learning'],
  'Languages':    ['English', 'Spanish', 'French', 'Mandarin', 'Arabic', 'German', 'Portuguese'],
  'Test Prep':    ['SAT', 'ACT', 'GRE', 'GMAT', 'IELTS', 'TOEFL', 'USMLE'],
  'Business':     ['Economics', 'Finance', 'Accounting', 'Marketing', 'Management', 'Entrepreneurship'],
  'Arts & Music': ['Piano', 'Guitar', 'Violin', 'Drawing', 'Painting', 'Music Theory', 'Voice'],
  'History':      ['World History', 'US History', 'European History', 'Geography', 'Political Science'],
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SLOT_OPTIONS = [
  { label: 'Morning 9am',    value: '09:00' },
  { label: 'Afternoon 2pm', value: '14:00' },
  { label: 'Evening 6pm',   value: '18:00' },
]

const VERIFICATION_STATUS_LABELS: Record<string, string> = {
  unsubmitted: 'Not submitted',
  pending:     'Under review',
  verified:    'Verified',
  rejected:    'Rejected — please re-upload',
}

export default function BecomeTutorPage() {
  const { user, dbUser } = useAuth()
  const navigate = useNavigate()
  const isEdit = dbUser?.role === 'tutor'

  // ── Core profile fields ──────────────────────────────────────
  const [headline, setHeadline] = useState('')
  const [bio, setBio] = useState('')
  const [category, setCategory] = useState('')
  const [subjects, setSubjects] = useState<string[]>([])
  const [hourlyRate, setHourlyRate] = useState('')
  const [currency, setCurrency] = useState('NGN')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [prefilling, setPrefilling] = useState(isEdit)
  const [success, setSuccess] = useState(false)

  // ── Availability ─────────────────────────────────────────────
  const [availability, setAvailability] = useState<{ day: string; slots: string[] }[]>([])

  // ── Credentials section ──────────────────────────────────────
  const [verificationStatus, setVerificationStatus] = useState<string>('')
  const [credentials, setCredentials] = useState<{ url: string; label: string; type: string; uploadedAt: string }[]>([])
  const [credLabel, setCredLabel] = useState('')
  const [credType, setCredType] = useState('degree')
  const [credFile, setCredFile] = useState<File | null>(null)
  const [credUploading, setCredUploading] = useState(false)
  const [credError, setCredError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ── Certificate images (under bio) ───────────────────────────
  const [certImages, setCertImages] = useState<File[]>([])
  const certInputRef = useRef<HTMLInputElement>(null)

  // ── Pre-fill ─────────────────────────────────────────────────
  useEffect(() => {
    if (!isEdit || !user) return
    setPrefilling(true)
    getTutorProfile(user.uid)
      .then(p => {
        setHeadline(p.headline)
        setBio(p.bio)
        setCategory(p.category)
        setSubjects(p.subjects)
        setHourlyRate(String(p.hourlyRate))
        setCurrency(p.currency)
        setAvailability(p.availability ?? [])
        setVerificationStatus(p.verificationStatus ?? '')
        setCredentials(p.credentials ?? [])
      })
      .catch(() => {})
      .finally(() => setPrefilling(false))
  }, [isEdit, user])

  const subjectOptions = category ? SUBJECTS_BY_CATEGORY[category] ?? [] : []

  function toggleSubject(sub: string) {
    setSubjects(prev =>
      prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]
    )
  }

  // ── Availability helpers ─────────────────────────────────────
  function isDayChecked(day: string) {
    return availability.some(a => a.day === day)
  }

  function toggleDay(day: string) {
    setAvailability(prev => {
      if (prev.some(a => a.day === day)) {
        return prev.filter(a => a.day !== day)
      }
      return [...prev, { day, slots: ['09:00', '14:00', '18:00'] }]
    })
  }

  function toggleSlot(day: string, slot: string) {
    setAvailability(prev =>
      prev.map(a => {
        if (a.day !== day) return a
        const has = a.slots.includes(slot)
        return { ...a, slots: has ? a.slots.filter(s => s !== slot) : [...a.slots, slot] }
      })
    )
  }

  // ── Submit ───────────────────────────────────────────────────
  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')

    if (!headline.trim()) return setError('Please add a headline.')
    if (bio.trim().length < 80) return setError('Bio must be at least 80 characters.')
    if (!category) return setError('Select a category.')
    if (subjects.length === 0) return setError('Select at least one subject.')
    if (!hourlyRate || Number(hourlyRate) < 1) return setError('Enter a valid hourly rate.')

    setLoading(true)
    try {
      // Upload any certificate images first
      for (const file of certImages) {
        const url = await uploadDocument(file)
        await addCredential(user!.uid, url, file.name.replace(/\.[^.]+$/, ''), 'certificate')
      }
      if (certImages.length > 0) {
        setCertImages([])
        if (certInputRef.current) certInputRef.current.value = ''
      }

      if (isEdit) {
        await updateTutorProfile(user!.uid, {
          headline,
          bio,
          category,
          subjects,
          hourlyRate: Number(hourlyRate),
          currency,
          availability,
        })
      } else {
        const API = import.meta.env.VITE_API_URL || '/api'
        const res = await fetch(`${API}/tutor/apply`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uid: user!.uid,
            headline,
            bio,
            category,
            subjects,
            hourlyRate: Number(hourlyRate),
            currency,
            availability,
          }),
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || 'Something went wrong')
        }
      }

      setSuccess(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Submission failed.')
    } finally {
      setLoading(false)
    }
  }

  // ── Credential upload ────────────────────────────────────────
  async function handleCredUpload() {
    setCredError('')
    if (!credFile) return setCredError('Select a file first.')
    if (!credLabel.trim()) return setCredError('Enter a label for this document.')
    setCredUploading(true)
    try {
      const url = await uploadDocument(credFile)
      const updated = await addCredential(user!.uid, url, credLabel.trim(), credType)
      setCredentials(updated.credentials ?? [])
      setVerificationStatus(updated.verificationStatus ?? verificationStatus)
      setCredLabel('')
      setCredFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (err: unknown) {
      setCredError(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setCredUploading(false)
    }
  }

  // ── Screens ──────────────────────────────────────────────────
  if (success) {
    return (
      <div className="become-page">
        <div className="become-success">
          <div className="become-success-icon">{isEdit ? '✓' : '🎉'}</div>
          <h2>{isEdit ? 'Profile updated!' : 'Application submitted!'}</h2>
          <p>{isEdit ? 'Your tutor profile has been updated.' : 'Your tutor profile is live! Students can now find and book you.'}</p>
          <button className="btn-primary become-cta" onClick={() => navigate(isEdit ? '/tutor/dashboard' : '/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (prefilling) {
    return (
      <div className="become-page">
        <div className="become-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="skel" style={{ height: 28, width: '60%' }} />
            <div className="skel" style={{ height: 16, width: '80%' }} />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="skel" style={{ height: 14, width: '30%' }} />
                <div className="skel" style={{ height: 44, width: '100%' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="become-page">
      <div className="become-card">
        <h2 className="become-step-title">{isEdit ? 'Edit Your Profile' : 'Become a Tutor'}</h2>
        <p className="become-step-sub">
          {isEdit
            ? 'Update your tutor profile details below.'
            : 'Fill in the details below to create your tutor profile.'}
        </p>

        <form onSubmit={handleSubmit}>
          {/* Headline */}
          <div className="become-field">
            <label>Headline <span className="req">*</span></label>
            <input
              type="text"
              placeholder='e.g. "Expert Python & Machine Learning tutor"'
              value={headline}
              onChange={e => setHeadline(e.target.value)}
              maxLength={120}
              required
            />
            <span className="become-hint">{headline.length}/120</span>
          </div>

          {/* Bio */}
          <div className="become-field">
            <label>Bio <span className="req">*</span></label>
            <textarea
              placeholder="Tell students who you are and what makes your sessions great. Minimum 80 characters."
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={5}
              maxLength={1200}
              required
            />
            <span className="become-hint">{bio.length}/1200</span>
          </div>

          {/* Certificate images */}
          <div className="become-field">
            <label>Certificates</label>
            <p className="become-hint" style={{ marginBottom: 8 }}>
              Upload images of your certificates, qualifications, or credentials (images, docs, etc.)
            </p>
            <div
              style={{
                border: '2px dashed var(--color-border, #e5e7eb)',
                borderRadius: 10,
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                background: 'var(--color-surface, #f9fafb)',
              }}
              onClick={() => certInputRef.current?.click()}
            >
              <span style={{ fontSize: 28 }}>🖼️</span>
              <span style={{ fontSize: 13, color: '#6b7280' }}>
                {certImages.length > 0
                  ? `${certImages.length} image${certImages.length > 1 ? 's' : ''} selected`
                  : 'Click to add certificate images'}
              </span>
              <input
                ref={certInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={e => {
                  const files = Array.from(e.target.files ?? [])
                  setCertImages(prev => [...prev, ...files])
                }}
              />
            </div>
            {certImages.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                {certImages.map((file, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'relative',
                      width: 80,
                      height: 80,
                      borderRadius: 8,
                      overflow: 'hidden',
                      border: '1px solid var(--color-border, #e5e7eb)',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        setCertImages(prev => prev.filter((_, idx) => idx !== i))
                      }}
                      style={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        background: 'rgba(0,0,0,0.55)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '50%',
                        width: 20,
                        height: 20,
                        cursor: 'pointer',
                        fontSize: 11,
                        lineHeight: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Category */}
          <div className="become-field">
            <label>Category <span className="req">*</span></label>
            <select
              value={category}
              onChange={e => { setCategory(e.target.value); setSubjects([]) }}
              required
            >
              <option value="">Select a category…</option>
              {categories.map(c => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Subjects */}
          {category && (
            <div className="become-field">
              <label>Subjects <span className="req">*</span></label>
              <div className="become-subject-grid">
                {subjectOptions.map(sub => (
                  <button
                    key={sub}
                    type="button"
                    className={`become-subject-pill${subjects.includes(sub) ? ' selected' : ''}`}
                    onClick={() => toggleSubject(sub)}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Hourly rate */}
          <div className="become-field">
            <label>Hourly rate <span className="req">*</span></label>
            <div className="become-rate-wrap">
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="become-currency-select"
              >
                <option value="NGN">NGN ₦</option>
                <option value="GHS">GHS ₵</option>
                <option value="USD">USD $</option>
                <option value="GBP">GBP £</option>
                <option value="EUR">EUR €</option>
              </select>
              <input
                type="number"
                placeholder="e.g. 45"
                min="1"
                value={hourlyRate}
                onChange={e => setHourlyRate(e.target.value)}
                required
                className="become-rate-input"
              />
            </div>
          </div>

          {/* ── Availability ── */}
          <div className="become-field">
            <label>Availability</label>
            <p className="become-hint" style={{ marginBottom: 10 }}>
              Check the days you are available and toggle which time slots work for you.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 16 }}>
              {DAYS.map(day => (
                <label
                  key={day}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: isDayChecked(day) ? 600 : 400,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isDayChecked(day)}
                    onChange={() => toggleDay(day)}
                    style={{ accentColor: 'var(--color-primary, #6c63ff)' }}
                  />
                  {day}
                </label>
              ))}
            </div>

            {availability.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {availability.map(({ day, slots }) => (
                  <div key={day} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ minWidth: 36, fontSize: 13, fontWeight: 600 }}>{day}</span>
                    {SLOT_OPTIONS.map(({ label, value }) => (
                      <button
                        key={value}
                        type="button"
                        className={`become-subject-pill${slots.includes(value) ? ' selected' : ''}`}
                        onClick={() => toggleSlot(day, value)}
                        style={{ fontSize: 12, padding: '4px 10px' }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <p className="become-error">{error}</p>}

          <button type="submit" className="btn-primary become-next-btn" disabled={loading}>
            {loading
              ? (isEdit ? 'Saving…' : 'Submitting…')
              : (isEdit ? 'Save changes' : 'Submit application')}
          </button>
        </form>

        {/* ── Verification Documents (edit mode only, outside <form>) ── */}
        {isEdit && (
          <div style={{ marginTop: 36, borderTop: '1px solid var(--color-border, #e5e7eb)', paddingTop: 28 }}>
            <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700 }}>Verification Documents</h3>
            <p className="become-hint" style={{ marginBottom: 16 }}>
              Upload your degree certificates, ID, or teaching credentials to get verified.
            </p>

            {verificationStatus && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 20,
                  background:
                    verificationStatus === 'verified'  ? '#d1fae5' :
                    verificationStatus === 'pending'   ? '#fef9c3' :
                    verificationStatus === 'rejected'  ? '#fee2e2' : '#f3f4f6',
                  color:
                    verificationStatus === 'verified'  ? '#065f46' :
                    verificationStatus === 'pending'   ? '#854d0e' :
                    verificationStatus === 'rejected'  ? '#991b1b' : '#6b7280',
                }}
              >
                {verificationStatus === 'verified' && '✓ '}
                {VERIFICATION_STATUS_LABELS[verificationStatus] ?? verificationStatus}
              </div>
            )}

            {/* Existing credentials list */}
            {credentials.length > 0 && (
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {credentials.map((c, i) => (
                  <li
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 12px',
                      background: 'var(--color-surface, #f9fafb)',
                      borderRadius: 8,
                      fontSize: 14,
                    }}
                  >
                    <span style={{ flex: 1, fontWeight: 500 }}>{c.label}</span>
                    <span style={{ fontSize: 12, color: '#6b7280', textTransform: 'capitalize' }}>{c.type}</span>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--color-primary, #6c63ff)', lineHeight: 1 }}
                      title="View document"
                    >
                      &#128279;
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {/* Upload form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Document label (e.g. BSc Computer Science)"
                  value={credLabel}
                  onChange={e => setCredLabel(e.target.value)}
                  style={{ flex: 1, minWidth: 180 }}
                  className="become-rate-input"
                />
                <select
                  value={credType}
                  onChange={e => setCredType(e.target.value)}
                  className="become-currency-select"
                >
                  <option value="degree">Degree</option>
                  <option value="id">ID</option>
                  <option value="teaching">Teaching Cert</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={e => setCredFile(e.target.files?.[0] ?? null)}
                  style={{ flex: 1, fontSize: 13 }}
                />
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleCredUpload}
                  disabled={credUploading}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {credUploading ? 'Uploading…' : 'Upload Document'}
                </button>
              </div>

              {credError && <p className="become-error" style={{ margin: 0 }}>{credError}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
