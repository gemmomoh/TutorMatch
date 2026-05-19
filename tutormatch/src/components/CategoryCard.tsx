import { Link } from 'react-router-dom'
import { slugify } from '../lib/utils'
import { categoryColors, categoryTutors } from '../data/categories'
import TutorAvatarCarousel from './TutorAvatarCarousel'
import type { Category } from '../types'

export default function CategoryCard({ cat }: { cat: Category }) {
  const color = categoryColors[cat.name] || 'var(--primary)'
  const tutors = categoryTutors[cat.name] || []
  return (
    <Link to={`/subjects/${slugify(cat.name)}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <div className="category-card">
        <div className="category-card-accent" style={{ background: color }} />
        <div className="category-card-body">
          <div className="category-name">{cat.name}</div>
          <div className="category-count">{cat.count}</div>
          <div className="category-tags">
            {cat.tags.map(t => (
              <span key={t} className="category-tag" style={{ '--chip-color': color } as React.CSSProperties}>{t}</span>
            ))}
          </div>
        </div>
        <div className="category-card-footer">
          <TutorAvatarCarousel tutors={tutors} />
        </div>
      </div>
    </Link>
  )
}
