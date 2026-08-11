import { AlertTriangle, X } from 'lucide-react'

export default function ErrorBanner({ message, onDismiss, className = '' }) {
  if (!message) return null
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-brick/30 bg-brick/10 px-4 py-3 text-sm text-brick ${className}`}
      role="alert"
    >
      <AlertTriangle size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1 leading-relaxed">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 opacity-70 hover:opacity-100" aria-label="Dismiss">
          <X size={16} />
        </button>
      )}
    </div>
  )
}
