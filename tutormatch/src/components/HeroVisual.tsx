import { avatarUrl } from '../lib/utils'
import { HugeiconsIcon } from '@hugeicons/react'
import { StarIcon, Mortarboard01Icon, FlashIcon } from '@hugeicons/core-free-icons'

export default function HeroVisual({ tilt }: { tilt: { x: number; y: number } }) {
  const transform = `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) translateZ(0)`
  return (
    <div className="hero-visual" style={{ transform, transition: 'transform 0.12s ease-out' }}>
      <div className="hero-card">
        <div className="hero-card-header">
          <div className="tutor-avatar">
            {/*<img src={avatarUrl('Dr. Ngozi Adeyemi')} alt="Dr. Ngozi Adeyemi" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />*/}
            <img src={avatarUrl('Dr. Ngozi Adeyemi')} alt="Dr. Ngozi Adeyemi" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
          </div>
          <div>
            <div className="tutor-name">Boy. Chinedu Iroha</div>
            <div className="tutor-subject">Mathematics · Univ. of Lagos PhD</div>
          </div>
          <div className="tutor-rating">
            <HugeiconsIcon icon={StarIcon} size={14} style={{ verticalAlign: 'middle' }} /> 4.98
          </div>
        </div>

        <div className="hero-card-tags">
          <span className="tag tag-primary">Calculus</span>
          <span className="tag tag-primary">Linear Algebra</span>
          <span className="tag">Statistics</span>
          <span className="tag">Discrete Math</span>
        </div>

        <div className="hero-card-footer">
          <div className="tutor-rate">
            ₦65,000 <span>/ hour</span>
          </div>
          <button className="btn-book">Book Session</button>
        </div>
      </div>

      <div className="hero-badge hero-badge-left">
        <div className="badge-icon"><HugeiconsIcon icon={Mortarboard01Icon} size={24} /></div>
        <div>
          <div className="badge-value">12,000+</div>
          <div className="badge-label">Active students</div>
        </div>
      </div>

      <div className="hero-badge hero-badge-right">
        <div className="badge-icon"><HugeiconsIcon icon={FlashIcon} size={24} /></div>
        <div>
          <div className="badge-value">2 hrs</div>
          <div className="badge-label">Avg. response time</div>
        </div>
      </div>
    </div>
  )
}
