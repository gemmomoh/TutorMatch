import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import HeroCarousel from './HeroCarousel'
import HeroVisual from './HeroVisual'
import { HugeiconsIcon } from '@hugeicons/react'
import { Search01Icon, StarIcon } from '@hugeicons/core-free-icons'
import { getStats, type SiteStats } from '../lib/api'

export default function Hero() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [search, setSearch] = useState('')
  const [stats, setStats] = useState<SiteStats | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    getStats().then(setStats).catch(() => {})
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) / (rect.width / 2)
    const dy = (e.clientY - cy) / (rect.height / 2)
    setTilt({ x: dx * 8, y: -dy * 6 })
  }, [])

  const handleMouseLeave = useCallback(() => setTilt({ x: 0, y: 0 }), [])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (search.trim()) navigate(`/dashboard?q=${encodeURIComponent(search.trim())}`)
  }

  return (
    <section
      className="hero-section"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <HeroCarousel />
      <div className="hero-inner">
        <div className="hero-content">
          <h1>
            Learn anything from <span>expert peers</span> who've been there
          </h1>

          <p className="hero-sub">
            Connect with verified tutors who aced the same courses you're in.
            Real students, real results — on your schedule.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <div className="hero-search-icon">
              <HugeiconsIcon icon={Search01Icon} size={18} strokeWidth={2} />
            </div>
            <input
              type="text"
              placeholder="Search by subject, tutor, or university..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" className="hero-search-btn">Search</button>
          </form>

          <div className="hero-stats">
            <div>
              <div className="hero-stat-value">
                {stats ? `${stats.tutorCount.toLocaleString()}+` : '—'}
              </div>
              <div className="hero-stat-label">Verified tutors</div>
            </div>
            <div className="hero-stat-divider" />
            <div>
              <div className="hero-stat-value">
                {stats ? `${stats.totalSessions.toLocaleString()}+` : '—'}
              </div>
              <div className="hero-stat-label">Sessions completed</div>
            </div>
            <div className="hero-stat-divider" />
            <div>
              <div className="hero-stat-value">
                4.9<HugeiconsIcon icon={StarIcon} size={14} style={{ verticalAlign: 'middle', marginLeft: 1 }} />
              </div>
              <div className="hero-stat-label">Average rating</div>
            </div>
          </div>
        </div>

        <HeroVisual tilt={tilt} />
      </div>
    </section>
  )
}
