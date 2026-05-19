import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const { user, dbUser, signOut } = useAuth()
  const navigate = useNavigate()
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
        setConfirmDelete(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  async function handleSignOut() {
    setMenuOpen(false)
    await signOut()
    navigate('/')
  }

  async function handleDeleteAccount() {
    if (!user) return
    setDeleting(true)
    try {
      const idToken = await user.getIdToken()
      await fetch(`${API}/auth/account`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` },
      })
      await signOut()
      navigate('/')
    } catch {
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (search.trim()) navigate(`/?q=${encodeURIComponent(search.trim())}`)
  }

  const isTutor = dbUser?.role === 'tutor'

  return (
    <>
      <nav className={`nav${scrolled ? ' nav-scrolled' : ''}`}>
        <div className={`nav-inner${user ? ' nav-inner-auth' : ''}`}>
          <Link to={user ? '/dashboard' : '/'} className="nav-logo">
            <div className="nav-logo-mark">T</div>
            TutorMatch
          </Link>

          {user ? (
            <>
              <form className="nav-search-form" onSubmit={handleSearch}>
                <svg className="nav-search-icon" width="16" height="16" viewBox="0 0 20 20" fill="none">
                  <circle cx="8.5" cy="8.5" r="6" stroke="#9CA3AF" strokeWidth="1.8" />
                  <path d="M13 13l4 4" stroke="#9CA3AF" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <input
                  className="nav-search-input"
                  type="search"
                  placeholder="Search subjects, tutors…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </form>

              <div className="nav-actions">
                {!isTutor && (
                  <Link to="/become-tutor" className="nav-become-btn">
                    Become a Tutor
                  </Link>
                )}
                {isTutor && (
                  <Link to="/tutor/dashboard" className="nav-become-btn">
                    Tutor Dashboard
                  </Link>
                )}

                <div className="nav-user" ref={menuRef}>
                  <button
                    className="nav-avatar-btn"
                    onClick={() => { setMenuOpen(!menuOpen); setConfirmDelete(false) }}
                    aria-label="Account menu"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="avatar"
                        className="nav-avatar-img"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="nav-avatar-initial">
                        {(user.displayName ?? user.email ?? '?')[0].toUpperCase()}
                      </div>
                    )}
                  </button>

                  {menuOpen && (
                    <div className="nav-user-menu">
                      {!confirmDelete ? (
                        <>
                          <div className="nav-user-info">
                            <p className="nav-user-name">{user.displayName ?? 'Student'}</p>
                            <p className="nav-user-email">{user.email}</p>
                            {dbUser && (
                              <span className="nav-user-role-badge">
                                {dbUser.role === 'tutor' ? '🎓 Tutor' : '📚 Student'}
                              </span>
                            )}
                          </div>
                          <hr className="nav-menu-divider" />
                          <Link to="/dashboard" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                            Dashboard
                          </Link>
                          <Link to="/profile" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                            My Profile
                          </Link>
                          <Link to="/bookings" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                            My Bookings
                          </Link>
                          <hr className="nav-menu-divider" />
                          <button className="nav-menu-item nav-signout" onClick={handleSignOut}>
                            Sign out
                          </button>
                          <button
                            className="nav-menu-item nav-delete-account"
                            onClick={() => setConfirmDelete(true)}
                          >
                            Delete account
                          </button>
                        </>
                      ) : (
                        <div className="nav-delete-confirm">
                          <p className="nav-delete-title">Delete account?</p>
                          <p className="nav-delete-desc">
                            This permanently removes your account and all data. This cannot be undone.
                          </p>
                          <div className="nav-delete-actions">
                            <button
                              className="nav-delete-cancel"
                              onClick={() => setConfirmDelete(false)}
                              disabled={deleting}
                            >
                              Cancel
                            </button>
                            <button
                              className="nav-delete-confirm-btn"
                              onClick={handleDeleteAccount}
                              disabled={deleting}
                            >
                              {deleting ? 'Deleting…' : 'Yes, delete'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="nav-links">
                <a href="#">Find Tutors</a>
                <a href="#">Become a Tutor</a>
              </div>
              <div className="nav-actions">
                <Link to="/login" className="btn-ghost">Log in</Link>
                <Link to="/signup" className="btn-primary">Sign Up</Link>
              </div>
            </>
          )}
        </div>
      </nav>
    </>
  )
}
