import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { useInviteMember } from '../hooks/useInviteMember'
import { inviteFormSchema } from '../schemas/account.schema'
import { ROLE_OPTIONS } from '../utils/account-format'

const SEND_ERROR = 'No pudimos enviar la invitación. Revisá tu conexión y probá de nuevo.'

/**
 * "Invitar usuario" en la misma tarjeta del equipo: nombre, email y rol (A6, FR-015, FR-016).
 * @param {{
 *   affiliateId: string,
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
      onSuccess: onInvited,
      onError: (error) => {
        if (error?.code === 'FORBIDDEN_ROLE') onPermissionLost()
        if (error?.code !== 'USER_EXISTS') return
        setError('email', { message: 'Ese usuario ya tiene acceso a este afiliado.' }, { shouldFocus: true })
      },
    }),
  )
  const hasSendError = invite.isError && !['USER_EXISTS', 'FORBIDDEN_ROLE'].includes(invite.error?.code)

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
