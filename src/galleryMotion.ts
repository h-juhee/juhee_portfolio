export type GalleryMotion = { position: number; target: number; velocity: number; timestamp: number }

export function galleryLayoutPosition(position: number, lastCard: number) {
  if (lastCard < 1) return position
  if (lastCard === 1) return .4 + position * .2
  // Ease the edge framing into the main track without a sudden change in speed.
  const start = Math.max(0, 1 - position / 1.8)
  const end = Math.max(0, 1 - (lastCard - position) / 1.1)
  return position + .85 * start ** 2 - .45 * end ** 2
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
  const rate = 22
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

export function galleryRibbonDepth(offset: number) {
  return -.32 * Math.exp(-offset * offset * 1.25)
}
