export function Card({ children, className = '', hover = false, onClick, ...props }) {
  return (
    <div
      onClick={onClick}
      className={`bg-card border border-border rounded-xl ${
        hover
          ? 'hover:border-accent-blue/30 hover:shadow-lg hover:shadow-accent-blue/5 transition-all duration-300 cursor-pointer'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
