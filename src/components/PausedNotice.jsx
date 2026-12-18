import { useId } from 'react'

/**
 * Aviso de cuenta en pausa (spec 003 FR-026, spec 004 FR-022). Cada sección arma su texto.
 * @param {{ description: string }} props
 */
export function PausedNotice({ description }) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-1 rounded-card border border-warning-line bg-warning-bg px-4 py-3 text-warning"
    >
      <h2 id={titleId} className="text-15 font-bold">
        Tu cuenta está en pausa
      </h2>
      <p className="text-sm">{description}</p>
    </section>
  )
}
