export default function HowItWorks() {
  const steps = [
    {
      n: '01',
      title: 'Search your subject',
      desc: 'Browse hundreds of verified tutors by subject, university, price range, or availability. Read reviews from real students.',
    },
    {
      n: '02',
      title: 'Book a session',
      desc: 'Pick a time that works for you. Sessions happen live via our built-in video platform — no third-party tools needed.',
    },
    {
      n: '03',
      title: 'Ace your goals',
      desc: "Learn from someone who's been exactly where you are. Track your progress and rebook anytime with one click.",
    },
  ]

  return (
    <section className="section how-section">
      <div className="section-inner">
        <div className="section-header">
          <div className="section-eyebrow">How TutorMatch works</div>
          <h2 className="section-title">Three steps to your first session</h2>
          <p className="section-desc">
            We made it ridiculously simple to go from "I need help" to
            actually getting it.
          </p>
        </div>

        <div className="steps-grid">
          <div className="steps-connector" />
          {steps.map((s) => (
            <div className="step" key={s.n}>
              <div className="step-number">{s.n}</div>
              <div className="step-title">{s.title}</div>
              <p className="step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
