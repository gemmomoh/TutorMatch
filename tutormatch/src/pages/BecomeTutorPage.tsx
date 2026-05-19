import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { categories } from '../data/categories'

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

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

interface FormData {
  headline: string
  bio: string
  yearsExperience: string
  location: string
  timezone: string
  degree: string
  institution: string
  category: string
  subjects: string[]
  tags: string
  hourlyRate: string
  currency: string
  format: 'online' | 'in-person' | 'both'
  languages: string
  availability: Record<string, boolean>
}

const INITIAL: FormData = {
  headline: '', bio: '', yearsExperience: '', location: '', timezone: '',
  degree: '', institution: '', category: '', subjects: [], tags: '',
  hourlyRate: '', currency: 'NGN', format: 'online', languages: 'English',
  availability: {},
}

export default function BecomeTutorPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormData>(INITIAL)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm(f => ({ ...f, [key]: value }))
    setError('')
  }

  function toggleSubject(sub: string) {
    set('subjects', form.subjects.includes(sub)
      ? form.subjects.filter(s => s !== sub)
      : [...form.subjects, sub])
  }

  function toggleDay(day: string) {
    set('availability', { ...form.availability, [day]: !form.availability[day] })
  }

  function validateStep(): boolean {
    if (step === 1) {
      if (!form.headline.trim()) { setError('Please add a headline.'); return false }
      if (form.bio.trim().length < 80) { setError('Bio must be at least 80 characters.'); return false }
    }
    if (step === 2) {
      if (!form.category) { setError('Select a category.'); return false }
      if (form.subjects.length === 0) { setError('Select at least one subject.'); return false }
    }
    if (step === 3) {
      if (!form.hourlyRate || Number(form.hourlyRate) < 1) { setError('Enter a valid hourly rate.'); return false }
    }
    return true
  }

  function next() {
    if (!validateStep()) return
    setStep(s => s + 1)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validateStep()) return
    setLoading(true)
    setError('')

    try {
      const idToken = await user!.getIdToken()
      const availabilityArr = DAYS
        .filter(d => form.availability[d])
        .map(d => ({ day: d, slots: [] }))

      const body = {
        headline: form.headline,
        bio: form.bio,
        category: form.category,
        subjects: form.subjects,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        hourlyRate: Number(form.hourlyRate),
        currency: form.currency,
        languages: form.languages.split(',').map(l => l.trim()).filter(Boolean),
        location: form.location,
        timezone: form.timezone,
        availability: availabilityArr,
        education: form.degree ? [{ degree: form.degree, institution: form.institution }] : [],
        yearsExperience: Number(form.yearsExperience) || 0,
        format: form.format,
      }

      const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
      const res = await fetch(`${API}/tutor/apply`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Something went wrong')
      }

      setStep(5) // success
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Submission failed.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 5) {
    return (
      <div className="become-page">
        <div className="become-success">
          <div className="become-success-icon">🎉</div>
          <h2>Application submitted!</h2>
          <p>We'll review your profile within 24 hours and notify you by email. In the meantime, you can explore lessons.</p>
          <button className="btn-primary become-cta" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="become-page">
      <div className="become-card">
        {/* Progress */}
        <div className="become-progress">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`become-step-dot${step >= s ? ' done' : ''}${step === s ? ' active' : ''}`} />
          ))}
        </div>
        <p className="become-step-label">Step {step} of 4</p>

        <form onSubmit={step === 4 ? handleSubmit : (e) => { e.preventDefault(); next() }}>
          {step === 1 && <Step1 form={form} set={set} />}
          {step === 2 && <Step2 form={form} set={set} toggleSubject={toggleSubject} />}
          {step === 3 && <Step3 form={form} set={set} toggleDay={toggleDay} />}
          {step === 4 && <Step4 form={form} />}

          {error && <p className="become-error">{error}</p>}

          <div className="become-nav-btns">
            {step > 1 && (
              <button type="button" className="btn-ghost" onClick={() => setStep(s => s - 1)}>
                Back
              </button>
            )}
            <button
              type="submit"
              className="btn-primary become-next-btn"
              disabled={loading}
            >
              {step === 4 ? (loading ? 'Submitting…' : 'Submit application') : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Step1({ form, set }: { form: FormData; set: <K extends keyof FormData>(k: K, v: FormData[K]) => void }) {
  return (
    <div className="become-step">
      <h2 className="become-step-title">Tell us about yourself</h2>
      <p className="become-step-sub">This is what students will see on your profile.</p>

      <div className="become-field">
        <label>Headline <span className="req">*</span></label>
        <input
          type="text"
          placeholder='e.g. "Expert Python & Machine Learning tutor, 5 years exp."'
          value={form.headline}
          onChange={e => set('headline', e.target.value)}
          maxLength={120}
          required
        />
        <span className="become-hint">{form.headline.length}/120</span>
      </div>

      <div className="become-field">
        <label>Bio <span className="req">*</span></label>
        <textarea
          placeholder="Tell students who you are, your teaching style, and what makes your sessions great. Minimum 80 characters."
          value={form.bio}
          onChange={e => set('bio', e.target.value)}
          rows={5}
          maxLength={1200}
          required
        />
        <span className="become-hint">{form.bio.length}/1200</span>
      </div>

      <div className="become-row">
        <div className="become-field">
          <label>Years of teaching experience</label>
          <input
            type="number"
            placeholder="e.g. 3"
            min="0"
            value={form.yearsExperience}
            onChange={e => set('yearsExperience', e.target.value)}
          />
        </div>
        <div className="become-field">
          <label>Location (city, country)</label>
          <input
            type="text"
            placeholder="e.g. Lagos, Nigeria"
            value={form.location}
            onChange={e => set('location', e.target.value)}
          />
        </div>
      </div>

      <div className="become-row">
        <div className="become-field">
          <label>Highest degree</label>
          <input
            type="text"
            placeholder='e.g. "MSc Computer Science"'
            value={form.degree}
            onChange={e => set('degree', e.target.value)}
          />
        </div>
        <div className="become-field">
          <label>Institution</label>
          <input
            type="text"
            placeholder="e.g. University of Lagos"
            value={form.institution}
            onChange={e => set('institution', e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}

function Step2({
  form, set, toggleSubject,
}: {
  form: FormData
  set: <K extends keyof FormData>(k: K, v: FormData[K]) => void
  toggleSubject: (s: string) => void
}) {
  const subjectOptions = form.category ? SUBJECTS_BY_CATEGORY[form.category] ?? [] : []

  return (
    <div className="become-step">
      <h2 className="become-step-title">What do you teach?</h2>
      <p className="become-step-sub">Choose a main category and the subjects you cover.</p>

      <div className="become-field">
        <label>Main category <span className="req">*</span></label>
        <select
          value={form.category}
          onChange={e => { set('category', e.target.value); set('subjects', []) }}
          required
        >
          <option value="">Select a category…</option>
          {categories.map(c => (
            <option key={c.name} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      {form.category && (
        <div className="become-field">
          <label>Subjects <span className="req">*</span></label>
          <div className="become-subject-grid">
            {subjectOptions.map(sub => (
              <button
                key={sub}
                type="button"
                className={`become-subject-pill${form.subjects.includes(sub) ? ' selected' : ''}`}
                onClick={() => toggleSubject(sub)}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="become-field">
        <label>Additional tags (comma-separated)</label>
        <input
          type="text"
          placeholder="e.g. Exam Prep, Homework Help, Beginner-Friendly"
          value={form.tags}
          onChange={e => set('tags', e.target.value)}
        />
      </div>

      <div className="become-field">
        <label>Languages you teach in</label>
        <input
          type="text"
          placeholder="e.g. English, French"
          value={form.languages}
          onChange={e => set('languages', e.target.value)}
        />
      </div>
    </div>
  )
}

function Step3({
  form, set, toggleDay,
}: {
  form: FormData
  set: <K extends keyof FormData>(k: K, v: FormData[K]) => void
  toggleDay: (d: string) => void
}) {
  return (
    <div className="become-step">
      <h2 className="become-step-title">Rate & Availability</h2>
      <p className="become-step-sub">Set your hourly rate and when you're generally available.</p>

      <div className="become-row">
        <div className="become-field">
          <label>Hourly rate <span className="req">*</span></label>
          <div className="become-rate-wrap">
            <select
              value={form.currency}
              onChange={e => set('currency', e.target.value)}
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
              value={form.hourlyRate}
              onChange={e => set('hourlyRate', e.target.value)}
              required
              className="become-rate-input"
            />
          </div>
        </div>

        <div className="become-field">
          <label>Session format</label>
          <select
            value={form.format}
            onChange={e => set('format', e.target.value as 'online' | 'in-person' | 'both')}
          >
            <option value="online">Online only</option>
            <option value="in-person">In-person only</option>
            <option value="both">Both</option>
          </select>
        </div>
      </div>

      <div className="become-field">
        <label>Available days (general)</label>
        <div className="become-days-row">
          {DAYS.map(day => (
            <button
              key={day}
              type="button"
              className={`become-day-pill${form.availability[day] ? ' selected' : ''}`}
              onClick={() => toggleDay(day)}
            >
              {day}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Step4({ form }: { form: FormData }) {
  return (
    <div className="become-step">
      <h2 className="become-step-title">Review your application</h2>
      <p className="become-step-sub">Check everything looks good before submitting.</p>

      <div className="become-review-grid">
        <ReviewItem label="Headline" value={form.headline} />
        <ReviewItem label="Category" value={form.category} />
        <ReviewItem label="Subjects" value={form.subjects.join(', ') || '—'} />
        <ReviewItem label="Hourly rate" value={`${form.currency} ${form.hourlyRate}/hr`} />
        <ReviewItem label="Format" value={form.format} />
        <ReviewItem label="Experience" value={`${form.yearsExperience || 0} years`} />
        <ReviewItem label="Location" value={form.location || '—'} />
        <ReviewItem label="Languages" value={form.languages || 'English'} />
        {form.degree && <ReviewItem label="Education" value={`${form.degree}, ${form.institution}`} />}
        <ReviewItem
          label="Available days"
          value={Object.entries(form.availability).filter(([, v]) => v).map(([k]) => k).join(', ') || 'Not specified'}
        />
      </div>

      <div className="become-review-bio">
        <p className="become-review-bio-label">Bio</p>
        <p className="become-review-bio-text">{form.bio}</p>
      </div>

      <p className="become-tos">
        By submitting, you agree to our <a href="#">Tutor Terms</a> and <a href="#">Community Guidelines</a>.
        Your profile will be reviewed before going live.
      </p>
    </div>
  )
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="become-review-item">
      <span className="become-review-label">{label}</span>
      <span className="become-review-value">{value}</span>
    </div>
  )
}
