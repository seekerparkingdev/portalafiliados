import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'

/**
 * Tarjeta de Cuenta y equipo con su título, como el diseño (nodo 6047:10319).
 * @param {{
 *   titleId: string,
 *   title: string,
 *   action?: import('react').ReactNode,
 *   children: import('react').ReactNode,
 * }} props
 */
export function AccountCard({ titleId, title, action, children }) {
  return (
    <section
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col gap-3.5 rounded-card border border-line bg-white p-5 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="text-17 font-bold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Carga dentro de una tarjeta, sin tapar a las demás (FR-023). */
export function CardLoading() {
  return <Spinner className="py-6" />
}

/**
 * Error de carga de una tarjeta con "Reintentar" (A11, FR-023).
 * @param {{ title: string, onRetry: () => void, isRetrying: boolean }} props
 */
export function CardLoadError({ title, onRetry, isRetrying }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-sm text-ink-label">Revisá tu conexión y probá de nuevo.</p>
      </div>
      <Button variant="secondary" onClick={onRetry} isLoading={isRetrying} loadingLabel="Reintentando…">
        Reintentar
      </Button>
    </div>
  )
}
