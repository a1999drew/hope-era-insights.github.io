import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from 'recharts'
import ChartTooltip from './ChartTooltip'
import { formatCompactCurrency, formatShortDate } from '../../utils/format'

export default function ForecastChart({ points }) {
  const data = points.map((p) => ({
    ...p,
    band: p.lower_band != null && p.upper_band != null ? [p.lower_band, p.upper_band] : null,
  }))
  const lastActualPeriod = [...points].reverse().find((p) => p.actual !== null)?.period

  return (
    <ResponsiveContainer width="100%" height={340}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="period"
          tickFormatter={formatShortDate}
          tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
          axisLine={{ stroke: 'var(--border)' }}
          tickLine={false}
        />
        <YAxis
          tickFormatter={formatCompactCurrency}
          tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
          axisLine={false}
          tickLine={false}
          width={52}
        />
        <Tooltip
          content={
            <ChartTooltip
              formatter={(v) => (Array.isArray(v) ? null : `$${Math.round(v).toLocaleString()}`)}
              labelFormatter={formatShortDate}
            />
          }
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {lastActualPeriod && (
          <ReferenceLine
            x={lastActualPeriod}
            stroke="var(--text-muted)"
            strokeDasharray="4 4"
            label={{ value: 'Today', position: 'insideTopRight', fontSize: 10, fill: 'var(--text-muted)' }}
          />
        )}
        <Area
          dataKey="band"
          name="Confidence range"
          stroke="none"
          fill="#D9A441"
          fillOpacity={0.12}
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey="actual"
          name="Actual"
          stroke="#16B88A"
          strokeWidth={2.5}
          dot={false}
          connectNulls={false}
        />
        <Line
          type="monotone"
          dataKey="forecast"
          name="Forecast"
          stroke="#D9A441"
          strokeWidth={2.5}
          strokeDasharray="6 4"
          dot={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
