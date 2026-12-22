import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { StatusCard } from '@/components/StatusCard'
import { CenteredLayout } from '@/layouts/CenteredLayout'
import { useConfirmBankChange } from '../hooks/useConfirmBankChange'

/** Vencido, usado, reemplazado por otro pedido o mal copiado (FR-037). */
const INVALID_LINK_STATUSES = [410, 422]

/**
 * Página pública que abre el email de cambio de cuenta (FR-036, FR-037, A23). Abrirla no cambia nada: la cuenta se
 * confirma recién con el botón. El código del link no se guarda ni se registra (FR-025).
 */
export default function ConfirmBankAccountPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const confirmation = useConfirmBankChange()
  const headingRef = useRef(/** @type {HTMLHeadingElement | null} */ (null))

  const isLinkInvalid = !token || INVALID_LINK_STATUSES.includes(confirmation.error?.status)
  const isFinished = confirmation.isSuccess || confirmation.isError
  useEffect(() => {
    if (isFinished && (confirmation.isSuccess || isLinkInvalid)) headingRef.current?.focus()
  }, [isFinished, confirmation.isSuccess, isLinkInvalid])

  const goToPayments = (
    <Button as={Link} to="/pagos">
      Ir a Pagos
    </Button>
  )

  let content
  if (confirmation.isSuccess) {
    content = (
      <StatusCard headingRef={headingRef} title="Listo, tu cuenta quedó actualizada">
        {goToPayments}
      </StatusCard>
    )
  } else if (isLinkInvalid) {
    content = (
      <StatusCard
        headingRef={headingRef}
        title="Este link ya no sirve"
        description="Si todavía querés cambiar la cuenta, pedilo de nuevo desde Pagos."
      >
        {goToPayments}
      </StatusCard>
    )
  } else {
    content = (
      <StatusCard title="Confirmá tu nueva cuenta de cobro">
        {confirmation.isError && (
          <Alert>
            {confirmation.error.status === 429
              ? 'Hiciste muchos intentos. Esperá un minuto y probá de nuevo.'
              : 'No pudimos confirmar la cuenta. Revisá tu conexión y probá de nuevo.'}
          </Alert>
        )}
        <Button onClick={() => confirmation.mutate(token)} isLoading={confirmation.isPending} loadingLabel="Confirmando…">
          Confirmar cuenta
        </Button>
      </StatusCard>
    )
  }

  return <CenteredLayout>{content}</CenteredLayout>
}
