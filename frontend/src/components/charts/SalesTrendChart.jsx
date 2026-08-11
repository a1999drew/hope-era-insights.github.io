import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import ChartTooltip from './ChartTooltip'
import { formatCompactCurrency, formatShortDate } from '../../utils/format'

export default function SalesTrendChart({ data, showProfit, showExpenses }) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16B88A" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#16B88A" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="fillProfit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D9A441" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#D9A441" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="fillExpenses" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6C9BD1" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#6C9BD1" stopOpacity={0} />
          </linearGradient>
        </defs>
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
            <ChartTooltip formatter={(v) => `$${v.toLocaleString()}`} labelFormatter={formatShortDate} />
          }
        />
        {(showProfit || showExpenses) && <Legend wrapperStyle={{ fontSize: 12 }} />}
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke="#16B88A"
          strokeWidth={2.5}
          fill="url(#fillRevenue)"
        />
        {showProfit && (
          <Area
            type="monotone"
            dataKey="profit"
            name="Profit"
            stroke="#D9A441"
            strokeWidth={2}
            fill="url(#fillProfit)"
          />
        )}
        {showExpenses && (
          <Area
            type="monotone"
            dataKey="expenses"
            name="Expenses"
            stroke="#6C9BD1"
            strokeWidth={2}
            fill="url(#fillExpenses)"
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  )
}
