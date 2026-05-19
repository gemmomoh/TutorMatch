import { useState, useEffect, useRef } from 'react'
import { avatarUrl } from '../lib/utils'

const VISIBLE_AVATARS = 4

export default function TutorAvatarCarousel({ tutors }: { tutors: string[] }) {
  const [indices, setIndices] = useState(() =>
    Array.from({ length: VISIBLE_AVATARS }, (_, i) => i % tutors.length)
  )
  const [swapSlot, setSwapSlot] = useState<number | null>(null)
  const nextRef = useRef(VISIBLE_AVATARS % tutors.length)
  const slotRef = useRef(0)

  useEffect(() => {
    const id = setInterval(() => {
      const slot = slotRef.current
      slotRef.current = (slotRef.current + 1) % VISIBLE_AVATARS
      const nextIdx = nextRef.current
      setSwapSlot(slot)
      setTimeout(() => {
        setIndices(prev => {
          const updated = [...prev]
          updated[slot] = nextIdx
          return updated
        })
        nextRef.current = (nextIdx + 1) % tutors.length
        setSwapSlot(null)
      }, 350)
    }, 2200)
    return () => clearInterval(id)
  }, [tutors.length])

  const extra = tutors.length - VISIBLE_AVATARS

  return (
    <div className="cat-avatars">
      <div className="cat-avatars-row">
        {indices.map((tutorIdx, slot) => (
          <div
            key={slot}
            className={`cat-avatar${swapSlot === slot ? ' cat-avatar-swap' : ''}`}
          >
            <img src={avatarUrl(tutors[tutorIdx])} alt={tutors[tutorIdx]} />
          </div>
        ))}
      </div>
      {extra > 0 && <span className="cat-avatars-more">+{extra}</span>}
    </div>
  )
}
