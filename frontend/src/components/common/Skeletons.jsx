export function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-[var(--surface-solid)] ${className}`} />
}

export function SkeletonChart({ height = 280 }) {
  const bars = [40, 65, 50, 80, 60, 90, 70, 55, 85, 95, 62, 78]
  return (
    <div className="flex items-end gap-2 px-2" style={{ height }}>
      {bars.map((h, i) => (
        <div
          key={i}
          className="flex-1 animate-pulse rounded-t-md bg-[var(--surface-solid)]"
          style={{ height: `${h}%`, animationDelay: `${i * 60}ms` }}
        />
      ))}
    </div>
  )
}

export function SkeletonKPICard() {
  return (
    <div className="card p-5">
      <SkeletonBlock className="h-3.5 w-20 mb-4" />
      <SkeletonBlock className="h-8 w-32 mb-2" />
      <SkeletonBlock className="h-3 w-16" />
    </div>
  )
}
