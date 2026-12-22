import { formatEventDate, formatEventReservations, formatParkings } from '../utils/event-format'
import { EventLink } from './EventLink'
import { EventStatusLabel } from './EventStatusLabel'
import { ShortMoney } from '@/components/ShortMoney'

/**
 * Lista de eventos en menos de 768 px: una tarjeta por evento con los mismos datos que la tabla
 * (FR-018, A7, D8).
 * @param {{
 *   events: import('../schemas/events.schema').AffiliateEvent[],
 *   totals: import('../schemas/events.schema').EventsTotals,
 *   country: 'mx' | 'ar',
 *   currency: string,
 *   canOpenSales: boolean,
 *   titleRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props Sin `canOpenSales` («Detalle por reserva», spec 006 FR-002) la tarjeta no enlaza a Ventas.
 *   `titleRef` recibe el foco al cambiar de página (D18).
 */
export function EventCards({ events, totals, country, currency, canOpenSales, titleRef }) {
  const figures = (event) => [
    { label: 'Reservas', value: formatEventReservations(event, country) },
    totals.value !== undefined && {
      label: 'Valor',
      value: <ShortMoney amount={event.value} country={country} currency={currency} />,
    },
    totals.commission !== undefined && {
      label: 'Tu comisión',
      value: <ShortMoney amount={event.commission} country={country} currency={currency} />,
    },
  ].filter(Boolean)

  return (
    <div className="md:hidden">
      <h2 ref={titleRef} tabIndex={-1} className="sr-only">
        Eventos
      </h2>
      <ul className="flex flex-col gap-3">
        {events.map((event) => (
          <li
            key={event.id}
            className="relative flex min-h-11 flex-col gap-2 rounded-card border border-line bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 text-15 leading-tight">
                {canOpenSales ? <EventLink event={event} /> : <span className="font-bold wrap-break-word">{event.name}</span>}
              </p>
              <EventStatusLabel status={event.status} />
            </div>
            <div className="text-13 leading-snug text-ink-muted">
              <p>{formatEventDate(event, country)}</p>
              <p className="wrap-anywhere">{formatParkings(event.venue.name, event.parkings, country)}</p>
            </div>
            <dl className="flex flex-wrap gap-x-5 gap-y-2 border-t border-track pt-2">
              {figures(event).map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs text-ink-muted">{label}</dt>
                  <dd className="text-sm font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  )
}
