import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { FileText, FileSpreadsheet, Download, CheckCircle2 } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import GlassCard from '../components/common/GlassCard'
import ErrorBanner from '../components/common/ErrorBanner'
import { useDataset } from '../context/DataContext'
import { downloadReport, extractErrorMessage } from '../services/api'

const PDF_CONTENTS = [
  'Key metrics with period-over-period change',
  'Revenue trend chart',
  'Top products and regional breakdown tables',
  'Auto-generated insight summaries',
]
const EXCEL_CONTENTS = [
  'Formatted KPI summary sheet',
  'Sales trend data with a native line chart',
  'Top products with a native bar chart',
  'Regional sales breakdown',
  'The full cleaned dataset, for further analysis',
]

export default function Reports() {
  const { datasetId, datasetSummary } = useDataset()
  const [downloading, setDownloading] = useState(null)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(null)

  if (!datasetId) return <Navigate to="/upload" replace />

  async function handleDownload(kind) {
    setError(null)
    setDownloading(kind)
    setDone(null)
    try {
      await downloadReport(
        datasetId,
        kind,
        kind === 'pdf' ? 'hope-era-insights-report.pdf' : 'hope-era-insights-data.xlsx'
      )
      setDone(kind)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setDownloading(null)
    }
  }

  return (
    <AppLayout title="Export Center" subtitle={datasetSummary?.filename ? `Source: ${datasetSummary.filename}` : undefined}>
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} className="mb-5" />}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <GlassCard className="flex flex-col p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brick/12 text-brick">
            <FileText size={22} />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold">Executive PDF Report</h2>
          <p className="mt-1 text-sm text-muted">A polished, shareable summary of the whole analysis.</p>
          <ul className="mt-4 flex-1 space-y-2">
            {PDF_CONTENTS.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-jade" />
                {item}
              </li>
            ))}
          </ul>
          <button
            onClick={() => handleDownload('pdf')}
            disabled={downloading === 'pdf'}
            className="btn-primary mt-6"
          >
            <Download size={16} />
            {downloading === 'pdf' ? 'Preparing…' : 'Download PDF'}
          </button>
          {done === 'pdf' && <p className="mt-2 text-center text-xs text-jade">Downloaded.</p>}
        </GlassCard>

        <GlassCard className="flex flex-col p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-jade/12 text-jade">
            <FileSpreadsheet size={22} />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold">Excel Workbook</h2>
          <p className="mt-1 text-sm text-muted">The numbers behind every chart, ready to re-analyze.</p>
          <ul className="mt-4 flex-1 space-y-2">
            {EXCEL_CONTENTS.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-jade" />
                {item}
              </li>
            ))}
          </ul>
          <button
            onClick={() => handleDownload('excel')}
            disabled={downloading === 'excel'}
            className="btn-primary mt-6"
          >
            <Download size={16} />
            {downloading === 'excel' ? 'Preparing…' : 'Download Excel'}
          </button>
          {done === 'excel' && <p className="mt-2 text-center text-xs text-jade">Downloaded.</p>}
        </GlassCard>
      </div>
    </AppLayout>
  )
}
