import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { PayoutDataFields } from '@/components/PayoutDataFields'
import { PAYOUT_DATA_DEFAULTS, payoutCountry } from '@/config/payout-country'
import { StepHeading } from './StepHeading'

const { schema, note } = payoutCountry

/**
 * Paso 2: datos para cobrar, según el país de la publicación. Se puede completar después.
 * @param {{
 *   onSubmit: (form: import('@/utils/payout-data.schema').AnyPayoutDataForm) => void,
 *   onSkip: () => void,
 *   isSubmitting: boolean,
 *   errorMessage?: string,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props
 */
export function PayoutDataStep({ onSubmit, onSkip, isSubmitting, errorMessage, headingRef }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: PAYOUT_DATA_DEFAULTS })

  return (
    <>
      <StepHeading
        ref={headingRef}
        title="Datos para cobrar tu comisión"
        description="Los usamos para validar tus facturas y transferirte. Podés completarlos después desde Pagos."
      />
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <PayoutDataFields form={form} />
        {errorMessage && <Alert>{errorMessage}</Alert>}
        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <Button
            type="submit"
            size="lg"
            className="sm:flex-1"
            isLoading={isSubmitting}
            loadingLabel="Guardando…"
          >
            Guardar y continuar
          </Button>
          <Button size="lg" variant="secondary" onClick={onSkip} disabled={isSubmitting}>
            Completar después
          </Button>
        </div>
      </form>
      {note && <p className="text-xs text-ink-muted">{note}</p>}
    </>
  )
}
