import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { categories } from '../data/categories'
import { getTutorProfile, updateTutorProfile } from '../lib/api'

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

export default function BecomeTutorPage() {
  const { user, dbUser } = useAuth()
  const navigate = useNavigate()
  const isEdit = dbUser?.role === 'tutor'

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

  // Pre-fill form when editing existing tutor profile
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
      if (isEdit) {
        await updateTutorProfile(user!.uid, {
          headline,
          bio,
          category,
          subjects,
          hourlyRate: Number(hourlyRate),
          currency,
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

          {error && <p className="become-error">{error}</p>}

          <button type="submit" className="btn-primary become-next-btn" disabled={loading}>
            {loading
              ? (isEdit ? 'Saving…' : 'Submitting…')
              : (isEdit ? 'Save changes' : 'Submit application')}
          </button>
        </form>
      </div>
    </div>
  )
}
