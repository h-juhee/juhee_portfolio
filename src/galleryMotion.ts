export type GalleryMotion = { position: number; target: number; velocity: number; timestamp: number }

export function galleryLayoutPosition(position: number, lastCard: number) {
  if (lastCard < 1) return position
  const start = Math.max(0, 1 - position)
  const end = Math.max(0, 1 - (lastCard - position))
  return position + .85 * start - .45 * end
}

export function advanceGallery(motion: GalleryMotion, now: number, reduced: boolean, lastCard: number) {
  const elapsed = Math.min(.05, Math.max(0, (now - motion.timestamp) / 1000))
  motion.timestamp = Math.max(motion.timestamp, now)
  if (reduced) {
    motion.position = motion.target
    motion.velocity = 0
    return
  }

  // A critically damped spring preserves velocity when new wheel input arrives.
  const rate = 16
  const error = motion.position - motion.target
  const decay = Math.exp(-rate * elapsed)
  const slope = motion.velocity + rate * error
  motion.position = motion.target + (error + slope * elapsed) * decay
  motion.velocity = (motion.velocity - rate * slope * elapsed) * decay

  if (motion.position < 0 || motion.position > lastCard) {
    motion.position = Math.max(0, Math.min(lastCard, motion.position))
    motion.velocity = 0
  }

  if (Math.abs(motion.position - motion.target) < .00015 && Math.abs(motion.velocity) < .002) {
    motion.position = motion.target
    motion.velocity = 0
  }
}

