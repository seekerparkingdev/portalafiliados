import { formatCount } from '@/utils/results-format'

/**
 * Saludo con las ventas del mes por links (FR-003).
 * @param {{
 *   affiliateName: string,
 *   linkSalesThisMonth?: number,
 *   showsCommission: boolean,
 *   isPaused: boolean,
 *   country: 'mx' | 'ar',
 * }} props `linkSalesThisMonth` solo llega si el afiliado comparte links.
 */
export function DashboardHeading({ affiliateName, linkSalesThisMonth, showsCommission, isPaused, country }) {
  const hasLinkSales = linkSalesThisMonth !== undefined && linkSalesThisMonth > 0

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <h1 className="text-2xl leading-tight font-bold tracking-tight wrap-anywhere md:text-3xl">
        Hola, {affiliateName}
      </h1>
      {hasLinkSales && (
        <p className="text-15 text-ink-muted">
          Tus links generaron{' '}
          <strong className="font-semibold text-ink">
            {formatCount(linkSalesThisMonth, country)} {linkSalesThisMonth === 1 ? 'venta' : 'ventas'}
          </strong>{' '}
          este mes.
          {showsCommission && !isPaused && ' Seguí compartiendo para sumar comisión.'}
        </p>
      )}
    </div>
  )
}
