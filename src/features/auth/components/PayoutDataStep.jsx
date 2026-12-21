import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { PayoutDataFields } from '@/components/PayoutDataFields'
import { Spinner } from '@/components/Spinner'
import { PAYOUT_DATA_DEFAULTS, payoutCountry } from '@/config/payout-country'
import { PAYOUT_FIELD_KEYS } from '@/utils/payout-data.schema'
import { usePayoutData } from '../hooks/usePayoutData'
import { StepHeading } from './StepHeading'

const { schema, note, taxCondition, bankAccount } = payoutCountry

const LOAD_ERROR_MESSAGE = 'No pudimos conectarnos. Probá de nuevo.'
const VALIDATION_MESSAGE = 'Revisá los datos e intentá de nuevo.'

/** Texto del portal para cada campo que el backend puede rechazar (422); su texto no se muestra. */
const FIELD_MESSAGES = {
  tax_condition: taxCondition.message,
  bank_account: bankAccount.invalidMessage,
  tax_certificate: 'Subí tu constancia en PDF',
}

/**
 * Lo ya cargado de los datos que no se piden, como texto para los campos deshabilitados (A5).
 * @param {import('@/utils/payout-data.schema').PayoutDataResponse} data
 */
function getLoadedValues(data) {
  const conditionName = data.tax_conditions.find(({ id }) => id === data.tax_condition)?.name
  return {
    tax_condition: data.tax_condition ? (conditionName ?? data.tax_condition) : undefined,
    bank_account: data.bank_account ?? undefined,
    tax_certificate: data.tax_certificate ? 'cargada' : undefined,
  }
}

/**
 * Formulario con los datos que faltan; la razón social, el RFC (o CUIT) y lo ya cargado, deshabilitados.
 * @param {{
 *   missing: string[],
 *   company: { legal_name: string | null, tax_id: string | null },
 *   loaded: { tax_condition?: string, bank_account?: string, tax_certificate?: string },
 *   onSubmit: (form: import('@/utils/payout-data.schema').PayoutFieldsForm) => void,
 *   onSkip: () => void,
 *   isSubmitting: boolean,
 *   error?: import('@/lib/api-error').ApiError | null,
 * }} props
 */
function MissingDataForm({ missing, company, loaded, onSubmit, onSkip, isSubmitting, error }) {
  const form = useForm({
    resolver: zodResolver(schema.pick(Object.fromEntries(missing.map((key) => [key, true])))),
    defaultValues: Object.fromEntries(missing.map((key) => [key, PAYOUT_DATA_DEFAULTS[key]])),
  })
  const { setError } = form

  useEffect(() => {
    for (const key of PAYOUT_FIELD_KEYS) {
      if (error?.fieldErrors?.[key]) setError(key, { message: FIELD_MESSAGES[key] }, { shouldFocus: true })
    }
  }, [error, setError])

  const rejectedFields = missing.filter((key) => error?.fieldErrors?.[key])
  let errorMessage
  if (error && error.code !== 'VALIDATION_ERROR') errorMessage = LOAD_ERROR_MESSAGE
  else if (error && rejectedFields.length === 0) errorMessage = VALIDATION_MESSAGE

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <PayoutDataFields form={form} fields={missing} company={company} loaded={loaded} />
      {errorMessage && <Alert>{errorMessage}</Alert>}
      <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
        <Button type="submit" size="lg" className="sm:flex-1" isLoading={isSubmitting} loadingLabel="Guardando…">
          Guardar y continuar
        </Button>
        <Button size="lg" variant="secondary" onClick={onSkip} disabled={isSubmitting}>
          Completar después
        </Button>
      </div>
    </form>
  )
}

/**
 * Paso 2: datos para cobrar, según el país de la publicación. Muestra deshabilitados la razón social y el RFC (o
 * CUIT) de la invitación y lo que ya estaba cargado, y pide solo lo que falta (FR-014, FR-037, A5). Se puede completar después.
 * @param {{
 *   affiliateId: number,
 *   legalName: string | null,
 *   taxId: string | null,
 *   onSubmit: (form: import('@/utils/payout-data.schema').PayoutFieldsForm) => void,
 *   onSkip: () => void,
 *   onNothingMissing: () => void,
 *   isSubmitting: boolean,
 *   error?: import('@/lib/api-error').ApiError | null,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props `onNothingMissing`: otra persona cargó todo mientras tanto.
 */
export function PayoutDataStep({
  affiliateId,
  legalName,
  taxId: companyTaxId,
  onSubmit,
  onSkip,
  onNothingMissing,
  isSubmitting,
  error,
  headingRef,
}) {
  const payoutData = usePayoutData(affiliateId)
  const missing = payoutData.data ? PAYOUT_FIELD_KEYS.filter((key) => payoutData.data[key] == null) : null
  const isNothingMissing = missing?.length === 0

  useEffect(() => {
    if (isNothingMissing) onNothingMissing()
  }, [isNothingMissing, onNothingMissing])

  return (
    <>
      <StepHeading
        ref={headingRef}
        title="Datos para cobrar tu comisión"
        description="Los usamos para validar tus facturas y transferirte. Podés completarlos después desde Pagos."
      />
      {payoutData.isPending && <Spinner className="py-10" />}
      {payoutData.isError && (
        <>
          <Alert>{LOAD_ERROR_MESSAGE}</Alert>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button size="lg" className="sm:flex-1" onClick={() => payoutData.refetch()} isLoading={payoutData.isFetching}>
              Reintentar
            </Button>
            <Button size="lg" variant="secondary" onClick={onSkip}>
              Completar después
            </Button>
          </div>
        </>
      )}
      {missing?.length > 0 && (
        <>
          <MissingDataForm
            missing={missing}
            company={{
              legal_name: legalName ?? payoutData.data.legal_name,
              tax_id: companyTaxId ?? payoutData.data.tax_id,
            }}
            loaded={getLoadedValues(payoutData.data)}
            onSubmit={onSubmit}
            onSkip={onSkip}
            isSubmitting={isSubmitting}
            error={error}
          />
        </>
      )}
      {note && missing?.includes('tax_condition') && <p className="text-xs text-ink-muted">{note}</p>}
    </>
  )
}
