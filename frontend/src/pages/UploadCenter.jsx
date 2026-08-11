import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { UploadCloud, FileSpreadsheet, ArrowRight, Sparkles, Clock, Trash2 } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import GlassCard from '../components/common/GlassCard'
import ErrorBanner from '../components/common/ErrorBanner'
import DataSettleAnimation from '../components/common/DataSettleAnimation'
import { useDataset } from '../context/DataContext'
import { uploadDataset, uploadSampleDataset, extractErrorMessage, fetchRecentDatasets, deleteDataset } from '../services/api'
import { useApiData } from '../hooks/useApiData'

const ACCEPTED = {
  'text/csv': ['.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
}

export default function UploadCenter() {
  const navigate = useNavigate()
  const { setDatasetId } = useDataset()
  const [status, setStatus] = useState('idle') // idle | uploading | processing | done
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const { data: recent, loading: recentLoading, reload: reloadRecent } = useApiData(fetchRecentDatasets, [])

  const runUpload = useCallback(async (file) => {
    setError(null)
    setResult(null)
    setStatus('uploading')
    setProgress(0)
    try {
      const data = await uploadDataset(file, (pct) => {
        setProgress(pct)
        if (pct >= 100) setStatus('processing')
      })
      setResult(data)
      setStatus('done')
      setDatasetId(data.dataset.dataset_id, data.dataset)
      reloadRecent()
    } catch (err) {
      setError(extractErrorMessage(err))
      setStatus('idle')
    }
  }, [setDatasetId, reloadRecent])

  const onDrop = useCallback(
    (accepted, rejected) => {
      if (rejected?.length) {
        setError('That file type is not supported. Please upload a CSV or Excel file (.csv, .xlsx, .xls).')
        return
      }
      if (accepted?.[0]) runUpload(accepted[0])
    },
    [runUpload]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    multiple: false,
    maxSize: 15 * 1024 * 1024,
  })

  async function handleTrySample() {
    setError(null)
    setResult(null)
    setStatus('processing')
    try {
      const data = await uploadSampleDataset()
      setResult(data)
      setStatus('done')
      setDatasetId(data.dataset.dataset_id, data.dataset)
      reloadRecent()
    } catch (err) {
      setError(extractErrorMessage(err))
      setStatus('idle')
    }
  }

  async function handleDeleteRecent(id, e) {
    e.stopPropagation()
    try {
      await deleteDataset(id)
      reloadRecent()
    } catch {
      // Non-critical -- the list just won't refresh this once.
    }
  }

  return (
    <AppLayout title="Upload Center" subtitle="Bring in a spreadsheet to build your dashboard">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {error && <ErrorBanner message={error} onDismiss={() => setError(null)} className="mb-5" />}

          <GlassCard
            {...getRootProps()}
            className={`cursor-pointer border-2 border-dashed px-8 py-14 text-center transition-colors ${
              isDragActive ? 'border-jade bg-jade/5' : 'border-[var(--border)]'
            }`}
          >
            <input {...getInputProps()} />
            <AnimatePresence mode="wait">
              {status === 'idle' && (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-jade/12 text-jade">
                    <UploadCloud size={26} />
                  </div>
                  <p className="mt-4 font-display text-lg font-semibold">
                    {isDragActive ? 'Drop it right here' : 'Drag & drop your file here'}
                  </p>
                  <p className="mt-1 text-sm text-muted">or click to browse — CSV, XLSX, or XLS, up to 15MB</p>
                </motion.div>
              )}
              {(status === 'uploading' || status === 'processing') && (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <DataSettleAnimation variant="compact" className="mx-auto justify-center" />
                  <p className="mt-4 font-display text-base font-medium">
                    {status === 'uploading' ? `Uploading… ${progress}%` : 'Cleaning and analyzing your data…'}
                  </p>
                  {status === 'uploading' && (
                    <div className="mx-auto mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-[var(--surface-solid)]">
                      <div className="h-full bg-jade transition-all duration-200" style={{ width: `${progress}%` }} />
                    </div>
                  )}
                </motion.div>
              )}
              {status === 'done' && result && (
                <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-jade/12 text-jade">
                    <FileSpreadsheet size={26} />
                  </div>
                  <p className="mt-4 font-display text-lg font-semibold">{result.dataset.filename}</p>
                  <p className="mt-1 text-sm text-muted">
                    {result.dataset.row_count.toLocaleString()} rows &middot; {result.dataset.column_count} columns
                    {result.dataset.date_range && (
                      <> &middot; {result.dataset.date_range.start} to {result.dataset.date_range.end}</>
                    )}
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate('/dashboard')
                    }}
                    className="btn-primary mt-5"
                  >
                    Go to Dashboard <ArrowRight size={16} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>

          {status === 'idle' && (
            <button
              onClick={handleTrySample}
              className="btn-ghost mx-auto mt-4 flex items-center gap-1.5 text-sm"
            >
              <Sparkles size={14} /> Or try it instantly with sample data
            </button>
          )}

          {result?.dataset?.warnings?.length > 0 && (
            <GlassCard className="mt-5 p-5">
              <p className="mb-2 text-sm font-medium">Heads up, while cleaning your file:</p>
              <ul className="space-y-1 text-sm text-muted">
                {result.dataset.warnings.map((w, i) => (
                  <li key={i}>&bull; {w}</li>
                ))}
              </ul>
            </GlassCard>
          )}

          {result?.preview?.length > 0 && (
            <GlassCard className="mt-5 overflow-x-auto p-5">
              <p className="mb-3 text-sm font-medium">Preview — first {result.preview.length} rows</p>
              <table className="w-full min-w-[480px] text-left text-xs tabular">
                <thead>
                  <tr className="border-b border-[var(--border)] text-muted">
                    {Object.keys(result.preview[0]).map((col) => (
                      <th key={col} className="whitespace-nowrap py-2 pr-4 font-medium">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.preview.map((row, i) => (
                    <tr key={i} className="border-b border-[var(--border)] last:border-0">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="whitespace-nowrap py-2 pr-4">
                          {String(val ?? '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </GlassCard>
          )}
        </div>

        <div>
          <GlassCard className="p-5">
            <p className="mb-1 flex items-center gap-2 text-sm font-medium">
              <Clock size={15} /> Recent uploads
            </p>
            <p className="mb-4 text-xs text-muted">Kept in memory for this server session.</p>
            {recentLoading && <p className="text-sm text-muted">Loading…</p>}
            {!recentLoading && (!recent || recent.length === 0) && (
              <p className="text-sm text-muted">Nothing uploaded yet this session.</p>
            )}
            <ul className="space-y-1">
              {recent?.map((d) => (
                <li key={d.dataset_id}>
                  <button
                    onClick={() => {
                      setDatasetId(d.dataset_id, d)
                      navigate('/dashboard')
                    }}
                    className="group flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-[var(--surface)]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{d.filename}</span>
                      <span className="text-xs text-muted">{d.row_count.toLocaleString()} rows</span>
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => handleDeleteRecent(d.dataset_id, e)}
                      className="shrink-0 rounded p-1 text-muted opacity-0 transition-opacity hover:text-brick group-hover:opacity-100"
                      aria-label="Remove"
                    >
                      <Trash2 size={14} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard className="mt-5 p-5 text-sm text-muted">
            <p className="mb-2 font-medium text-[var(--text)]">What Hope Era Insights looks for</p>
            <p className="leading-relaxed">
              At minimum, a date column and a revenue/sales column. Add product, region,
              customer, or quantity columns and the matching dashboard widgets unlock
              automatically.
            </p>
          </GlassCard>
        </div>
      </div>
    </AppLayout>
  )
}
