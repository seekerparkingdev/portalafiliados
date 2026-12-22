import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate, useOutletContext } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { PayoutDataFields } from '@/components/PayoutDataFields'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { PAYOUT_DATA_DEFAULTS, payoutCountry } from '@/config/payout-country'
import { getLoadedPayoutValues, getMissingPayoutFields, PAYOUT_FIELD_MESSAGES } from '@/utils/payout-data'
import { useCompletePayoutData } from '../hooks/useCompletePayoutData'
import { usePayoutData } from '../hooks/usePayoutData'

const { schema, note } = payoutCountry

/** Desde Cuenta y equipo se vuelve ahí; desde cualquier otro lado, a Pagos (spec 008 D5). */
const RETURN_PATHS = new Set(['/cuenta'])

/** @param {unknown} returnTo */
const getReturnPath = (returnTo) => (RETURN_PATHS.has(returnTo) ? returnTo : '/pagos')

/**
 * Mensaje general del error al guardar; el de cada campo va en el campo.
 * @param {ReturnType<typeof useCompletePayoutData>} save
 * @param {string[]} missing
 */
function getErrorMessage({ error, isAlreadyLoaded }, missing) {
  if (!error) return undefined
  if (isAlreadyLoaded) return 'Otra persona de tu equipo ya cargó alguno de estos datos. Revisá lo que falta.'
  if (error.status === 403) return 'No tenés permiso para hacer esto.'
  if (error.status === 422) {
    return missing.some((key) => error.fieldErrors?.[key]) ? undefined : 'Revisá los datos e intentá de nuevo.'
  }
  return 'No pudimos guardar tus datos. Revisá tu conexión y probá de nuevo.'
}

/**
 * "Completar datos para cobrar": los campos del paso 2 de la activación, solo los que faltan (A14, FR-024). Solo
 * Admin y Finanzas; si no falta nada, vuelve a donde vino.
 */
export default function PayoutDataPage() {
  const { affiliate, sees_billing_data: seesBillingData } = useOutletContext()
  const returnPath = getReturnPath(useLocation().state?.returnTo)
  const payoutData = usePayoutData(affiliate.id, seesBillingData)
  const save = useCompletePayoutData(affiliate.id)

  if (!seesBillingData) return <Navigate to={returnPath} replace />
  if (save.isSuccess || payoutData.isPending) return <Spinner className="flex-1" />
  if (!payoutData.data) {
    return (
      <div role="alert" className="flex flex-1 items-center justify-center">
        <StatusCard
          showLogo={false}
          title="No pudimos cargar tu cuenta de cobro"
          description="Revisá tu conexión y probá de nuevo."
        >
          <Button onClick={() => payoutData.refetch()} isLoading={payoutData.isFetching}>
            Reintentar
          </Button>
        </StatusCard>
      </div>
    )
  }
  if (getMissingPayoutFields(payoutData.data).length === 0) {
    // Recién guardados: el formulario vuelve con el aviso. Si no, no había nada que completar.
    return save.isPending ? <Spinner className="flex-1" /> : <Navigate to={returnPath} replace />
  }
  return (
    <PayoutDataForm
      save={save}
      payoutData={payoutData.data}
      returnPath={returnPath}
    />
  )
}

/**
 * @param {{
 *   save: ReturnType<typeof useCompletePayoutData>,
 *   payoutData: import('@/utils/payout-data.schema').PayoutDataResponse,
 *   returnPath: string,
 * }} props
 */
function PayoutDataForm({ save, payoutData, returnPath }) {
  const navigate = useNavigate()
  const missing = getMissingPayoutFields(payoutData)
  const form = useForm({
    // Si otra persona carga un dato mientras tanto, deja de pedirse y lo demás escrito se conserva.
    resolver: zodResolver(schema.pick(Object.fromEntries(missing.map((key) => [key, true])))),
    defaultValues: PAYOUT_DATA_DEFAULTS,
  })
  const { setError } = form

  const { error } = save
  useEffect(() => {
    for (const [key, message] of Object.entries(PAYOUT_FIELD_MESSAGES)) {
      if (error?.fieldErrors?.[key]) setError(key, { message }, { shouldFocus: true })
    }
  }, [error, setError])

  const submit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => navigate(returnPath, { replace: true, state: { payoutDataSaved: true } }),
    }),
  )
  const errorMessage = getErrorMessage(save, missing)

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Datos para cobrar tu comisión</h1>
        <p className="text-15 text-ink-muted">Los usamos para validar tus facturas y transferirte.</p>
      </div>
      <form
        noValidate
        onSubmit={submit}
        className="flex max-w-2xl flex-col gap-4 rounded-card border border-line bg-white p-5 md:p-6"
      >
        <PayoutDataFields
          form={form}
          fields={missing}
          company={payoutData}
          loaded={getLoadedPayoutValues(payoutData)}
        />
        {errorMessage && <Alert>{errorMessage}</Alert>}
        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <Button type="submit" size="lg" className="sm:flex-1" isLoading={save.isPending} loadingLabel="Guardando…">
            Guardar
          </Button>
          <Button as={Link} to={returnPath} size="lg" variant="secondary" isDisabled={save.isPending}>
            Cancelar
          </Button>
        </div>
      </form>
      {note && missing.includes('tax_condition') && <p className="text-xs text-ink-muted">{note}</p>}
    </div>
  )
}
