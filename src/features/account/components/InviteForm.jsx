import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { isAccessLostError } from '@/hooks/useAccessLost'
import { USER_EXISTS_CODIGO } from '../api/account.api'
import { useInviteMember } from '../hooks/useInviteMember'
import { inviteFormSchema } from '../schemas/account.schema'
import { ROLE_OPTIONS } from '../utils/account-format'
import { toTeamMember } from '../utils/team'

const SEND_ERROR = 'No pudimos enviar la invitación. Revisá tu conexión y probá de nuevo.'

/**
 * Error que va en el campo del email: ya está en el equipo o Seeker lo rechazó (FR-015, FR-016, A22).
 * @param {import('@/lib/api-error').ApiError | null} error
 */
function getEmailError(error) {
  if (error?.codigo === USER_EXISTS_CODIGO) return 'Ese usuario ya tiene acceso a este afiliado.'
  if (error?.status === 422) return 'No pudimos invitar a ese email. Revisalo o escribinos.'
  return undefined
}

/**
 * "Invitar usuario" en la misma tarjeta del equipo: nombre, email y rol (A6, FR-015, FR-016).
 * @param {{
 *   affiliateId: number,
 *   onInvited: (member: import('../schemas/account.schema').TeamMember) => void,
 *   onCancel: () => void,
 *   onPermissionLost: () => void,
 * }} props
 */
export function InviteForm({ affiliateId, onInvited, onCancel, onPermissionLost }) {
  const {
    register,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: { name: '', email: '', role: '' },
  })
  const invite = useInviteMember(affiliateId)

  useEffect(() => setFocus('name'), [setFocus])

  const send = handleSubmit((form) =>
    invite.mutate(/** @type {import('../schemas/account.schema').InviteForm} */ (form), {
      onSuccess: (row) => onInvited(toTeamMember(row)),
      onError: (error) => {
        if (isAccessLostError(error)) onPermissionLost()
        const message = getEmailError(error)
        if (message) setError('email', { message }, { shouldFocus: true })
      },
    }),
  )
  const hasSendError = invite.isError && !getEmailError(invite.error) && !isAccessLostError(invite.error)

  return (
    <form
      noValidate
      onSubmit={send}
      aria-label="Invitar usuario"
      className="flex flex-col gap-3 rounded-card border border-line bg-dropzone p-4"
    >
      <div className="grid gap-3 lg:grid-cols-3">
        <TextField size="lg" label="Nombre" autoComplete="off" error={errors.name?.message} {...register('name')} />
        <TextField
          size="lg"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="off"
          error={errors.email?.message}
          {...register('email')}
        />
        <SelectField
          label="Rol"
          placeholder="Elegí un rol"
          options={ROLE_OPTIONS}
          error={errors.role?.message}
          {...register('role')}
        />
      </div>
      {hasSendError && <Alert>{SEND_ERROR}</Alert>}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button type="submit" isLoading={invite.isPending} loadingLabel="Enviando…">
          Enviar invitación
        </Button>
        <Button variant="secondary" isDisabled={invite.isPending} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
