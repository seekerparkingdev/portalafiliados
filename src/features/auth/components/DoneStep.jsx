import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { StepHeading } from './StepHeading'

/** @param {{ summary: import('../schemas/payout-data.schema').PayoutDataSummary }} props */
function PayoutSummary({ summary }) {
  const rows = [
    { label: 'Razón social', value: summary.legalName },
    { label: 'RFC', value: summary.taxIdMasked },
    { label: 'CLABE interbancaria', value: summary.clabeMasked },
    { label: 'Constancia fiscal', value: summary.taxCertificateName },
  ]

  return (
    <dl className="flex flex-col gap-3 text-sm">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-x-4 sm:flex-row">
          <dt className="shrink-0 text-ink-muted sm:w-38">{label}</dt>
          <dd className="min-w-0 font-semibold wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * Paso 3: cuenta lista. Sin `summary`, los datos para cobrar quedaron pendientes.
 * @param {{
 *   summary: import('../schemas/payout-data.schema').PayoutDataSummary | null,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props
 */
export function DoneStep({ summary, headingRef }) {
  return (
    <>
      <StepHeading
        ref={headingRef}
        title="Tu cuenta está lista"
        description={
          summary
            ? 'Ya podés entrar a tu panel. Esto es lo que quedó guardado.'
            : 'Ya podés entrar a tu panel.'
        }
      />
      <section className="flex flex-col gap-4 lg:mt-4 rounded-card border border-line bg-white p-5">
        <h3 className="text-base leading-tight font-bold">Datos para cobrar</h3>
        {summary ? (
          <PayoutSummary summary={summary} />
        ) : (
          <p className="text-sm text-ink-muted">
            Están pendientes. Podés completarlos cuando quieras desde Pagos.
          </p>
        )}
      </section>
      {summary && (
        <Alert variant="warning">
          Finanzas revisa tu constancia fiscal antes de tu primer pago. Te avisamos por email cuando
          esté validada.
        </Alert>
      )}
      <Button as={Link} to="/panel" size="lg" className="lg:mt-10">
        Ir a mi panel
      </Button>
    </>
  )
}
