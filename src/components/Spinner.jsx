/** @param {{ label?: string, className?: string }} props */
export function Spinner({ label = 'Cargando…', className = '' }) {
  return (
    <div role="status" className={`flex items-center justify-center ${className}`}>
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-3 border-step-idle border-t-action motion-reduce:animate-none"
      />
      <span className="sr-only">{label}</span>
    </div>
  )
}
