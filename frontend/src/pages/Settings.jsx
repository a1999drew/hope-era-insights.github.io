import { useNavigate } from 'react-router-dom'
import { Sun, Moon, Trash2, Server } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import GlassCard from '../components/common/GlassCard'
import { useTheme } from '../context/ThemeContext'
import { useDataset } from '../context/DataContext'
import { deleteDataset, API_BASE_URL } from '../services/api'

export default function Settings() {
  const { theme, setTheme } = useTheme()
  const { datasetId, datasetSummary, setDatasetId } = useDataset()
  const navigate = useNavigate()

  async function handleClearDataset() {
    if (datasetId) {
      try {
        await deleteDataset(datasetId)
      } catch {
        // Dataset may already be gone from the in-memory store -- fine either way.
      }
    }
    setDatasetId(null, null)
    navigate('/upload')
  }

  return (
    <AppLayout title="Settings" subtitle="Preferences for this browser">
      <div className="max-w-xl space-y-5">
        <GlassCard className="p-5">
          <p className="text-sm font-medium">Appearance</p>
          <p className="mt-0.5 text-sm text-muted">Choose how Hope Era Insights looks on this device.</p>
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setTheme('light')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                theme === 'light' ? 'bg-jade text-white' : 'glass-panel text-muted'
              }`}
            >
              <Sun size={15} /> Light
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                theme === 'dark' ? 'bg-jade text-white' : 'glass-panel text-muted'
              }`}
            >
              <Moon size={15} /> Dark
            </button>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <p className="text-sm font-medium">Active dataset</p>
          <p className="mt-0.5 text-sm text-muted">
            {datasetSummary?.filename
              ? `${datasetSummary.filename} · ${datasetSummary.row_count?.toLocaleString()} rows`
              : 'No dataset currently loaded.'}
          </p>
          <button
            onClick={handleClearDataset}
            disabled={!datasetId}
            className="btn-secondary mt-4 text-sm text-brick disabled:text-muted"
          >
            <Trash2 size={14} /> Clear dataset & start over
          </button>
        </GlassCard>

        <GlassCard className="p-5">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Server size={14} /> API connection
          </p>
          <p className="mt-1 break-all font-mono text-xs text-muted">{API_BASE_URL}</p>
          <p className="mt-2 text-xs text-muted">
            Set via the <code className="tabular">VITE_API_BASE_URL</code> environment variable at build time.
          </p>
        </GlassCard>
      </div>
    </AppLayout>
  )
}
