import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  UploadCloud,
  TrendingUp,
  FileOutput,
  Settings as SettingsIcon,
  X,
} from 'lucide-react'
import Logo from '../common/Logo'
import { useDataset } from '../../context/DataContext'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'Upload Center', icon: UploadCloud },
  { to: '/forecast', label: 'Forecasting', icon: TrendingUp },
  { to: '/reports', label: 'Export Center', icon: FileOutput },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
]

export default function Sidebar({ open, onClose }) {
  const { datasetSummary } = useDataset()

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[var(--border)] bg-[var(--surface-solid)] px-4 py-6 transition-transform duration-300 lg:static lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="mb-8 flex items-center justify-between px-1">
          <Logo />
          <button onClick={onClose} className="text-muted lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-jade/12 text-jade'
                    : 'text-muted hover:bg-[var(--surface)] hover:text-[var(--text)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`h-5 w-1 -ml-3 rounded-r-full transition-colors ${isActive ? 'bg-jade' : 'bg-transparent'}`}
                  />
                  <Icon size={17} strokeWidth={2} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-[var(--border)] px-3 py-3">
          <p className="text-[11px] uppercase tracking-wide text-muted">Active dataset</p>
          <p className="mt-1 truncate text-sm font-medium">
            {datasetSummary?.filename || 'None loaded'}
          </p>
          {datasetSummary?.row_count && (
            <p className="text-xs text-muted">{datasetSummary.row_count.toLocaleString()} rows</p>
          )}
        </div>
      </aside>
    </>
  )
}
