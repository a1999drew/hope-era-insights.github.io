import { TrendingUp, TrendingDown, Info, AlertTriangle } from 'lucide-react'

const TONE_STYLES = {
  positive: { icon: TrendingUp, bg: 'bg-jade/12', text: 'text-jade' },
  negative: { icon: TrendingDown, bg: 'bg-brick/12', text: 'text-brick' },
  warning: { icon: AlertTriangle, bg: 'bg-gold/15', text: 'text-gold-deep dark:text-gold' },
  neutral: { icon: Info, bg: 'bg-ice/15', text: 'text-ice-deep dark:text-ice' },
}

export default function InsightCard({ tone = 'neutral', title, detail }) {
  const { icon: Icon, bg, text } = TONE_STYLES[tone] || TONE_STYLES.neutral
  return (
    <div className="flex gap-3 rounded-xl border border-[var(--border)] p-4">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bg} ${text}`}>
        <Icon size={15} />
      </span>
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-muted">{detail}</p>
      </div>
    </div>
  )
}
