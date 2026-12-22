import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router'
import { Button } from '@/components/Button'
import { PaymentsCard } from '@/components/PaymentsCard'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { PayoutAccountCard } from '../components/PayoutAccountCard'
import { usePaymentsSummary } from '../hooks/usePaymentsSummary'

/** Aviso al volver de completar los datos para cobrar (A14). */
const PAYOUT_DATA_SAVED_NOTICE = 'Guardamos tus datos. Finanzas revisa tu constancia antes de tu primer pago.'

/**
 * Montos de las comisiones, con su propia carga y error (A22, A28, FR-026, FR-034).
 * @param {{ affiliateId: number, country: 'mx' | 'ar', currency: string }} props
 */
function PaymentsSummary({ affiliateId, country, currency }) {
  const summary = usePaymentsSummary(affiliateId, true)

  if (summary.data) {
    return <PaymentsCard payments={summary.data} country={country} currency={currency} hidesEmptyCollected />
  }
  if (summary.isPending) {
    return (
      <div className="flex min-h-48 items-center justify-center rounded-card border border-line bg-white">
        <Spinner />
      </div>
    )
  }
  return (
    <div role="alert" className="flex justify-center">
      <StatusCard
        showLogo={false}
        titleAs="h2"
        title="No pudimos cargar tus pagos"
        description="Revisá tu conexión y probá de nuevo."
      >
        <Button onClick={() => summary.refetch()} isLoading={summary.isFetching}>
          Reintentar
        </Button>
      </StatusCard>
    </div>
  )
}

/**
 * Pagos (4.5), etapa 1: los montos, si el afiliado ve su comisión, y la cuenta de cobro, para Admin y Finanzas
 * (FR-001, FR-003, D16). Las liquidaciones y facturas llegan con el módulo Finanzas (`SettlementsPage`).
 */
export default function PaymentsPage() {
  const {
    affiliate: { id: affiliateId, currency },
    country,
    commission_mode: commissionMode,
    sees_billing_data: seesBillingData,
  } = useOutletContext()
  const showsAmounts = commissionMode !== 'none'

  // "Guardamos tus datos" se muestra una sola vez: se toma al entrar y se borra del historial, para que no
  // vuelva al recargar ni al volver atrás (A14).
  const location = useLocation()
  const navigate = useNavigate()
  const [savedNotice] = useState(() => (location.state?.payoutDataSaved ? PAYOUT_DATA_SAVED_NOTICE : undefined))
  useEffect(() => {
    if (location.state?.payoutDataSaved) navigate(location.pathname, { replace: true, state: null })
  }, [location.state, location.pathname, navigate])

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Pagos</h1>
      <div className="grid items-start gap-5 lg:grid-cols-3">
        {showsAmounts && (
          <div className="min-w-0 lg:col-span-2">
            <PaymentsSummary affiliateId={affiliateId} country={country} currency={currency} />
          </div>
        )}
        {seesBillingData && (
          <div
            className={`min-w-0 rounded-card border border-line bg-white p-5 md:p-6 ${showsAmounts ? '' : 'lg:col-span-2'}`}
          >
            <PayoutAccountCard affiliateId={affiliateId} country={country} savedNotice={savedNotice} />
          </div>
        )}
      </div>
    </div>
  )
}
