import { formatCount } from '@/utils/results-format'
import { formatDate, formatPaymentAmount, formatPeriod } from '../utils/settlement-format'
import { ReceiptButton } from './ReceiptButton'
import { SettlementPeriod } from './SettlementPeriod'
import { SettlementStatusLabel } from './SettlementStatusLabel'

/**
 * Historial como tarjetas, debajo de 768 px (A18, FR-030).
 * @param {{
 *   items: import('../schemas/settlements.schema').SettlementRow[],
 *   money: { country: 'mx' | 'ar', currency: string },
 *   shownId: string | undefined,
 *   downloadingId: string | undefined,
 *   onSelect: (settlementId: string) => void,
 *   onDownload: (row: import('../schemas/settlements.schema').SettlementRow) => void,
 *   titleRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props
 */
export function SettlementsCards({ items, money, shownId, downloadingId, onSelect, onDownload, titleRef }) {
  return (
    <div className="flex flex-col md:hidden">
      <h3 ref={titleRef} tabIndex={-1} className="sr-only">
        Liquidaciones
      </h3>
      <ul className="flex flex-col">
        {items.map((row) => (
          <li key={row.id} className="flex flex-col gap-1.5 border-t border-line px-4 py-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <SettlementPeriod row={row} country={money.country} isShown={row.id === shownId} onSelect={onSelect} />
              <SettlementStatusLabel status={row.status} variant="history" />
            </div>
            <p className="text-ink-label">
              {formatCount(row.salesCount, money.country)} ventas ·{' '}
              <span className="font-bold text-ink">{formatPaymentAmount(row.amount, money, 'history')}</span>
            </p>
            <p className="wrap-anywhere text-ink-muted">Factura: {row.invoiceName ?? '—'}</p>
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <span className="text-ink-muted">
                Pago: {row.paidAt ? formatDate(row.paidAt, money.country) : '—'}
              </span>
              {row.hasReceipt && (
                <ReceiptButton
                  label="Descargar"
                  accessibleLabel={`Descargar comprobante de ${formatPeriod(row.period, money.country)}`}
                  isDownloading={downloadingId === row.id}
                  onDownload={() => onDownload(row)}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
