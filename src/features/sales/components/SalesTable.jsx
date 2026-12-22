import { formatMoney } from '@/utils/results-format'
import { formatReservationCode, formatSaleDate } from '../utils/sale-format'
import { CommissionStatusLabel } from './CommissionStatusLabel'
import { OriginLabel } from './OriginLabel'

/**
 * Lista de reservas desde 768 px, como el diseño (FR-006). Origen, monto, comisión y estado aparecen solo
 * si llegan (FR-009, FR-010). El cliente se muestra tal como llega, ya enmascarado (FR-007).
 * @param {{
 *   sales: import('../schemas/sales.schema').Sale[],
 *   totals: import('../schemas/sales.schema').SalesTotals,
 *   country: 'mx' | 'ar',
 *   currency: string,
 *   today: string,
 *   titleRef?: import('react').Ref<HTMLTableCaptionElement>,
 * }} props `titleRef` recibe el foco al cambiar de página (D13).
 */
export function SalesTable({ sales, totals, country, currency, today, titleRef }) {
  const showsOrigin = totals.link_sales !== undefined
  const showsAmount = totals.value !== undefined
  const showsCommission = totals.commission !== undefined
  // De 768 a 1023 px el texto pasa de línea y el relleno es menor, para que entren todas las columnas
  // sin desplazar la página (plan: comportamiento responsivo).
  const headerClass = 'px-2.5 py-3 text-left text-13 leading-tight font-semibold text-ink-label lg:px-4 xl:whitespace-nowrap'
  const cellClass = 'px-2.5 py-3 align-middle lg:px-4'

  return (
    <table className="w-full border-collapse text-sm max-md:hidden">
      <caption ref={titleRef} tabIndex={-1} className="sr-only">
        Reservas
      </caption>
      <thead className="bg-dropzone">
        <tr>
          <th scope="col" className={headerClass}>Fecha</th>
          <th scope="col" className={headerClass}>Reserva</th>
          <th scope="col" className={headerClass}>Evento · venue</th>
          <th scope="col" className={headerClass}>Cliente</th>
          {showsOrigin && <th scope="col" className={headerClass}>Origen</th>}
          {showsAmount && <th scope="col" className={headerClass}>Monto</th>}
          {showsCommission && (
            <>
              <th scope="col" className={headerClass}>Tu comisión</th>
              <th scope="col" className={headerClass}>Estado</th>
            </>
          )}
        </tr>
      </thead>
      <tbody>
        {sales.map((sale) => (
          <tr key={sale.id} className="border-t border-line">
            <td className={`${cellClass} lg:whitespace-nowrap`}>{formatSaleDate(sale.date, today)}</td>
            <td className={`${cellClass} font-bold whitespace-nowrap`}>{formatReservationCode(sale.reservation)}</td>
            {/* Ancho mínimo para que los nombres pasen de línea entre palabras, no dentro de ellas. */}
            <td className={`${cellClass} min-w-28 wrap-break-word`}>
              <span className="block leading-tight font-semibold">{sale.event?.name ?? sale.venue?.name}</span>
              {sale.event && <span className="block text-xs leading-tight text-ink-muted">{sale.venue?.name}</span>}
            </td>
            <td className={`${cellClass} whitespace-nowrap`}>{sale.customer}</td>
            {showsOrigin && (
              <td className={cellClass}>
                <OriginLabel isAttributed={sale.attributed} />
              </td>
            )}
            {showsAmount && (
              <td className={`${cellClass} font-bold whitespace-nowrap`}>
                {formatMoney(sale.value, { country, currency })}
              </td>
            )}
            {showsCommission && (
              <>
                <td className={`${cellClass} font-bold whitespace-nowrap text-warning`}>
                  {formatMoney(sale.commission, { country, currency, cents: 'always' })}
                </td>
                <td className={cellClass}>
                  <CommissionStatusLabel status={sale.commission_status} />
                </td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
