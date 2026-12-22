import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { CopyLabel } from '@/components/CopyLabel'
import { useCopyText } from '../hooks/useCopyText'
import { formatPaymentAmount } from '../utils/settlement-format'

/**
 * Datos de Seeker para facturar, con "Copiar datos" (FR-013, FR-014, A12).
 * @param {{
 *   billingData: import('../schemas/settlements.schema').BillingData,
 *   money: { country: 'mx' | 'ar', currency: string },
 * }} props
 */
export function BillingData({ billingData, money }) {
  const { legalName, taxId, concept, amount, addsVat, cfdiUse } = billingData
  const { isCopied, hasFailed, copy } = useCopyText()

  const rows = [
    ['Razón social', legalName],
    [money.country === 'ar' ? 'CUIT' : 'RFC', taxId],
    ['Concepto', concept],
    ['Monto', `${formatPaymentAmount(amount, money)}${addsVat ? ' + IVA' : ''}`],
    ...(cfdiUse ? [['Uso CFDI', cfdiUse]] : []),
  ]

  return (
    <section aria-labelledby="billing-title" className="flex flex-col gap-4">
      <h2 id="billing-title" className="text-17 font-bold">
        Datos para facturar
      </h2>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2.5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="col-span-2 grid grid-cols-subgrid items-baseline">
            <dt className="text-ink-muted">{label}</dt>
            <dd className={`font-semibold wrap-anywhere ${label === 'Concepto' ? 'text-13' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <Button
        variant="secondary"
        className="w-full"
        onClick={() => copy(rows.map(([label, value]) => `${label}: ${value}`).join('\n'))}
      >
        <CopyLabel label="Copiar datos" isCopied={isCopied} />
      </Button>
      <span className="sr-only" aria-live="polite">
        {isCopied ? 'Datos copiados' : ''}
      </span>
      {hasFailed && <Alert>No pudimos copiar. Seleccioná los datos y copialos a mano.</Alert>}
    </section>
  )
}
