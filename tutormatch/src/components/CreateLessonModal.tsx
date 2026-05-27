import { useState, useRef, useEffect } from 'react'
import { createLesson, type CreateLessonPayload, type TutorLesson } from '../lib/api'
import { categories } from '../data/categories'

interface Props {
  uid: string
  tutorCurrency: string
  onClose: () => void
  onCreated: (lesson: TutorLesson) => void
}

const FORMATS = ['online', 'in-person', 'both'] as const
const DURATIONS = [30, 45, 60, 90, 120]

const SAMPLE_LESSONS: Record<string, { title: string; subject: string; description: string; tags: string[] }[]> = {
  Mathematics: [
    { title: 'Mastering Differential Calculus', subject: 'Calculus', description: 'Deep dive into derivatives, limits, and their real-world applications. Perfect for university students and A-level candidates.', tags: ['Calculus', 'Derivatives', 'Limits'] },
    { title: 'Linear Algebra from Scratch', subject: 'Algebra', description: 'Vectors, matrices, and transformations explained clearly. Build intuition before tackling proofs.', tags: ['Algebra', 'Matrices', 'Vectors'] },
    { title: 'Statistics & Probability Bootcamp', subject: 'Statistics', description: 'From basic probability rules to hypothesis testing. Packed with exam-style practice questions.', tags: ['Statistics', 'Probability', 'Data'] },
  ],
  Sciences: [
    { title: 'Quantum Mechanics Fundamentals', subject: 'Physics', description: 'Intro to wave-particle duality, the Schrödinger equation, and quantum numbers. No prior quantum background needed.', tags: ['Physics', 'Quantum', 'Waves'] },
    { title: 'Organic Chemistry Reactions', subject: 'Chemistry', description: 'Master the key reaction mechanisms: substitution, elimination, and addition. With worked examples throughout.', tags: ['Chemistry', 'Organic', 'Reactions'] },
    { title: 'Cell Biology & Genetics', subject: 'Biology', description: 'DNA replication, protein synthesis, Mendelian genetics — explained visually and concisely.', tags: ['Biology', 'Genetics', 'DNA'] },
  ],
  Programming: [
    { title: 'Python for Data Science', subject: 'Python', description: 'NumPy, pandas, and matplotlib from zero to productive. Build real analysis projects by the end.', tags: ['Python', 'Data Science', 'pandas'] },
    { title: 'React & TypeScript in Practice', subject: 'JavaScript', description: 'Build modern UIs with React 19 and TypeScript. Covers hooks, context, and component patterns.', tags: ['React', 'TypeScript', 'Frontend'] },
    { title: 'Data Structures & Algorithms', subject: 'Data Structures', description: 'Arrays, trees, graphs, sorting, and dynamic programming. Interview-focused with LeetCode-style problems.', tags: ['DSA', 'Algorithms', 'Interviews'] },
  ],
  Languages: [
    { title: 'Conversational Spanish (B1)', subject: 'Spanish', description: 'Structured speaking practice with a native speaker. Grammar corrections in real time. Topics: travel, culture, daily life.', tags: ['Spanish', 'Speaking', 'B1'] },
    { title: 'Academic English Writing', subject: 'English', description: 'Essays, reports, and argumentative writing for university students. Focus on structure, cohesion, and register.', tags: ['English', 'Writing', 'Academic'] },
    { title: 'Mandarin for Beginners', subject: 'Mandarin', description: 'Pinyin, tones, and the 200 most useful characters. Fun pace with lots of repetition and speaking practice.', tags: ['Mandarin', 'Beginner', 'HSK1'] },
  ],
  'Test Prep': [
    { title: 'SAT Math — 700+ Score Strategy', subject: 'SAT', description: 'Targeted practice on the question types that move your score the most. Includes full timed sections.', tags: ['SAT', 'Math', 'Strategy'] },
    { title: 'IELTS Academic 7.0 Preparation', subject: 'IELTS', description: 'Reading, writing, listening and speaking modules covered. Mock tests with detailed written feedback.', tags: ['IELTS', 'Academic', '7.0'] },
    { title: 'GMAT Quant Intensive', subject: 'GMAT', description: 'Problem solving and data sufficiency mastery. Covers all high-frequency GMAT quant topics.', tags: ['GMAT', 'Quant', 'MBA'] },
  ],
  Business: [
    { title: 'Financial Modelling in Excel', subject: 'Finance', description: 'Build DCF and LBO models from scratch. Uses real company data and teaches industry-standard shortcuts.', tags: ['Finance', 'Excel', 'Modelling'] },
    { title: 'Microeconomics Essentials', subject: 'Economics', description: 'Supply and demand, market structures, elasticity, and game theory. Clear diagrams and exam prep included.', tags: ['Economics', 'Micro', 'Diagrams'] },
    { title: 'Introduction to Accounting', subject: 'Accounting', description: 'Debits, credits, the income statement, balance sheet, and cash flow. Practice with real-world examples.', tags: ['Accounting', 'Bookkeeping', 'IFRS'] },
  ],
  'Arts & Music': [
    { title: 'Piano for Absolute Beginners', subject: 'Piano', description: 'Posture, notes, scales, and your first songs. Patient, structured lessons at your pace.', tags: ['Piano', 'Beginner', 'Classical'] },
    { title: 'Guitar — Chords & Strumming', subject: 'Guitar', description: 'Learn the 10 chords that unlock 100s of songs. Covers finger placement, rhythm, and transitions.', tags: ['Guitar', 'Chords', 'Acoustic'] },
    { title: 'Sketching & Illustration Basics', subject: 'Drawing', description: 'Lines, shading, perspective, and composition. Bring your sketchbook and an open mind.', tags: ['Drawing', 'Illustration', 'Sketching'] },
  ],
  History: [
    { title: 'World War II — Causes & Consequences', subject: 'World History', description: 'From the Treaty of Versailles to the atomic bomb. Political, social, and military dimensions covered.', tags: ['WWII', 'World History', 'Conflict'] },
    { title: 'African History & Civilisations', subject: 'World History', description: 'Mali Empire, Great Zimbabwe, the Scramble for Africa, and independence movements. Decolonised perspective.', tags: ['Africa', 'Civilisations', 'Decolonisation'] },
    { title: 'Introduction to Political Theory', subject: 'Politics', description: 'Liberalism, conservatism, socialism, and nationalism. Primary texts with accessible discussion.', tags: ['Politics', 'Theory', 'Ideologies'] },
  ],
}

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }

function randomLesson(currency: 'NGN' | 'USD') {
  const cat = pick(categories)
  const pool = SAMPLE_LESSONS[cat.name] ?? SAMPLE_LESSONS['Programming']
  const lesson = pick(pool)
  const price = currency === 'NGN'
    ? pick([3000, 4000, 5000, 6000, 7500, 8000, 10000, 12000, 15000])
    : pick([15, 20, 25, 30, 40, 50, 60, 75])
  return {
    category: cat.name,
    title: lesson.title,
    subject: lesson.subject,
    description: lesson.description,
    tagsInput: lesson.tags.join(', '),
    price: String(price),
    duration: pick(DURATIONS),
    format: pick([...FORMATS]),
    maxStudents: pick([1, 1, 1, 2, 3, 5]),
    status: pick(['active', 'active', 'draft'] as const),
  }
}

export default function CreateLessonModal({ uid, tutorCurrency, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categories[0].name)
  const [subject, setSubject] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState(60)
  const [format, setFormat] = useState<'online' | 'in-person' | 'both'>('online')
  const [maxStudents, setMaxStudents] = useState(1)
  const [status, setStatus] = useState<'active' | 'draft'>('active')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const currency = tutorCurrency === 'NGN' ? 'NGN' : 'USD'
  const symbol = currency === 'NGN' ? '₦' : '$'

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'F2' && !saving) {
        const r = randomLesson(currency)
        setCategory(r.category)
        setTitle(r.title)
        setSubject(r.subject)
        setDescription(r.description)
        setTagsInput(r.tagsInput)
        setPrice(r.price)
        setDuration(r.duration)
        setFormat(r.format)
        setMaxStudents(r.maxStudents)
        setStatus(r.status)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [saving, currency])

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  async function uploadImage(file: File): Promise<string> {
    const formData = new FormData()
    formData.append('image', file)
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', `${import.meta.env.VITE_API_URL ?? 'http://localhost:5001/api'}/upload/image`)
      xhr.upload.onprogress = e => {
        if (e.lengthComputable) setUploadProgress(Math.round((e.loaded / e.total) * 100))
      }
      xhr.onload = () => {
        setUploadProgress(null)
        if (xhr.status === 200) {
          const { url } = JSON.parse(xhr.responseText)
          resolve(url)
        } else {
          reject(new Error('Image upload failed'))
        }
      }
      xhr.onerror = () => reject(new Error('Image upload failed'))
      xhr.send(formData)
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !description.trim() || !subject.trim() || !price) {
      setError('Please fill in all required fields.')
      return
    }
    setSaving(true)
    setError('')
    try {
      let coverImage: string | null = null
      if (imageFile) coverImage = await uploadImage(imageFile)

      const payload: CreateLessonPayload = {
        uid,
        title: title.trim(),
        description: description.trim(),
        category,
        subject: subject.trim(),
        tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
        price: Number(price),
        currency,
        duration,
        format,
        maxStudents,
        coverImage,
        status,
      }
      const lesson = await createLesson(payload)
      onCreated(lesson)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal-panel">
        <div className="modal-header">
          <h2 className="modal-title">New Lesson</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', userSelect: 'none' }}>
              Press <kbd style={{ fontFamily: 'monospace', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 4, padding: '1px 5px', fontSize: 11 }}>F2</kbd> to autofill
            </span>
            <button className="modal-close" onClick={onClose} disabled={saving}>✕</button>
          </div>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          {/* Cover image */}
          <div
            className="lesson-cover-upload"
            onClick={() => fileRef.current?.click()}
            style={imagePreview ? { backgroundImage: `url(${imagePreview})` } : undefined}
          >
            {!imagePreview && (
              <div className="lesson-cover-placeholder">
                <span className="lesson-cover-icon">🖼</span>
                <span>Upload cover image</span>
                <span className="lesson-cover-hint">Optional · JPG, PNG, WebP</span>
              </div>
            )}
            {imagePreview && <div className="lesson-cover-overlay">Change image</div>}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
          </div>
          {uploadProgress !== null && (
            <div className="lesson-upload-bar">
              <div className="lesson-upload-bar-fill" style={{ width: `${uploadProgress}%` }} />
            </div>
          )}

          {/* Title */}
          <div className="modal-field">
            <label className="modal-label">Title <span className="modal-required">*</span></label>
            <input
              className="modal-input"
              placeholder="e.g. Introduction to Calculus"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={160}
            />
          </div>

          {/* Description */}
          <div className="modal-field">
            <label className="modal-label">Description <span className="modal-required">*</span></label>
            <textarea
              className="modal-input modal-textarea"
              placeholder="What will students learn? What's covered?"
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={2000}
              rows={4}
            />
          </div>

          {/* Category + Subject */}
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Category <span className="modal-required">*</span></label>
              <select className="modal-input modal-select" value={category} onChange={e => setCategory(e.target.value)}>
                {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Subject <span className="modal-required">*</span></label>
              <input
                className="modal-input"
                placeholder="e.g. Differential Equations"
                value={subject}
                onChange={e => setSubject(e.target.value)}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="modal-field">
            <label className="modal-label">Tags <span className="modal-hint">(comma-separated)</span></label>
            <input
              className="modal-input"
              placeholder="e.g. Calculus, Integration, Limits"
              value={tagsInput}
              onChange={e => setTagsInput(e.target.value)}
            />
          </div>

          {/* Price + Duration */}
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Price <span className="modal-required">*</span></label>
              <div className="modal-prefix-wrap">
                <span className="modal-prefix">{symbol}</span>
                <input
                  className="modal-input modal-input--prefixed"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-field">
              <label className="modal-label">Duration</label>
              <select className="modal-input modal-select" value={duration} onChange={e => setDuration(Number(e.target.value))}>
                {DURATIONS.map(d => <option key={d} value={d}>{d} min</option>)}
              </select>
            </div>
          </div>

          {/* Format + Max students */}
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Format</label>
              <select className="modal-input modal-select" value={format} onChange={e => setFormat(e.target.value as typeof format)}>
                {FORMATS.map(f => <option key={f} value={f} style={{ textTransform: 'capitalize' }}>{f}</option>)}
              </select>
            </div>
            <div className="modal-field">
              <label className="modal-label">Max students</label>
              <input
                className="modal-input"
                type="number"
                min="1"
                max="50"
                value={maxStudents}
                onChange={e => setMaxStudents(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Status toggle */}
          <div className="modal-status-row">
            <span className="modal-label">Publish immediately?</span>
            <div className="modal-status-pills">
              <button
                type="button"
                className={`modal-status-pill${status === 'active' ? ' active' : ''}`}
                onClick={() => setStatus('active')}
              >Active</button>
              <button
                type="button"
                className={`modal-status-pill${status === 'draft' ? ' active' : ''}`}
                onClick={() => setStatus('draft')}
              >Save as draft</button>
            </div>
          </div>

          {error && <p className="modal-error">{error}</p>}

          <div className="modal-footer">
            <button type="button" className="modal-cancel-btn" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary modal-submit-btn" disabled={saving}>
              {saving ? (uploadProgress !== null ? `Uploading ${uploadProgress}%…` : 'Creating…') : 'Create Lesson'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
