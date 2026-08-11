import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Info } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import GlassCard from '../components/common/GlassCard'
import ErrorBanner from '../components/common/ErrorBanner'
import { SkeletonChart } from '../components/common/Skeletons'
import ForecastChart from '../components/charts/ForecastChart'
import { useDataset } from '../context/DataContext'
import { fetchForecast } from '../services/api'
import { useApiData } from '../hooks/useApiData'

const METRICS = [
  { value: 'revenue', label: 'Revenue' },
  { value: 'profit', label: 'Profit' },
  { value: 'cost', label: 'Expenses' },
]
const HORIZONS = [3, 6, 12]

export default function Forecasting() {
  const { datasetId, datasetSummary } = useDataset()
  const [metric, setMetric] = useState('revenue')
  const [horizon, setHorizon] = useState(6)

  const { data, loading, error } = useApiData(
    () => fetchForecast(datasetId, { metric, horizon }),
    [datasetId, metric, horizon]
  )

  if (!datasetId) return <Navigate to="/upload" replace />

  return (
    <AppLayout title="Forecasting" subtitle={datasetSummary?.filename ? `Source: ${datasetSummary.filename}` : undefined}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5">
          {METRICS.map((m) => (
            <button
              key={m.value}
              onClick={() => setMetric(m.value)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                metric === m.value ? 'bg-jade text-white' : 'glass-panel text-muted'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="mx-1 h-5 w-px bg-[var(--border)]" />
        <div className="flex gap-1.5">
          {HORIZONS.map((h) => (
            <button
              key={h}
              onClick={() => setHorizon(h)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                horizon === h ? 'bg-gold text-white' : 'glass-panel text-muted'
              }`}
            >
              Next {h}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorBanner message={error} className="mb-5" />}

      <GlassCard className="p-5 sm:p-6">
        {loading ? (
          <SkeletonChart height={340} />
        ) : (
          <>
            <ForecastChart points={data?.points || []} />
            <div className="mt-5 flex gap-3 rounded-xl border border-[var(--border)] p-4">
              <Info size={16} className="mt-0.5 shrink-0 text-muted" />
              <p className="text-sm leading-relaxed text-muted">{data?.summary}</p>
            </div>
          </>
        )}
      </GlassCard>

      <GlassCard className="mt-5 p-5 text-sm text-muted">
        <p className="mb-1.5 font-medium text-[var(--text)]">How this forecast works</p>
        <p className="leading-relaxed">
          Hope Era Insights fits a straight-line trend to your historical data and
          projects it forward. It's a transparent read on direction and pace — not a
          claim of statistical certainty. The shaded band reflects how much actual
          values have varied from that trend historically.
        </p>
      </GlassCard>
    </AppLayout>
  )
}
