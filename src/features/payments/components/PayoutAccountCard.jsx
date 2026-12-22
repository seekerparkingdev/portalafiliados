import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { getMissingPayoutFields } from '@/utils/payout-data'
import { usePayoutData } from '../hooks/usePayoutData'
import { formatDeadline } from '../utils/payout-format'
import { BankAccountForm } from './BankAccountForm'

const ACCOUNT_LABELS = { mx: 'CLABE terminada en', ar: 'CBU / CVU terminado en' }

/**
 * "Tu cuenta de cobro", solo para Admin y Finanzas: la cuenta enmascarada, su cambio y los datos que faltan, con su
 * propia carga y error (A13, A14, A24, FR-021 a FR-024).
 * @param {{ affiliateId: number, country: 'mx' | 'ar', savedNotice?: string }} props
 */
export function PayoutAccountCard({ affiliateId, country, savedNotice }) {
  const payoutData = usePayoutData(affiliateId, true)
  const [isEditing, setIsEditing] = useState(false)
  const [hasRequested, setHasRequested] = useState(false)
  const updateButtonRef = useRef(/** @type {HTMLButtonElement | null} */ (null))

  const mustReturnFocus = useRef(false)

  const closeForm = () => {
    mustReturnFocus.current = true
    setIsEditing(false)
  }

  // Al cerrar el formulario, el foco vuelve al botón que lo abrió.
  useEffect(() => {
    if (isEditing || !mustReturnFocus.current) return
    mustReturnFocus.current = false
    updateButtonRef.current?.focus()
  }, [isEditing])

  let content
  if (payoutData.isPending) {
    content = <Spinner className="py-4" />
  } else if (!payoutData.data) {
    content = (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-ink-label">
          No pudimos cargar tu cuenta de cobro
        </p>
        <Button variant="secondary" onClick={() => payoutData.refetch()} isLoading={payoutData.isFetching}>
          Reintentar
        </Button>
      </div>
    )
  } else {
    const { bank_account: bankAccount, pending_bank_change: pendingChange } = payoutData.data
    const deadline = pendingChange && formatDeadline(pendingChange.expires_at, country)
    content = (
      <div className="flex flex-col gap-3">
        {getMissingPayoutFields(payoutData.data).length > 0 && (
          <>
            <Alert variant="warning">Faltan tus datos para cobrar. Sin ellos no podemos pagarte.</Alert>
            <Button as={Link} to="/pagos/datos-para-cobrar">
              Completar datos para cobrar
            </Button>
          </>
        )}
        {bankAccount && (
          <div className="flex flex-col gap-1">
            <p className="text-sm">
              {ACCOUNT_LABELS[country]} <span className="font-bold">{bankAccount.slice(-4)}</span>
            </p>
            {deadline && hasRequested && (
              <Alert variant="success">
                Te enviamos un email para confirmar la nueva cuenta. Tenés hasta el {deadline}; mientras tanto sigue
                vigente la anterior.
              </Alert>
            )}
            {deadline && !hasRequested && (
              <Alert variant="warning">
                Hay un cambio de cuenta sin confirmar. Se puede confirmar hasta el {deadline} desde el email que
                recibió quien lo pidió; mientras tanto sigue vigente la anterior.
              </Alert>
            )}
            {isEditing ? (
              <div className="pt-2">
                <BankAccountForm
                  affiliateId={affiliateId}
                  onSaved={() => {
                    setHasRequested(true)
                    closeForm()
                  }}
                  onCancel={closeForm}
                />
              </div>
            ) : (
              <button
                ref={updateButtonRef}
                type="button"
                onClick={() => {
                  setHasRequested(false)
                  setIsEditing(true)
                }}
                className="inline-flex min-h-11 cursor-pointer items-center self-start text-sm font-semibold text-action underline underline-offset-2 hover:text-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
              >
                Actualizar datos bancarios
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <section aria-labelledby="payout-account-title" className="flex flex-col gap-2">
      <h2 id="payout-account-title" className="text-15 font-bold">
        Tu cuenta de cobro
      </h2>
      {savedNotice && <Alert variant="success">{savedNotice}</Alert>}
      {content}
    </section>
  )
}
