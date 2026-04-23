const variants = {
  default: 'bg-surface border border-border text-muted',
  blue: 'bg-accent-blue/10 border border-accent-blue/25 text-accent-blue',
  teal: 'bg-accent-teal/10 border border-accent-teal/25 text-accent-teal',
  green: 'bg-green-500/10 border border-green-500/25 text-green-400',
  red: 'bg-red-500/10 border border-red-500/25 text-red-400',
  yellow: 'bg-yellow-500/10 border border-yellow-500/25 text-yellow-400',
  purple: 'bg-purple-500/10 border border-purple-500/25 text-purple-400',
}

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant] || variants.default} ${className}`}
    >
      {children}
    </span>
  )
}
