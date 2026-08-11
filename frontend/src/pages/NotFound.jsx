import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import Logo from '../components/common/Logo'
import GlassCard from '../components/common/GlassCard'

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mesh-light px-6 dark:bg-mesh-dark">
      <GlassCard className="max-w-sm p-8 text-center">
        <div className="mb-4 flex justify-center">
          <Logo />
        </div>
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-jade/12 text-jade">
          <Compass size={22} />
        </div>
        <h1 className="mt-4 font-display text-xl font-semibold">Page not found</h1>
        <p className="mt-1.5 text-sm text-muted">This page doesn't exist, or the dashboard link has expired.</p>
        <Link to="/" className="btn-primary mt-6 inline-flex">
          Back to home
        </Link>
      </GlassCard>
    </div>
  )
}
