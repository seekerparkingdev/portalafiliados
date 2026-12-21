import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate, useOutletContext } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { PayoutDataFields } from '@/components/PayoutDataFields'
import { Spinner } from '@/components/Spinner'
import { PAYOUT_DATA_DEFAULTS, payoutCountry } from '@/config/payout-country'
import { usePayoutAccount } from '../hooks/usePayoutAccount'
import { useSavePayoutData } from '../hooks/useSavePayoutData'
import { useSettlements } from '../hooks/useSettlements'
import { payoutDataFormSchema } from '../schemas/payments.schema'

/** Desde Cuenta y equipo se vuelve ahí; desde cualquier otro lado, a Pagos (spec 008 D5). */
const RETURN_PATHS = new Set(['/cuenta'])

/** @param {unknown} returnTo */
const getReturnPath = (returnTo) => (RETURN_PATHS.has(returnTo) ? returnTo : '/pagos')

/** @param {string | undefined} code */
const getErrorMessage = (code) =>
  code === 'FORBIDDEN_ROLE'
    ? 'No tenés permiso para hacer esto.'
    : 'No pudimos guardar tus datos. Revisá tu conexión y probá de nuevo.'

/**
 * "Completar datos para cobrar": los mismos campos del paso 2 de la activación, para quien los salteó
 * (A14, FR-024). Solo Admin y Finanzas, y solo con los datos pendientes; si no, vuelve a donde vino.
 */
export default function PayoutDataPage() {
  const { id: affiliateId } = useOutletContext().affiliate
  const returnPath = getReturnPath(useLocation().state?.returnTo)
  const settlements = useSettlements(affiliateId, 1)
  const account = usePayoutAccount(affiliateId)

  if (settlements.isPending || account.isPending) return <Spinner className="flex-1" />
  const canManage = settlements.data?.canManage ?? false
  if (!canManage || account.data?.status !== 'pending') return <Navigate to={returnPath} replace />
  return <PayoutDataForm affiliateId={affiliateId} returnPath={returnPath} />
}

/** @param {{ affiliateId: number, returnPath: string }} props */
function PayoutDataForm({ affiliateId, returnPath }) {
  const navigate = useNavigate()
  const form = useForm({
    resolver: zodResolver(payoutDataFormSchema),
    defaultValues: { legal_name: '', tax_id: '', ...PAYOUT_DATA_DEFAULTS },
  })
  const save = useSavePayoutData(affiliateId)

  const submit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: () => navigate(returnPath, { replace: true, state: { payoutDataSaved: true } }),
    }),
  )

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
        <PayoutDataFields form={form} withCompanyFields />
        {save.isError && <Alert>{getErrorMessage(save.error?.code)}</Alert>}
        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <Button type="submit" size="lg" className="sm:flex-1" isLoading={save.isPending} loadingLabel="Guardando…">
            Guardar
          </Button>
          <Button as={Link} to={returnPath} size="lg" variant="secondary" isDisabled={save.isPending}>
            Cancelar
          </Button>
        </div>
      </form>
      {payoutCountry.note && <p className="text-xs text-ink-muted">{payoutCountry.note}</p>}
    </div>
  )
}
