import { useState } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { formatHoldUntil, getCompanyRows } from '../utils/account-format'
import { AccountCard, CardLoadError, CardLoading } from './AccountCard'

/** Textos de Pagos (spec 007 A13 y A14), para que las dos secciones digan lo mismo (A2, A3). */
const PENDING_NOTICE = 'Faltan tus datos para cobrar. Sin ellos no podemos pagarte.'
const SAVED_NOTICE = 'Guardamos tus datos. Finanzas revisa tu constancia antes de tu primer pago.'

/**
 * "Datos de la empresa y cobro" (US1, US2): los datos y la cuenta enmascarada, o el aviso de que faltan.
 * @param {{
 *   company: import('@tanstack/react-query').UseQueryResult<import('../schemas/account.schema').Company>,
 *   country: 'mx' | 'ar',
 *   canManage: boolean,
 *   hasSaved: boolean,
 * }} props
 */
export function CompanyCard({ company, country, canManage, hasSaved }) {
  const [isEditNoticeShown, setIsEditNoticeShown] = useState(false)

  let content
  if (company.isPending) {
    content = <CardLoading />
  } else if (company.isError) {
    content = (
      <CardLoadError
        title="No pudimos cargar los datos de tu empresa"
        onRetry={() => company.refetch()}
        isRetrying={company.isFetching}
      />
    )
  } else if (company.data.account.status === 'pending') {
    content = (
      <div className="flex flex-col gap-3">
        <Alert variant="warning">{PENDING_NOTICE}</Alert>
        {canManage && (
          <Button as={Link} to="/pagos/datos-para-cobrar" state={{ returnTo: '/cuenta' }} className="w-full sm:w-auto sm:self-start">
            Completar datos para cobrar
          </Button>
        )}
      </div>
    )
  } else {
    const { status, holdUntil } = company.data.account
    const isOnHold = (status === 'awaiting_confirmation' || status === 'on_hold') && holdUntil
    content = (
      <div className="flex flex-col gap-3.5">
        <dl className="flex flex-col gap-3.5">
          {getCompanyRows(company.data, country).map(({ label, value }) => (
            <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-3.5 text-sm">
              <dt className="text-ink-label">{label}</dt>
              <dd className="font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
        {isOnHold && (
          <Alert variant="warning">
            Pagos en espera hasta el {formatHoldUntil(holdUntil, country)}. Confirmá la cuenta nueva desde el email
            que te enviamos.
          </Alert>
        )}
        {canManage && (
          <>
            <Button variant="secondary" onClick={() => setIsEditNoticeShown(true)} className="w-full sm:w-auto sm:self-start">
              Editar datos
            </Button>
            {/* Qué cambia "Editar datos" está pendiente de producto: muestra el aviso provisional (FR-008). */}
            <p aria-live="polite" className="text-sm text-ink-label empty:hidden">
              {isEditNoticeShown ? 'Estamos construyendo esta opción.' : ''}
            </p>
            <p className="text-xs text-ink-muted">
              Cambiar la CLABE o el CBU pide confirmar por email y bloquea pagos por 24 h.
            </p>
          </>
        )}
      </div>
    )
  }

  return (
    <AccountCard titleId="company-title" title="Datos de la empresa y cobro">
      {hasSaved && <Alert variant="success">{SAVED_NOTICE}</Alert>}
      {content}
    </AccountCard>
  )
}
