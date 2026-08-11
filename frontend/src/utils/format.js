export function formatCompactCurrency(value) {
  if (value === null || value === undefined) return ''
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `$${(value / 1_000).toFixed(0)}K`
  return `$${value.toFixed(0)}`
}

export function formatCurrency(value) {
  if (value === null || value === undefined) return '—'
  return `$${Number(value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`
}

export function formatShortDate(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' })
}

export function formatPercent(value, { withSign = true } = {}) {
  if (value === null || value === undefined) return '—'
  const sign = withSign && value > 0 ? '+' : ''
  return `${sign}${value}%`
}
