import { useState } from 'react'
import { updateProfile } from 'firebase/auth'
import { useAuth } from '../contexts/AuthContext'

export default function ProfilePage() {
  const { user, dbUser, loading: authLoading } = useAuth()

  const [editing, setEditing] = useState(false)
  const [nameInput, setNameInput] = useState(user?.displayName ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    if (!user) return
    setSaving(true)
    setError(null)
    try {
      await updateProfile(user, { displayName: nameInput.trim() || null })
      setEditing(false)
    } catch {
      setError('Failed to update name.')
    } finally {
      setSaving(false)
    }
  }

  const displayName = user?.displayName ?? dbUser?.displayName ?? user?.email?.split('@')[0] ?? 'User'
  const memberSince = dbUser?.createdAt
    ? new Date(dbUser.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    : '—'

  return (
    <div className="profile-page">
      {/* Header banner */}
      <div className="profile-banner">
        <div className="profile-banner-inner">
          {authLoading ? (
            <>
              <div className="skel-on-dark" style={{ width: 88, height: 88, borderRadius: '50%', flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                <div className="skel-on-dark" style={{ height: 28, width: 220 }} />
                <div className="skel-on-dark" style={{ height: 14, width: 180 }} />
                <div className="skel-on-dark" style={{ height: 24, width: 80, borderRadius: 20 }} />
              </div>
            </>
          ) : (
            <>
              <div className="profile-avatar-wrap">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="avatar" className="profile-avatar" referrerPolicy="no-referrer" />
                ) : (
                  <div className="profile-avatar profile-avatar-initial">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="profile-banner-info">
                <div className="profile-name-row">
                  {editing ? (
                    <div className="profile-name-edit-row">
                      <input
                        className="profile-name-input"
                        value={nameInput}
                        onChange={e => setNameInput(e.target.value)}
                        autoFocus
                        onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false) }}
                      />
                      <button className="profile-save-btn" onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving…' : 'Save'}
                      </button>
                      <button className="profile-cancel-btn" onClick={() => setEditing(false)} disabled={saving}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <h1 className="profile-display-name">{displayName}</h1>
                      <button className="profile-edit-btn" onClick={() => { setNameInput(user?.displayName ?? ''); setEditing(true) }}>
                        Edit
                      </button>
                    </>
                  )}
                </div>
                {error && <p className="profile-error">{error}</p>}
                <p className="profile-email">{user?.email}</p>
                <span className={`profile-role-badge ${dbUser?.role === 'tutor' ? 'tutor' : 'student'}`}>
                  {dbUser?.role === 'tutor' ? 'Tutor' : 'Student'}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="tutor-dash-body">
        <div className="profile-body-grid">
          {/* Account Details */}
          <div className="category-card profile-detail-card">
            <div className="profile-detail-card-inner">
              <h2 className="tutor-dash-section-title">Account Details</h2>
              <div className="tutor-profile-summary profile-summary-flat">
                {authLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="skel-profile-row">
                      <div className="skel" style={{ height: 13, width: '25%' }} />
                      <div className="skel" style={{ height: 13, width: '40%' }} />
                    </div>
                  ))
                ) : (
                  <>
                    <div className="tutor-profile-summary-row">
                      <span className="tutor-profile-label">Full name</span>
                      <span className="tutor-profile-value">{displayName}</span>
                    </div>
                    <div className="tutor-profile-summary-row">
                      <span className="tutor-profile-label">Email</span>
                      <span className="tutor-profile-value">{user?.email}</span>
                    </div>
                    <div className="tutor-profile-summary-row">
                      <span className="tutor-profile-label">Member since</span>
                      <span className="tutor-profile-value">{memberSince}</span>
                    </div>
                    <div className="tutor-profile-summary-row">
                      <span className="tutor-profile-label">Login provider</span>
                      <span className="tutor-profile-value" style={{ textTransform: 'capitalize' }}>
                        {user?.providerData[0]?.providerId.replace('.com', '') ?? '—'}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Stats 2×2 */}
          <div className="profile-stats-grid">
            {authLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="category-card profile-stat-card">
                  <div className="skel" style={{ height: 30, width: '50%', marginBottom: 8 }} />
                  <div className="skel" style={{ height: 13, width: '70%' }} />
                </div>
              ))
            ) : (
              <>
                <div className="category-card profile-stat-card">
                  <div className="tutor-stat-num">0</div>
                  <div className="tutor-stat-label">Lessons Booked</div>
                </div>
                <div className="category-card profile-stat-card">
                  <div className="tutor-stat-num">0</div>
                  <div className="tutor-stat-label">Upcoming</div>
                </div>
                <div className="category-card profile-stat-card">
                  <div className="tutor-stat-num">0</div>
                  <div className="tutor-stat-label">Completed</div>
                </div>
                <div className="category-card profile-stat-card profile-stat-highlight">
                  <div className="tutor-stat-num" style={{ textTransform: 'capitalize' }}>
                    {dbUser?.role ?? '—'}
                  </div>
                  <div className="tutor-stat-label">Account Type</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
