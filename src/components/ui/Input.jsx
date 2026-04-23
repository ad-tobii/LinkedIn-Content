export function Input({ label, error, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-display font-semibold text-muted uppercase tracking-widest">
          {label}
        </label>
      )}
      <input
        className={`w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-primary placeholder-muted/40 focus:outline-none focus:border-accent-blue/60 focus:ring-1 focus:ring-accent-blue/20 transition-all duration-200 ${
          error ? 'border-red-500/50 focus:border-red-500/60' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
