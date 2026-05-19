import { useState, useEffect, useCallback } from 'react'

// Curated fallback images (education / technology) — used when no API key is set
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=1920&q=80&fit=crop',
  'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1920&q=80&fit=crop',
]

function useCarouselImages() {
  const [images, setImages] = useState<string[]>(FALLBACK_IMAGES)

  useEffect(() => {
    const key = import.meta.env.VITE_UNSPLASH_ACCESS_KEY
    if (!key) return

    fetch(
      `https://api.unsplash.com/photos/random?query=education+technology+university&count=6&orientation=landscape&client_id=${key}`
    )
      .then((r) => r.json())
      .then((data: Array<{ urls: { regular: string } }>) => {
        if (Array.isArray(data) && data.length) {
          setImages(data.map((p) => p.urls.regular))
        }
      })
      .catch(() => {/* keep fallbacks */})
  }, [])

  return images
}

export default function HeroCarousel() {
  const images = useCarouselImages()
  const [active, setActive] = useState(0)
  const [fading, setFading] = useState(false)

  const goTo = useCallback(
    (idx: number) => {
      if (idx === active) return
      setFading(true)
      setTimeout(() => {
        setActive(idx)
        setFading(false)
      }, 400)
    },
    [active]
  )

  useEffect(() => {
    const id = setInterval(() => {
      goTo((active + 1) % images.length)
    }, 5000)
    return () => clearInterval(id)
  }, [active, images.length, goTo])

  return (
    <div className="hero-carousel" aria-hidden="true">
      {images.map((src, i) => (
        <div
          key={src}
          className={`hero-carousel-slide${i === active ? ' is-active' : ''}${i === active && fading ? ' is-fading' : ''}`}
          style={{ backgroundImage: `url(${src})` }}
        />
      ))}
      <div className="hero-carousel-overlay" />
      <div className="hero-carousel-dots">
        {images.map((_, i) => (
          <button
            key={i}
            className={`hero-carousel-dot${i === active ? ' is-active' : ''}`}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
