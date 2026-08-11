import { useEffect, useRef, useState } from 'react'

/**
 * Animates from 0 (or the previous value) up to `value` over `duration` ms.
 * Renders through `format` so callers can keep currency/number formatting
 * in one place instead of re-deriving it from the animated float.
 */
export default function KPICounter({ value, format = (v) => Math.round(v).toLocaleString(), duration = 900, className = '' }) {
  const [display, setDisplay] = useState(0)
  const fromRef = useRef(0)
  const rafRef = useRef(null)

  useEffect(() => {
    const from = fromRef.current
    const to = typeof value === 'number' ? value : 0
    const start = performance.now()

    function tick(now) {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      // ease-out-expo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
      setDisplay(from + (to - from) * eased)
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        fromRef.current = to
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => rafRef.current && cancelAnimationFrame(rafRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <span className={`tabular ${className}`}>{format(display)}</span>
}
