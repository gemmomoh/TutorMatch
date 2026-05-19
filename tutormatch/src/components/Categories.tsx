import { categories } from '../data/categories'
import CategoryCard from './CategoryCard'

export default function Categories() {
  return (
    <section className="section categories-section">
      <div className="section-inner">
        <div className="section-header">
          <div className="section-eyebrow">Browse by subject</div>
          <h2 className="section-title">Find a tutor in any subject</h2>
          <p className="section-desc">
            From calculus to coding, our tutors have expertise across every field.
            Pick a category and get matched in minutes.
          </p>
        </div>

        <div className="categories-grid">
          {categories.map((cat) => (
            <CategoryCard key={cat.name} cat={cat} />
          ))}
        </div>
      </div>
    </section>
  )
}
