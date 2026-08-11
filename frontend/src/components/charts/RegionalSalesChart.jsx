import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import ChartTooltip from './ChartTooltip'

const SLICE_COLORS = ['#16B88A', '#D9A441', '#6C9BD1', '#5FDCB4', '#E4BE6D', '#8FB4DD']

export default function RegionalSalesChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="revenue"
          nameKey="region"
          cx="50%"
          cy="46%"
          innerRadius={62}
          outerRadius={98}
          paddingAngle={3}
          cornerRadius={6}
          strokeWidth={0}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={SLICE_COLORS[i % SLICE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip formatter={(v) => `$${v.toLocaleString()}`} />} />
        <Legend
          verticalAlign="bottom"
          height={36}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12 }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
