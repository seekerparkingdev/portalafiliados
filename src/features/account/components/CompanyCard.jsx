import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { getMissingPayoutFields } from '@/utils/payout-data'
import { formatDeadline } from '@/utils/payout-format'
import { getCompanyRows } from '../utils/account-format'
import { AccountCard, CardLoadError, CardLoading } from './AccountCard'
import { EditCompanyForm } from './EditCompanyForm'

/** Textos de Pagos y de la activación, para que digan lo mismo (A2, A19, A23). */
const PENDING_NOTICE = 'Faltan tus datos para cobrar. Sin ellos no podemos pagarte.'
const SAVED_NOTICE = 'Guardamos tus datos. Finanzas revisa tu constancia antes de tu primer pago.'
const NO_FISCAL_DATA_NOTICE = 'Tus datos fiscales serán completados por Seeker antes de tu primera liquidación.'
/** La cuenta de cobro de cada país, para la nota de "Editar datos" (FR-008). */
const BANK_ACCOUNT_NAME = { mx: 'la CLABE', ar: 'el CBU / CVU' }

/**
 * "Datos de la empresa y cobro" (US1, US2): los datos y la cuenta enmascarada, lo que falta y su edición.
 * @param {{
 *   affiliateId: number,
 *   company: import('@tanstack/react-query').UseQueryResult<import('@/utils/payout-data.schema').PayoutDataResponse>,
 *   country: 'mx' | 'ar',
 *   canManage: boolean,
 *   hasSaved: boolean,
 *   onPermissionLost: () => void,
 * }} props
 */
export function CompanyCard({ affiliateId, company, country, canManage, hasSaved, onPermissionLost }) {
  const [isEditing, setIsEditing] = useState(false)
  const [savedFields, setSavedFields] = useState(/** @type {string[]} */ ([]))
  const editButtonRef = useRef(/** @type {HTMLButtonElement | null} */ (null))
  const mustReturnFocus = useRef(false)

  const closeForm = () => {
    mustReturnFocus.current = true
    setIsEditing(false)
  }
  // Al cerrar el formulario, el foco vuelve al botón que lo abrió (FR-027).
  useEffect(() => {
    if (isEditing || !mustReturnFocus.current) return
    mustReturnFocus.current = false
    editButtonRef.current?.focus()
  }, [isEditing])

  let content
  if (company.isPending) {
    content = <CardLoading />
  } else if (!company.data) {
    content = (
      <CardLoadError
        title="No pudimos cargar los datos de tu empresa"
        onRetry={() => company.refetch()}
        isRetrying={company.isFetching}
      />
    )
  } else {
    const { data } = company
    const isIncomplete = getMissingPayoutFields(data).length > 0
    const showsForm = isEditing && canManage && !isIncomplete
    const rows = getCompanyRows(data, country).filter(({ isEditable }) => !showsForm || !isEditable)
    const deadline = data.pending_bank_change && formatDeadline(data.pending_bank_change.expires_at, country)
    const hasRequestedAccount = savedFields.includes('bank_account')
    content = (
      <div className="flex flex-col gap-3.5">
        {isIncomplete && (
          <div className="flex flex-col gap-3">
            <Alert variant="warning">{PENDING_NOTICE}</Alert>
            {canManage && (
              <Button
                as={Link}
                to="/pagos/datos-para-cobrar"
                state={{ returnTo: '/cuenta' }}
                className="w-full sm:w-auto sm:self-start"
              >
                Completar datos para cobrar
              </Button>
            )}
          </div>
        )}
        {savedFields.some((field) => field !== 'bank_account') && (
          <Alert variant="success">Guardamos los cambios.</Alert>
        )}
        {deadline && hasRequestedAccount && (
          <Alert variant="success">
            Te enviamos un email para confirmar la nueva cuenta. Tenés hasta el {deadline}; mientras tanto sigue vigente
            la anterior.
          </Alert>
        )}
        {deadline && !hasRequestedAccount && (
          <Alert variant="warning">
            Hay un cambio de cuenta sin confirmar. Se puede confirmar hasta el {deadline} desde el email que recibió
            quien lo pidió; mientras tanto sigue vigente la anterior.
          </Alert>
        )}
        {(!data.legal_name || !data.tax_id) && <Alert variant="warning">{NO_FISCAL_DATA_NOTICE}</Alert>}
        {rows.length > 0 && (
          <dl className="flex flex-col gap-3.5">
            {rows.map(({ label, value }) => (
              <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-3.5 text-sm">
                <dt className="text-ink-label">{label}</dt>
                <dd className="font-semibold wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {showsForm && (
          <EditCompanyForm
            affiliateId={affiliateId}
            company={data}
            onSaved={(fields) => {
              setSavedFields(fields)
              closeForm()
            }}
            onCancel={closeForm}
            onPermissionLost={onPermissionLost}
          />
        )}
        {canManage && !isIncomplete && (
          <>
            {!showsForm && (
              <Button
                ref={editButtonRef}
                variant="secondary"
                onClick={() => {
                  setSavedFields([])
                  setIsEditing(true)
                }}
                className="w-full sm:w-auto sm:self-start"
              >
                Editar datos
              </Button>
            )}
            <p className="text-xs text-ink-muted">
              Cambiar {BANK_ACCOUNT_NAME[country]} pide confirmar por email.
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
