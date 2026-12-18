import { Link } from 'react-router'

/**
 * Nombre del evento como enlace a sus ventas (FR-015, D7). Su zona de clic cubre toda la fila o la
 * tarjeta, que debe tener `relative`; el foco se marca alrededor de toda la fila o tarjeta.
 * @param {{ event: { id: string, name: string } }} props
 */
export function EventLink({ event }) {
  return (
    <Link
      to={`/ventas?evento=${encodeURIComponent(event.id)}`}
      aria-label={`Ver ventas de ${event.name}`}
      className="font-bold wrap-break-word outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-action"
    >
      {event.name}
    </Link>
  )
}
