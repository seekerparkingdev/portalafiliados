import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/Button'
import { formatReservations } from '@/utils/results-format'

const VISIBLE_ROWS = 10

/**
 * La cantidad está al lado, así que la barra se oculta a los lectores de pantalla. Es un SVG para
 * que el ancho, que depende de los datos, no necesite estilos en línea.
 * @param {{ ratio: number }} props De 0 a 1.
 */
function Bar({ ratio }) {
  return (
    <svg aria-hidden="true" className="h-2 min-w-0 flex-1 rounded-full bg-track sm:w-35 sm:flex-none">
      <rect width={`${ratio * 100}%`} height="100%" className="fill-action" />
    </svg>
  )
}

/**
 * Reservas por venue y evento, de mayor a menor.
 * @param {{
 *   rows: import('../schemas/shared-view.schema').BreakdownRow[],
 *   country: 'mx' | 'ar',
 * }} props
 */
export function ResultsBreakdown({ rows, country }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const firstExtraRowRef = useRef(null)

  useEffect(() => {
    if (isExpanded) firstExtraRowRef.current?.focus()
  }, [isExpanded])

  const sortedRows = [...rows].sort((a, b) => b.reservations - a.reservations)
  const visibleRows = isExpanded ? sortedRows : sortedRows.slice(0, VISIBLE_ROWS)
  const hasHiddenRows = visibleRows.length < sortedRows.length
  const maxReservations = sortedRows[0]?.reservations

  return (
    <section className="rounded-button border border-line bg-white px-5 pt-5 pb-3 sm:px-6">
      <h2 className="pb-2 text-lg leading-tight font-bold">Por venue y evento</h2>
      {sortedRows.length === 0 ? (
        <p className="border-t border-track py-3.5 text-sm text-ink-muted">
          Todavía no hay reservas en este período.
        </p>
      ) : (
        <ul>
          {visibleRows.map(({ id, name, detail, reservations }, index) => (
            <li
              key={id}
              ref={index === VISIBLE_ROWS ? firstExtraRowRef : undefined}
              tabIndex={index === VISIBLE_ROWS ? -1 : undefined}
              className="flex flex-col gap-2 border-t border-track py-3.5 focus-visible:outline-2 focus-visible:outline-action sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="min-w-0 flex-1 wrap-anywhere">
                <p className="leading-tight font-bold">{name}</p>
                <p className="text-xs text-ink-muted">{detail}</p>
              </div>
              <div className="flex items-center gap-4">
                <Bar ratio={reservations / maxReservations} />
                <p className="min-w-32 text-right leading-tight font-bold">
                  {formatReservations(reservations, country)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {hasHiddenRows && (
        <Button
          variant="secondary"
          onClick={() => setIsExpanded(true)}
          className="mt-2 mb-2 w-full sm:w-auto"
        >
          Ver todos
        </Button>
      )}
    </section>
  )
}
