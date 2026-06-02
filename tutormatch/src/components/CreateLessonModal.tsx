import { useState, useRef } from 'react'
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
          <button className="modal-close" onClick={onClose} disabled={saving}>✕</button>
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
