import { useState, useRef, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

type Mode = 'login' | 'signup'
type SignupStep = 'credentials' | 'profile'

export default function AuthPage({ mode: initialMode }: { mode: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [signupStep, setSignupStep] = useState<SignupStep>('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'signup' && signupStep === 'credentials') {
        // Step 1: create the account, then advance to profile step
        await createUserWithEmailAndPassword(auth, email, password)
        setSignupStep('profile')
        setLoading(false)
        return
      }

      if (mode === 'signup' && signupStep === 'profile') {
        // Step 2: save name + photo
        const user = auth.currentUser!
        let photoURL: string | undefined
        if (photo) {
          try {
            const formData = new FormData()
            formData.append('avatar', photo)
            const res = await fetch(`${API_BASE}/upload/avatar`, { method: 'POST', body: formData })
            if (res.ok) {
              const data = await res.json()
              photoURL = data.url
            }
          } catch {
            // Photo upload failed — continue without it
          }
        }
        await updateProfile(user, { displayName: name.trim() || null, photoURL: photoURL ?? null })
        // Reload forces onAuthStateChanged to re-fire so AuthContext syncs the new displayName/photoURL to MongoDB
        await user.reload()
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
      navigate('/dashboard')
    } catch (err: unknown) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    setError('')
    setLoading(true)
    try {
      await signInWithPopup(auth, googleProvider)
      navigate('/dashboard')
    } catch (err: unknown) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  function toggleMode() {
    setMode(mode === 'login' ? 'signup' : 'login')
    setSignupStep('credentials')
    setError('')
    setPhoto(null)
    setPhotoPreview(null)
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setPhoto(file)
    if (file) {
      const url = URL.createObjectURL(file)
      setPhotoPreview(url)
    } else {
      setPhotoPreview(null)
    }
  }

  return (
    <div className="auth-page">
      {/* Left panel — branded visual */}
      <div className="auth-visual">
        <div className="auth-visual-inner">
          <Link to="/" className="auth-visual-logo">
            <div className="nav-logo-mark">T</div>
            TutorMatch
          </Link>
          <div className="auth-visual-copy">
            <h2>Learn anything.<br />With the right person.</h2>
            <p>Connect with expert tutors across every subject — from calculus to code to creative writing.</p>
          </div>
          <div className="auth-visual-stats">
            <div className="auth-stat">
              <span className="auth-stat-num">12k+</span>
              <span className="auth-stat-label">Expert tutors</span>
            </div>
            <div className="auth-stat">
              <span className="auth-stat-num">98%</span>
              <span className="auth-stat-label">Satisfaction rate</span>
            </div>
            <div className="auth-stat">
              <span className="auth-stat-num">50+</span>
              <span className="auth-stat-label">Subjects</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="auth-panel">
        <div className="auth-form-wrapper">
          <Link to="/" className="auth-logo-mobile">
            <div className="nav-logo-mark">T</div>
            TutorMatch
          </Link>

          <h1 className="auth-title">
            {mode === 'login'
              ? 'Welcome back'
              : signupStep === 'credentials'
              ? 'Create your account'
              : 'Set up your profile'}
          </h1>
          <p className="auth-sub">
            {mode === 'login'
              ? 'Sign in to access your sessions and tutors.'
              : signupStep === 'credentials'
              ? 'Join thousands of students finding the perfect tutor.'
              : 'Add your name and a photo so tutors know who you are.'}
          </p>

          {/* Google button only on login or first signup step */}
          {(mode === 'login' || signupStep === 'credentials') && (
            <>
              <button
                className="auth-google-btn"
                onClick={handleGoogle}
                disabled={loading}
                type="button"
              >
                <GoogleIcon />
                Continue with Google
              </button>

              <div className="auth-divider">
                <span>or</span>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {/* Step 1 (signup) or login: email + password */}
            {(mode === 'login' || signupStep === 'credentials') && (
              <>
                <div className="auth-field">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    type="password"
                    placeholder={mode === 'signup' ? 'At least 6 characters' : '••••••••'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  />
                </div>
              </>
            )}

            {/* Step 2 (signup only): name + photo */}
            {mode === 'signup' && signupStep === 'profile' && (
              <>
                <div className="auth-field">
                  <label htmlFor="name">Full name</label>
                  <input
                    id="name"
                    type="text"
                    placeholder="Alex Johnson"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </div>
                <div className="auth-field">
                  <label>Profile photo <span className="auth-optional">(optional)</span></label>
                  <div className="auth-photo-row">
                    <button
                      type="button"
                      className="auth-photo-pick-btn"
                      onClick={() => photoInputRef.current?.click()}
                    >
                      {photoPreview ? (
                        <img src={photoPreview} alt="preview" className="auth-photo-preview" />
                      ) : (
                        <div className="auth-photo-placeholder">
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
                        </div>
                      )}
                    </button>
                    <span className="auth-photo-hint">
                      {photo ? photo.name : 'Click to upload a photo'}
                    </span>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handlePhotoChange}
                    />
                  </div>
                </div>
              </>
            )}

            {error && <p className="auth-error">{error}</p>}

            <button className="btn-primary auth-submit" type="submit" disabled={loading}>
              {loading
                ? 'Please wait…'
                : mode === 'login'
                ? 'Sign in'
                : signupStep === 'credentials'
                ? 'Continue'
                : 'Finish setup'}
            </button>

            {mode === 'signup' && signupStep === 'profile' && (
              <button
                type="button"
                className="auth-skip-btn"
                onClick={() => navigate('/dashboard')}
                disabled={loading}
              >
                Skip for now
              </button>
            )}
          </form>

          {signupStep === 'credentials' && (
            <p className="auth-switch">
              {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button className="auth-switch-btn" onClick={toggleMode} type="button">
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  )
}

function friendlyError(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code: string }).code
    if (code === 'auth/email-already-in-use') return 'This email is already registered.'
    if (code === 'auth/user-not-found') return 'No account found with this email.'
    if (code === 'auth/wrong-password') return 'Incorrect password.'
    if (code === 'auth/invalid-email') return 'Please enter a valid email.'
    if (code === 'auth/weak-password') return 'Password must be at least 6 characters.'
    if (code === 'auth/popup-closed-by-user') return ''
    if (code === 'auth/invalid-credential') return 'Invalid email or password.'
  }
  return 'Something went wrong. Please try again.'
}
