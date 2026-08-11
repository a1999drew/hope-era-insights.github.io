import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  UploadCloud,
  Sparkles,
  TrendingUp,
  FileOutput,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
} from 'lucide-react'
import Logo from '../components/common/Logo'
import ThemeToggle from '../components/common/ThemeToggle'
import DataSettleAnimation from '../components/common/DataSettleAnimation'
import KPICounter from '../components/common/KPICounter'
import GlassCard from '../components/common/GlassCard'
import ErrorBanner from '../components/common/ErrorBanner'
import { useDataset } from '../context/DataContext'
import { uploadSampleDataset, extractErrorMessage } from '../services/api'

const STEPS = [
  { title: 'Upload', desc: 'Drop in a CSV or Excel export from wherever your sales data already lives.', icon: UploadCloud },
  { title: 'Validate', desc: 'Columns are auto-detected and cleaned — dates parsed, currency symbols stripped, blanks handled.', icon: CheckCircle2 },
  { title: 'Analyze', desc: 'KPIs, trends, top products, regions, and customer growth are computed instantly.', icon: Sparkles },
  { title: 'Export', desc: 'Get a boardroom-ready PDF report or a formatted Excel workbook in one click.', icon: FileOutput },
]

const MODULES = [
  {
    title: 'Analytics Dashboard',
    desc: 'Revenue, profit, and expense KPIs with sales trend, top products, regional split, and customer growth — all in one view.',
    icon: LayoutDashboard,
  },
  {
    title: 'Forecasting',
    desc: 'A transparent trend projection of where revenue is headed over your next few periods, with a confidence range.',
    icon: TrendingUp,
  },
  {
    title: 'Export Center',
    desc: 'One-click executive PDF report and a multi-sheet Excel workbook with native charts, ready to share.',
    icon: FileOutput,
  },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { setDatasetId } = useDataset()
  const [loadingSample, setLoadingSample] = useState(false)
  const [error, setError] = useState(null)

  async function handleTrySample() {
    setLoadingSample(true)
    setError(null)
    try {
      const result = await uploadSampleDataset()
      setDatasetId(result.dataset.dataset_id, result.dataset)
      navigate('/dashboard')
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoadingSample(false)
    }
  }

  return (
    <div className="min-h-screen bg-mesh-light dark:bg-mesh-dark">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button onClick={() => navigate('/upload')} className="btn-secondary text-sm">
            Launch app
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-2 lg:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full glass-panel px-3 py-1 text-xs font-medium text-jade">
            <Sparkles size={12} /> File-based BI, zero setup
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Turn a messy spreadsheet into a{' '}
            <span className="text-jade">boardroom-ready</span> dashboard.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Upload a CSV or Excel file and Hope Era Insights instantly builds your
            KPIs, trends, forecasts, and an exportable report — no database, no
            setup, no waiting.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={() => navigate('/upload')} className="btn-primary">
              Upload your file <ArrowRight size={16} />
            </button>
            <button onClick={handleTrySample} disabled={loadingSample} className="btn-secondary">
              {loadingSample ? 'Loading demo…' : 'Try with sample data'}
            </button>
          </div>
          {error && <ErrorBanner message={error} onDismiss={() => setError(null)} className="mt-4 max-w-md" />}
          <p className="mt-4 text-xs text-muted">
            No signup. Files are processed in memory for this session only.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <GlassCard className="relative overflow-hidden p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted">Revenue, this period</p>
                <p className="mt-1 font-display text-3xl font-semibold">
                  $<KPICounter value={482900} />
                </p>
                <p className="mt-1 text-sm font-medium text-jade">↑ 18.4% vs last period</p>
              </div>
            </div>
            <DataSettleAnimation variant="hero" className="justify-center" />
            <p className="mt-6 text-center text-xs text-muted">
              Raw rows in, a clear trend out — every time you upload.
            </p>
          </GlassCard>
        </motion.div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center font-display text-2xl font-semibold sm:text-3xl">How it works</h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-muted">
          Four steps, end to end, every time you upload a file.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <GlassCard key={step.title} className="p-5">
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-jade/12 font-display text-xs font-semibold text-jade">
                  {i + 1}
                </span>
                <step.icon size={18} className="text-gold" />
              </div>
              <h3 className="font-display text-base font-semibold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center font-display text-2xl font-semibold sm:text-3xl">
          Everything you need, nothing you don't
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {MODULES.map((mod) => (
            <GlassCard key={mod.title} className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-jade/12 text-jade">
                <mod.icon size={20} />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">{mod.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{mod.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 py-16 text-center">
        <GlassCard className="px-8 py-12">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            Your spreadsheet is one upload away from a report.
          </h2>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => navigate('/upload')} className="btn-primary">
              Get started <ArrowRight size={16} />
            </button>
          </div>
        </GlassCard>
      </section>

      <footer className="border-t border-[var(--border)] px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
          <Logo />
          <p className="text-xs text-muted">Version 1 — file-based analytics, no database required.</p>
        </div>
      </footer>
    </div>
  )
}
