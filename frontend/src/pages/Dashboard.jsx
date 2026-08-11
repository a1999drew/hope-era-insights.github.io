import { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { UploadCloud } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import GlassCard from '../components/common/GlassCard'
import KPICard from '../components/common/KPICard'
import InsightCard from '../components/common/InsightCard'
import ErrorBanner from '../components/common/ErrorBanner'
import { SkeletonKPICard, SkeletonChart } from '../components/common/Skeletons'
import SalesTrendChart from '../components/charts/SalesTrendChart'
import TopProductsChart from '../components/charts/TopProductsChart'
import RegionalSalesChart from '../components/charts/RegionalSalesChart'
import CustomerGrowthChart from '../components/charts/CustomerGrowthChart'
import { useDataset } from '../context/DataContext'
import { fetchKPIs, fetchChart, fetchInsights } from '../services/api'
import { useApiData } from '../hooks/useApiData'

export default function Dashboard() {
  const { datasetId, datasetSummary } = useDataset()
  const [showProfit, setShowProfit] = useState(true)
  const [showExpenses, setShowExpenses] = useState(false)

  const { data: kpiData, loading: kpiLoading, error: kpiError } = useApiData(
    () => fetchKPIs(datasetId),
    [datasetId]
  )
  const { data: trendData, loading: trendLoading } = useApiData(
    () => fetchChart(datasetId, 'sales-trend'),
    [datasetId]
  )
  const { data: productsData, loading: productsLoading } = useApiData(
    () => fetchChart(datasetId, 'top-products'),
    [datasetId]
  )
  const { data: regionalData, loading: regionalLoading } = useApiData(
    () => fetchChart(datasetId, 'regional-sales'),
    [datasetId]
  )
  const { data: customerData, loading: customerLoading } = useApiData(
    () => fetchChart(datasetId, 'customer-growth'),
    [datasetId]
  )
  const { data: insightsData, loading: insightsLoading } = useApiData(
    () => fetchInsights(datasetId),
    [datasetId]
  )

  if (!datasetId) return <Navigate to="/upload" replace />

  return (
    <AppLayout
      title="Analytics Dashboard"
      subtitle={datasetSummary?.filename ? `Source: ${datasetSummary.filename}` : undefined}
      actions={
        <Link to="/upload" className="btn-secondary hidden text-sm sm:inline-flex">
          <UploadCloud size={15} /> New upload
        </Link>
      }
    >
      {kpiError && <ErrorBanner message={kpiError} className="mb-6" />}

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiLoading && Array.from({ length: 4 }).map((_, i) => <SkeletonKPICard key={i} />)}
        {kpiData?.kpis.map((kpi) => (
          <KPICard key={kpi.label} {...kpi} deltaPct={kpi.delta_pct} periodLabel={kpiData.period_label} />
        ))}
      </div>

      {/* Sales trend */}
      <GlassCard className="mt-6 p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold">Sales Trend</h2>
            <p className="text-sm text-muted">Revenue over time{showProfit ? ', with profit' : ''}{showExpenses ? ' and expenses' : ''}</p>
          </div>
          <div className="flex gap-2 text-xs">
            <button
              onClick={() => setShowProfit((v) => !v)}
              className={`rounded-full px-3 py-1.5 font-medium transition-colors ${showProfit ? 'bg-gold/15 text-gold-deep dark:text-gold' : 'glass-panel text-muted'}`}
            >
              Profit
            </button>
            <button
              onClick={() => setShowExpenses((v) => !v)}
              className={`rounded-full px-3 py-1.5 font-medium transition-colors ${showExpenses ? 'bg-ice/15 text-ice-deep dark:text-ice' : 'glass-panel text-muted'}`}
            >
              Expenses
            </button>
          </div>
        </div>
        {trendLoading ? <SkeletonChart /> : <SalesTrendChart data={trendData?.series || []} showProfit={showProfit} showExpenses={showExpenses} />}
      </GlassCard>

      {/* Insights */}
      <GlassCard className="mt-6 p-5 sm:p-6">
        <h2 className="mb-4 font-display text-base font-semibold">Insights</h2>
        {insightsLoading && <SkeletonChart height={140} />}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {insightsData?.insights.map((card) => (
            <InsightCard key={card.id} {...card} />
          ))}
        </div>
      </GlassCard>

      {/* Secondary charts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {(productsLoading || productsData?.meta?.available) && (
          <GlassCard className="p-5 sm:p-6">
            <h2 className="mb-4 font-display text-base font-semibold">Top Products</h2>
            {productsLoading ? <SkeletonChart /> : <TopProductsChart data={productsData.series} />}
          </GlassCard>
        )}

        {(regionalLoading || regionalData?.meta?.available) && (
          <GlassCard className="p-5 sm:p-6">
            <h2 className="mb-4 font-display text-base font-semibold">Regional Sales</h2>
            {regionalLoading ? <SkeletonChart /> : <RegionalSalesChart data={regionalData.series} />}
          </GlassCard>
        )}

        {(customerLoading || customerData?.meta?.available) && (
          <GlassCard className="p-5 sm:p-6 lg:col-span-2">
            <h2 className="mb-4 font-display text-base font-semibold">Customer Growth</h2>
            {customerLoading ? <SkeletonChart /> : <CustomerGrowthChart data={customerData.series} />}
          </GlassCard>
        )}
      </div>
    </AppLayout>
  )
}
