import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { payoutCountry } from '@/config/payout-country'
import { StepHeading } from './StepHeading'

const { taxId, taxCondition, bankAccount, certificateSummaryLabel } = payoutCountry

/**
 * Filas del resumen: RFC o CUIT enmascarados en pantalla; la cuenta, como llega (FR-017, FR-038). La
 * constancia, con el nombre del archivo elegido o "cargada" si ya estaba (A5).
 * @param {import('@/utils/payout-data.schema').PayoutDataResponse} summary
 * @param {string | undefined} certificateName
 */
function getSummaryRows(summary, certificateName) {
  const conditionName = summary.tax_conditions.find(({ id }) => id === summary.tax_condition)?.name
  return [
    { label: 'Razón social', value: summary.legal_name },
    { label: taxId.label, value: summary.tax_id && payoutCountry.maskTaxId(summary.tax_id) },
    payoutCountry.summaryShowsTaxCondition && { label: taxCondition.label, value: conditionName },
    { label: bankAccount.label, value: summary.bank_account },
    { label: certificateSummaryLabel, value: certificateName ?? (summary.tax_certificate ? 'cargada' : null) },
  ].filter((row) => row && row.value)
}

/**
 * @param {{
 *   summary: import('@/utils/payout-data.schema').PayoutDataResponse,
 *   certificateName?: string,
 * }} props
 */
function PayoutSummary({ summary, certificateName }) {
  return (
    <dl className="flex flex-col gap-3 text-sm">
      {getSummaryRows(summary, certificateName).map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-x-4 sm:flex-row">
          <dt className={`shrink-0 text-ink-muted ${payoutCountry.summaryLabelClass}`}>{label}</dt>
          <dd className="min-w-0 font-semibold wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** @param {{ className?: string }} props */
function PanelLink({ className }) {
  return (
    <Button as={Link} to="/panel" size="lg" className={className}>
      Ir a mi panel
    </Button>
  )
}

/**
 * Qué pasó con los datos para cobrar. `notRequired`: a esta persona no se le pidieron.
 * @typedef {'saved' | 'pending' | 'alreadyLoaded' | 'notRequired'} PayoutStatus
 */

/**
 * Último paso: cuenta lista.
 * @param {{
 *   payoutStatus: PayoutStatus,
 *   summary?: import('@/utils/payout-data.schema').PayoutDataResponse | null,
 *   certificateName?: string,
 *   isReadOnly?: boolean,
 *   onLoadPayoutData: () => void,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props `summary` (la respuesta del guardado) y `certificateName` llegan solo con `saved`.
 */
export function DoneStep({ payoutStatus, summary, certificateName, isReadOnly = false, onLoadPayoutData, headingRef }) {
  const details = {
    saved: ' Esto es lo que quedó guardado.',
    notRequired: isReadOnly ? ' Tenés acceso de solo lectura.' : '',
  }

  return (
    <>
      <StepHeading
        ref={headingRef}
        title="Tu cuenta está lista"
        description={`Ya podés entrar a tu panel.${details[payoutStatus] ?? ''}`}
      />
      {payoutStatus === 'saved' && (
        <>
          <section className="flex flex-col gap-4 lg:mt-4 rounded-card border border-line bg-white p-5">
            <h3 className="text-base leading-tight font-bold">Datos para cobrar</h3>
            <PayoutSummary summary={summary} certificateName={certificateName} />
          </section>
          <Alert variant="warning">{payoutCountry.reviewNotice}</Alert>
          <PanelLink className={payoutCountry.doneActionClass} />
        </>
      )}
      {payoutStatus === 'pending' && (
        <>
          <div className="lg:mt-5">
            <Alert variant="warning">
              <strong>Los datos para cobrar quedan pendientes de carga.</strong> Podés cargarlos más
              adelante, pero hasta entonces no vas a poder subir facturas ni cobrar.
            </Alert>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row lg:mt-3.5">
            <PanelLink className="sm:flex-1" />
            <Button size="lg" variant="secondary" onClick={onLoadPayoutData}>
              Cargar datos ahora
            </Button>
          </div>
        </>
      )}
      {payoutStatus === 'alreadyLoaded' && (
        <>
          <div className="lg:mt-5">
            <Alert variant="warning">
              Tu afiliado ya tenía cargados los datos para cobrar. No guardamos los que escribiste.
            </Alert>
          </div>
          <PanelLink className="lg:mt-3.5" />
        </>
      )}
      {payoutStatus === 'notRequired' && <PanelLink className="lg:mt-6" />}
    </>
  )
}
