import { Link } from 'react-router-dom'

export default function Logo({ className = '', linkTo = '/' }) {
  return (
    <Link to={linkTo} className={`flex items-center gap-2.5 ${className}`}>
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
        <rect width="32" height="32" rx="8" fill="#0A0D0C" />
        <rect x="7" y="17" width="4.5" height="9" rx="1.2" fill="#16B88A" />
        <rect x="13.75" y="12" width="4.5" height="14" rx="1.2" fill="#16B88A" />
        <rect x="20.5" y="7" width="4.5" height="19" rx="1.2" fill="#D9A441" />
      </svg>
      <span className="font-display text-[15px] font-semibold leading-none tracking-tight">
        Hope Era <span className="text-jade">Insights</span>
      </span>
    </Link>
  )
}
