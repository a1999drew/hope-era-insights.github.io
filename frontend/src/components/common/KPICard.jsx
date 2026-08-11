import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react'
import KPICounter from './KPICounter'
import GlassCard from './GlassCard'

const TREND_STYLES = {
  up: { icon: ArrowUpRight, color: 'text-jade' },
  down: { icon: ArrowDownRight, color: 'text-brick' },
  flat: { icon: Minus, color: 'text-muted' },
}

export default function KPICard({ label, value, formatted, deltaPct, trend, periodLabel }) {
  const isCurrency = formatted?.startsWith('$')
  const { icon: TrendIcon, color } = TREND_STYLES[trend] || TREND_STYLES.flat

  return (
    <GlassCard className="p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-3 font-display text-2xl font-semibold sm:text-[28px]">
        {isCurrency && '$'}
        <KPICounter value={value} />
      </p>
      <div className="mt-2 flex items-center gap-1 text-xs">
        {deltaPct !== null && deltaPct !== undefined ? (
          <>
            <TrendIcon size={13} className={color} />
            <span className={`font-medium ${color}`}>{Math.abs(deltaPct)}%</span>
            <span className="text-muted">vs prior {periodLabel}</span>
          </>
        ) : (
          <span className="text-muted">No prior period to compare</span>
        )}
      </div>
    </GlassCard>
  )
}
