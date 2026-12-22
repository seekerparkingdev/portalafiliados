import { formatEventDate, formatEventReservations, formatParkings } from '../utils/event-format'
import { EventLink } from './EventLink'
import { EventStatusLabel } from './EventStatusLabel'
import { ShortMoney } from '@/components/ShortMoney'

/**
 * Lista de eventos desde 768 px, como el diseño (FR-005, D8). Las columnas de valor y comisión, y las
 * reservas por links, aparecen solo si llegan (FR-006, FR-008).
 * @param {{
 *   events: import('../schemas/events.schema').AffiliateEvent[],
 *   totals: import('../schemas/events.schema').EventsTotals,
 *   country: 'mx' | 'ar',
 *   currency: string,
 *   canOpenSales: boolean,
 *   titleRef?: import('react').Ref<HTMLTableCaptionElement>,
 * }} props Sin `canOpenSales` («Detalle por reserva», spec 006 FR-002) el nombre no enlaza a Ventas.
 *   `titleRef` recibe el foco al cambiar de página (D18).
 */
export function EventsTable({ events, totals, country, currency, canOpenSales, titleRef }) {
  const showsValue = totals.value !== undefined
  const showsCommission = totals.commission !== undefined
  const headerClass = 'px-3.5 py-3 text-left text-13 leading-tight font-semibold text-ink-label xl:whitespace-nowrap'
  const cellClass = 'px-3.5 py-3 align-middle'

  return (
    <div className="overflow-hidden rounded-card border border-line bg-white max-md:hidden">
      <table className="w-full border-collapse text-sm">
        <caption ref={titleRef} tabIndex={-1} className="sr-only">
          Eventos
        </caption>
        <thead className="bg-dropzone">
          <tr>
            <th scope="col" className={headerClass}>Evento</th>
            <th scope="col" className={headerClass}>Fecha</th>
            <th scope="col" className={headerClass}>Venue · estacionamientos</th>
            <th scope="col" className={headerClass}>
              {totals.link_sales === undefined ? 'Reservas' : 'Reservas (vía tu link)'}
            </th>
            {showsValue && <th scope="col" className={headerClass}>Valor</th>}
            {showsCommission && <th scope="col" className={headerClass}>Tu comisión</th>}
            <th scope="col" className={headerClass}>Estado</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr
              key={event.id}
              className={`border-t border-line ${canOpenSales ? 'relative transition-colors hover:bg-dropzone' : ''}`}
            >
              {/* Ancho mínimo para que los nombres pasen de línea entre palabras, no dentro de ellas. */}
              <td className={`${cellClass} min-w-32`}>
                {canOpenSales ? <EventLink event={event} /> : <span className="font-bold wrap-break-word">{event.name}</span>}
              </td>
              <td className={`${cellClass} min-w-24`}>{formatEventDate(event, country)}</td>
              <td className={`${cellClass} wrap-break-word`}>
                {formatParkings(event.venue.name, event.parkings, country)}
              </td>
              <td className={cellClass}>{formatEventReservations(event, country)}</td>
              {showsValue && (
                <td className={cellClass}>
                  <ShortMoney amount={event.value} country={country} currency={currency} />
                </td>
              )}
              {showsCommission && (
                <td className={cellClass}>
                  <ShortMoney amount={event.commission} country={country} currency={currency} />
                </td>
              )}
              <td className={cellClass}>
                <EventStatusLabel status={event.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
