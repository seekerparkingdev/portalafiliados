import { useRef, useState } from 'react'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { useChangeMemberRole } from '../hooks/useChangeMemberRole'
import { useRemoveMember } from '../hooks/useRemoveMember'
import { useResendInvitation } from '../hooks/useResendInvitation'
import { ROLE_LABELS } from '../utils/account-format'
import { AccountCard, CardLoadError, CardLoading } from './AccountCard'
import { InviteForm } from './InviteForm'
import { TeamCards } from './TeamCards'
import { TeamTable } from './TeamTable'

/** Qué no se pudo hacer, para el error de conexión (A11). */
const FAILED_ACTIONS = {
  resend: 'reenviar la invitación',
  role: 'cambiar el rol',
  remove: 'quitar el acceso',
}

/**
 * Mensaje de un cambio que Seeker rechazó (A11, FR-020, FR-021).
 * @param {string | undefined} code
 * @param {keyof typeof FAILED_ACTIONS} kind
 */
function getErrorMessage(code, kind) {
  if (code === 'ROLE_LAST_ADMIN') return 'Tiene que quedar al menos un Admin en el equipo.'
  return `No pudimos ${FAILED_ACTIONS[kind]}. Revisá tu conexión y probá de nuevo.`
}

/**
 * "Usuarios de tu equipo", solo para Admin (US3, US4): la lista, invitar, reenviar, cambiar el rol y quitar.
 * Los mensajes van arriba de la lista y se van al hacer otra acción (A15).
 * @param {{
 *   affiliateId: string,
 *   affiliateName: string,
 *   team: import('@tanstack/react-query').UseQueryResult<import('../schemas/account.schema').Team>,
 *   onPermissionLost: () => void,
 * }} props
 */
export function TeamCard({ affiliateId, affiliateName, team, onPermissionLost }) {
  const [isInviting, setIsInviting] = useState(false)
  const [message, setMessage] = useState(
    /** @type {{ variant: 'success' | 'error', text: string } | null} */ (null),
  )
  const inviteButtonRef = useRef(/** @type {HTMLButtonElement | null} */ (null))
  const resend = useResendInvitation(affiliateId)
  const changeRole = useChangeMemberRole(affiliateId)
  const remove = useRemoveMember(affiliateId)

  /** @type {import('./MemberActions').TeamActions['pending']} */
  let pending = null
  if (resend.isPending) pending = { memberId: resend.variables, kind: 'resend' }
  else if (changeRole.isPending) pending = { ...changeRole.variables, kind: 'role' }
  else if (remove.isPending) pending = { memberId: remove.variables, kind: 'remove' }

  /** @param {keyof typeof FAILED_ACTIONS} kind */
  const showError = (kind) => (error) => {
    // Sin permiso, la tarjeta deja de mostrarse: el aviso lo muestra la página (caso límite "Rol cambiado").
    if (error?.code === 'FORBIDDEN_ROLE') onPermissionLost()
    else setMessage({ variant: 'error', text: getErrorMessage(error?.code, kind) })
  }
  /** @param {string} text */
  const showSuccess = (text) => setMessage({ variant: 'success', text })

  /** @type {import('./MemberActions').TeamActions} */
  const actions = {
    pending,
    resend: (member) => {
      if (pending) return
      setMessage(null)
      resend.mutate(member.id, {
        onSuccess: () => showSuccess(`Le reenviamos la invitación a ${member.email}.`),
        onError: showError('resend'),
      })
    },
    changeRole: (member, role) => {
      if (pending) return
      setMessage(null)
      changeRole.mutate(
        { memberId: member.id, role },
        {
          onSuccess: (updated) => showSuccess(`Ahora ${updated.name} es ${ROLE_LABELS[updated.role]}.`),
          onError: showError('role'),
        },
      )
    },
    remove: (member, onDone) => {
      if (pending) return
      setMessage(null)
      remove.mutate(member.id, {
        onSuccess: () => {
          onDone()
          showSuccess(`${member.name} ya no tiene acceso a ${affiliateName}.`)
        },
        onError: showError('remove'),
      })
    },
  }

  const closeInvite = () => {
    setIsInviting(false)
    // El foco vuelve al botón que abrió el formulario.
    requestAnimationFrame(() => inviteButtonRef.current?.focus())
  }

  let content
  if (team.isPending) {
    content = <CardLoading />
  } else if (team.isError) {
    content = (
      <CardLoadError
        title="No pudimos cargar tu equipo"
        onRetry={() => team.refetch()}
        isRetrying={team.isFetching}
      />
    )
  } else {
    content = (
      <>
        <TeamTable members={team.data.items} actions={actions} />
        <TeamCards members={team.data.items} actions={actions} />
      </>
    )
  }

  const inviteButton = isInviting ? null : (
    <Button
      ref={inviteButtonRef}
      variant="secondary"
      onClick={() => {
        setMessage(null)
        setIsInviting(true)
      }}
      className="w-full sm:w-auto"
    >
      + Invitar usuario
    </Button>
  )

  return (
    <AccountCard titleId="team-title" title="Usuarios de tu equipo" action={inviteButton}>
      <p className="-mt-1.5 text-13 text-ink-muted">Solo el rol Admin puede invitar o quitar usuarios.</p>
      {isInviting && (
        <InviteForm
          affiliateId={affiliateId}
          onInvited={(member) => {
            showSuccess(`Le enviamos la invitación a ${member.email}. Vence en 7 días.`)
            closeInvite()
          }}
          onCancel={closeInvite}
          onPermissionLost={onPermissionLost}
        />
      )}
      <div aria-live="polite" className="empty:hidden">
        {message?.variant === 'success' && <Alert variant="success">{message.text}</Alert>}
      </div>
      {message?.variant === 'error' && <Alert>{message.text}</Alert>}
      {content}
      <p className="text-xs text-ink-muted">
        Admin: todo, incluido equipo y datos de cobro. Finanzas: ver todo, subir facturas y editar datos de cobro.
        Lectura: solo ver. Ningún rol ve el % ni la base de la comisión.
      </p>
    </AccountCard>
  )
}
