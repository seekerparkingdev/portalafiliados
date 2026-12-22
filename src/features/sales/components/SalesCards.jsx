import { formatMoney } from '@/utils/results-format'
import { formatReservationCode, formatSaleDate } from '../utils/sale-format'
import { CommissionStatusLabel } from './CommissionStatusLabel'
import { OriginLabel } from './OriginLabel'

/**
 * Lista de reservas en menos de 768 px: una tarjeta por reserva con los mismos datos y reglas que la
 * tabla (A7, FR-023).
 * @param {{
 *   sales: import('../schemas/sales.schema').Sale[],
 *   totals: import('../schemas/sales.schema').SalesTotals,
 *   country: 'mx' | 'ar',
 *   currency: string,
 *   today: string,
 *   titleRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props `titleRef` recibe el foco al cambiar de página (D13).
 */
export function SalesCards({ sales, totals, country, currency, today, titleRef }) {
  const figures = (sale) =>
    [
      totals.value !== undefined && { label: 'Monto', value: formatMoney(sale.value, { country, currency }) },
      totals.commission !== undefined && {
        label: 'Tu comisión',
        value: formatMoney(sale.commission, { country, currency, cents: 'always' }),
        isCommission: true,
      },
    ].filter(Boolean)

  return (
    <div className="md:hidden">
      <h2 ref={titleRef} tabIndex={-1} className="sr-only">
        Reservas
      </h2>
      <ul className="flex flex-col divide-y divide-line">
        {sales.map((sale) => (
          <li key={sale.id} className="flex flex-col gap-2 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 wrap-break-word">
                <p className="text-15 leading-tight font-semibold">{sale.event?.name ?? sale.venue?.name}</p>
                {sale.event && <p className="text-xs leading-tight text-ink-muted">{sale.venue?.name}</p>}
              </div>
              {sale.commission_status && <CommissionStatusLabel status={sale.commission_status} />}
            </div>
            <p className="text-13 leading-snug text-ink-muted">
              {formatSaleDate(sale.date, today)} · <span className="font-bold text-ink">{formatReservationCode(sale.reservation)}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-13">
              <span>{sale.customer}</span>
              {sale.attributed !== undefined && <OriginLabel isAttributed={sale.attributed} />}
            </div>
            {figures(sale).length > 0 && (
              <dl className="flex flex-wrap gap-x-5 gap-y-2 border-t border-track pt-2">
                {figures(sale).map(({ label, value, isCommission }) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-xs text-ink-muted">{label}</dt>
                    <dd className={`text-sm font-bold ${isCommission ? 'text-warning' : ''}`}>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
