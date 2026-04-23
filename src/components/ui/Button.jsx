export function Button({ variant = 'primary', size = 'md', children, className = '', ...props }) {
  const base =
    'inline-flex items-center justify-center gap-2 font-display font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent-blue/40 disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-accent-blue text-white hover:bg-accent-blue/90 shadow-lg shadow-accent-blue/20',
    secondary: 'bg-card border border-border text-primary hover:border-accent-blue/40 hover:bg-surface',
    ghost: 'text-muted hover:text-primary hover:bg-card',
    danger: 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20',
    teal: 'bg-accent-teal/90 text-background font-semibold hover:bg-accent-teal shadow-lg shadow-accent-teal/20',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}
