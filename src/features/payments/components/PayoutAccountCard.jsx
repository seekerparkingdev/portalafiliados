import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { usePayoutAccount } from '../hooks/usePayoutAccount'
import { formatDateTime } from '../utils/settlement-format'
import { BankAccountForm } from './BankAccountForm'

const LINK_CLASS =
  'inline-flex min-h-11 cursor-pointer items-center self-start text-sm font-semibold text-action underline underline-offset-2 hover:text-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action'

/**
 * "Tu cuenta de cobro": la cuenta enmascarada, el cambio y los datos pendientes, con su propia carga
 * y error (A9, A13, A14, FR-021 a FR-024).
 * @param {{
 *   affiliateId: number,
 *   country: 'mx' | 'ar',
 *   canManage: boolean,
 *   savedNotice?: string,
 * }} props
 */
export function PayoutAccountCard({ affiliateId, country, canManage, savedNotice }) {
  const account = usePayoutAccount(affiliateId)
  const [isEditing, setIsEditing] = useState(false)
  const [hasSaved, setHasSaved] = useState(false)
  const updateButtonRef = useRef(/** @type {HTMLButtonElement | null} */ (null))

  const closeForm = () => {
    setIsEditing(false)
    // El foco vuelve al botón que abrió el formulario.
    requestAnimationFrame(() => updateButtonRef.current?.focus())
  }

  let content
  if (account.isPending) {
    content = <Spinner className="py-4" />
  } else if (account.isError) {
    content = (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm text-ink-label">No pudimos cargar tu cuenta de cobro</p>
        <Button variant="secondary" onClick={() => account.refetch()} isLoading={account.isFetching}>
          Reintentar
        </Button>
      </div>
    )
  } else if (account.data.status === 'pending') {
    content = (
      <div className="flex flex-col gap-3">
        <Alert variant="warning">Faltan tus datos para cobrar. Sin ellos no podemos pagarte.</Alert>
        {canManage && (
          <Button as={Link} to="/pagos/datos-para-cobrar">
            Completar datos para cobrar
          </Button>
        )}
      </div>
    )
  } else {
    const { kind, lastDigits, holdUntil, status } = account.data
    const isOnHold = status === 'awaiting_confirmation' || status === 'on_hold'
    content = (
      <div className="flex flex-col gap-1">
        <p className="text-sm">
          {kind === 'clabe' ? 'CLABE terminada en' : 'CBU / CVU terminado en'}{' '}
          <span className="font-bold">{lastDigits}</span>
        </p>
        {hasSaved && (
          <Alert variant="success">
            Te enviamos un email para confirmar la nueva cuenta. Los pagos quedan en espera 24 h.
          </Alert>
        )}
        {isOnHold && holdUntil && !hasSaved && (
          <Alert variant="warning">
            Pagos en espera hasta el {formatDateTime(holdUntil, country)}. Confirmá la cuenta nueva desde el email
            que te enviamos.
          </Alert>
        )}
        {canManage &&
          (isEditing ? (
            <div className="pt-2">
              <BankAccountForm
                affiliateId={affiliateId}
                kind={kind}
                onSaved={() => {
                  setHasSaved(true)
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
                setHasSaved(false)
                setIsEditing(true)
              }}
              className={LINK_CLASS}
            >
              Actualizar datos bancarios
            </button>
          ))}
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
