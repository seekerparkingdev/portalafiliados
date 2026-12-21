import { useRef } from 'react'
import { ROLE_LABELS, ROLE_OPTIONS } from '../utils/account-format'

const LINK_CLASS =
  'inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-action underline underline-offset-2 hover:text-action-hover aria-disabled:cursor-progress aria-disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action'

/**
 * Lo que se puede hacer con el equipo, desde `TeamCard`.
 * @typedef {Object} TeamActions
 * @property {(member: import('../schemas/account.schema').TeamMember) => void} resend
 * @property {(member: import('../schemas/account.schema').TeamMember, role: import('../schemas/account.schema').Role) => void} changeRole
 * @property {(member: import('../schemas/account.schema').TeamMember) => void} remove
 * @property {{ memberId: string, kind: 'resend' | 'role' | 'remove', role?: string } | null} pending
 *   La acción que se está enviando: mientras tanto, ninguna fila acepta otra (FR-021).
 * @property {string | null} confirmingId
 *   La persona con la confirmación de "Quitar" abierta: la tabla y las tarjetas muestran la misma (FR-027).
 * @property {(memberId: string | null) => void} setConfirmingId
 */

/** Activa y no es quien usa el portal: se le cambia el rol y se le quita el acceso (FR-018, FR-019). */
const isEditable = (member) => member.status === 'active' && !member.isCurrentUser

/**
 * Rol de la persona: un selector para las activas (A8), si no, el texto.
 * @param {{ member: import('../schemas/account.schema').TeamMember, actions: TeamActions, isFullWidth?: boolean }} props
 */
export function MemberRole({ member, actions, isFullWidth = false }) {
  if (!isEditable(member)) return <span>{ROLE_LABELS[member.role]}</span>
  const { pending } = actions
  const isSaving = pending?.memberId === member.id && pending.kind === 'role'
  const isBusy = pending !== null
  return (
    <select
      aria-label={`Rol de ${member.name}`}
      // Mientras se guarda muestra el rol elegido; si falla, vuelve al que confirme Seeker.
      value={isSaving ? pending.role : member.role}
      // Sin `disabled`: así el foco sigue en el selector mientras se guarda (FR-027).
      aria-disabled={isBusy || undefined}
      onChange={({ target }) => !isBusy && actions.changeRole(member, /** @type {any} */ (target.value))}
      className={`min-h-11 cursor-pointer rounded-field border border-line-field bg-white px-2 text-base text-ink aria-disabled:cursor-progress aria-disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-action md:text-sm ${isFullWidth ? 'w-full' : 'max-w-full'}`}
    >
      {ROLE_OPTIONS.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  )
}

/**
 * Acciones de una persona: "Reenviar" para las invitaciones (A7) y "Quitar" con confirmación en la misma
 * fila para las activas (A9). Sin acciones para quien usa el portal y las desactivadas (FR-017, FR-019).
 * @param {{ member: import('../schemas/account.schema').TeamMember, actions: TeamActions }} props
 */
export function MemberActions({ member, actions }) {
  const removeRef = useRef(/** @type {HTMLButtonElement | null} */ (null))
  const cancelRef = useRef(/** @type {HTMLButtonElement | null} */ (null))
  const { pending } = actions
  const isBusy = pending !== null
  const isOwnAction = pending?.memberId === member.id
  const isConfirming = actions.confirmingId === member.id

  if (member.status === 'invitation_pending' || member.status === 'invitation_expired') {
    const isResending = isOwnAction && pending.kind === 'resend'
    return (
      <button
        type="button"
        aria-label={isResending ? undefined : `Reenviar la invitación a ${member.name}`}
        aria-disabled={isBusy || undefined}
        onClick={() => !isBusy && actions.resend(member)}
        className={LINK_CLASS}
      >
        {isResending ? 'Reenviando…' : 'Reenviar'}
      </button>
    )
  }
  if (!isEditable(member)) return null

  const closeConfirm = () => {
    actions.setConfirmingId(null)
    requestAnimationFrame(() => removeRef.current?.focus())
  }

  if (isConfirming) {
    const isRemoving = isOwnAction && pending.kind === 'remove'
    return (
      <div role="group" aria-label={`Quitar el acceso de ${member.name}`} className="flex flex-col gap-1">
        <p className="text-sm font-semibold wrap-anywhere">¿Quitar el acceso de {member.name}?</p>
        <div className="flex flex-wrap gap-x-4">
          <button
            type="button"
            aria-disabled={isBusy || undefined}
            onClick={() => !isBusy && actions.remove(member)}
            className={`${LINK_CLASS} text-danger! hover:text-danger!`}
          >
            {isRemoving ? 'Quitando…' : 'Sí, quitar'}
          </button>
          <button
            ref={cancelRef}
            type="button"
            aria-disabled={isRemoving || undefined}
            onClick={() => !isRemoving && closeConfirm()}
            className={LINK_CLASS}
          >
            Cancelar
          </button>
        </div>
      </div>
    )
  }

  return (
    <button
      ref={removeRef}
      type="button"
      aria-label={`Quitar el acceso de ${member.name}`}
      aria-disabled={isBusy || undefined}
      onClick={() => {
        if (isBusy) return
        actions.setConfirmingId(member.id)
        // El foco va a "Cancelar", la opción que no cambia nada.
        requestAnimationFrame(() => cancelRef.current?.focus())
      }}
      className={LINK_CLASS}
    >
      Quitar
    </button>
  )
}
