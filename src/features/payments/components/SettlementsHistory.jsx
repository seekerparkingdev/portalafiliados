import { formatCount } from '@/utils/results-format'
import { formatDate, formatPaymentAmount, formatPeriod } from '../utils/settlement-format'
import { ReceiptButton } from './ReceiptButton'
import { SettlementPeriod } from './SettlementPeriod'
import { SettlementStatusLabel } from './SettlementStatusLabel'

/**
 * Historial como tabla, desde 768 px (FR-018, FR-019).
 * @param {{
 *   items: import('../schemas/settlements.schema').SettlementRow[],
 *   money: { country: 'mx' | 'ar', currency: string },
 *   shownId: string | undefined,
 *   downloadingId: string | undefined,
 *   onSelect: (settlementId: string) => void,
 *   onDownload: (row: import('../schemas/settlements.schema').SettlementRow) => void,
 *   titleRef?: import('react').Ref<HTMLTableCaptionElement>,
 * }} props
 */
export function SettlementsHistory({ items, money, shownId, downloadingId, onSelect, onDownload, titleRef }) {
  const headerClass = 'px-2.5 py-3 text-left text-13 leading-tight font-semibold text-ink-label lg:px-4'
  const cellClass = 'px-2.5 py-1.5 align-middle lg:px-4'

  return (
    <table className="w-full border-collapse text-sm max-md:hidden">
      <caption ref={titleRef} tabIndex={-1} className="sr-only">
        Liquidaciones
      </caption>
      <thead className="bg-dropzone">
        <tr>
          <th scope="col" className={headerClass}>Período</th>
          <th scope="col" className={headerClass}>Ventas</th>
          <th scope="col" className={headerClass}>Monto</th>
          <th scope="col" className={headerClass}>Factura</th>
          <th scope="col" className={headerClass}>Estado</th>
          <th scope="col" className={headerClass}>Fecha de pago</th>
          <th scope="col" className={headerClass}>Comprobante</th>
        </tr>
      </thead>
      <tbody>
        {items.map((row) => (
          // Todas las filas del mismo alto, como el diseño, tengan o no "Descargar".
          <tr key={row.id} className="h-13 border-t border-line">
            <th scope="row" className={`${cellClass} min-w-32 text-left font-normal`}>
              <SettlementPeriod row={row} country={money.country} isShown={row.id === shownId} onSelect={onSelect} />
            </th>
            <td className={`${cellClass} whitespace-nowrap`}>{formatCount(row.salesCount, money.country)}</td>
            <td className={`${cellClass} font-bold whitespace-nowrap`}>
              {formatPaymentAmount(row.amount, money, 'history')}
            </td>
            <td className={`${cellClass} wrap-anywhere`}>{row.invoiceName ?? '—'}</td>
            <td className={cellClass}>
              <SettlementStatusLabel status={row.status} variant="history" />
            </td>
            <td className={`${cellClass} whitespace-nowrap`}>
              {row.paidAt ? formatDate(row.paidAt, money.country) : '—'}
            </td>
            <td className={cellClass}>
              {row.hasReceipt && (
                <ReceiptButton
                  label="Descargar"
                  accessibleLabel={`Descargar comprobante de ${formatPeriod(row.period, money.country)}`}
                  isDownloading={downloadingId === row.id}
                  onDownload={() => onDownload(row)}
                />
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
