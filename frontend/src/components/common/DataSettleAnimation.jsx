import { motion } from 'framer-motion'
import { useMemo } from 'react'

const HEIGHTS = [34, 52, 40, 68, 58, 82, 74, 96]

/**
 * The visual metaphor for the whole product: messy rows settle into a
 * clean, ordered trend. Used large on the landing hero, and small (as
 * `variant="compact"`) wherever the app is processing/loading data, so
 * the same motion ties the marketing page to the product itself.
 */
export default function DataSettleAnimation({ variant = 'hero', className = '' }) {
  const chips = useMemo(
    () =>
      HEIGHTS.map((h, i) => ({
        height: h,
        rotation: (i % 2 === 0 ? -1 : 1) * (8 + ((i * 37) % 14)),
        delay: i * 0.055,
      })),
    []
  )

  const barWidth = variant === 'hero' ? 22 : 10
  const gap = variant === 'hero' ? 12 : 6
  const maxH = variant === 'hero' ? 96 : 40
  const scale = variant === 'hero' ? 1 : maxH / 96

  return (
    <div
      className={`flex items-end ${className}`}
      style={{ gap, height: maxH }}
      aria-hidden="true"
    >
      {chips.map((chip, i) => (
        <motion.div
          key={i}
          initial={{ y: 10, opacity: 0, rotate: chip.rotation }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{
            delay: chip.delay,
            duration: 0.7,
            ease: [0.16, 1, 0.3, 1],
            repeat: variant === 'compact' ? Infinity : 0,
            repeatDelay: 1.1,
            repeatType: 'reverse',
          }}
          style={{
            width: barWidth,
            height: chip.height * scale,
            borderRadius: 5,
          }}
          className={
            i === HEIGHTS.length - 2 || i === HEIGHTS.length - 1
              ? 'bg-gold'
              : 'bg-jade'
          }
        />
      ))}
    </div>
  )
}
