import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { TextField } from '@/components/TextField'
import { useUpdateBankAccount } from '../hooks/useUpdateBankAccount'
import { cbuFormSchema, clabeFormSchema } from '../schemas/payments.schema'

/**
 * @param {string | undefined} code
 */
const getErrorMessage = (code) =>
  code === 'FORBIDDEN_ROLE'
    ? 'No tenés permiso para hacer esto.'
    : 'No pudimos guardar la cuenta. Revisá tu conexión y probá de nuevo.'

/**
 * Nueva CLABE o CBU / CVU, en el mismo recuadro de la cuenta (A13, FR-022). Solo pide la cuenta nueva.
 * @param {{
 *   affiliateId: number,
 *   kind: 'clabe' | 'cbu',
 *   onSaved: () => void,
 *   onCancel: () => void,
 * }} props
 */
export function BankAccountForm({ affiliateId, kind, onSaved, onCancel }) {
  const isClabe = kind === 'clabe'
  const name = isClabe ? 'clabe' : 'cbu'
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isClabe ? clabeFormSchema : cbuFormSchema),
    defaultValues: { [name]: '' },
  })
  const update = useUpdateBankAccount(affiliateId)

  useEffect(() => setFocus(name), [setFocus, name])

  const save = handleSubmit((form) =>
    update.mutate(form, {
      onSuccess: () => {
        // Se vacía: la cuenta escrita no queda en la pantalla (FR-025).
        reset()
        onSaved()
      },
    }),
  )

  return (
    <form noValidate onSubmit={save} className="flex flex-col gap-3">
      <TextField
        size="lg"
        label={isClabe ? 'Nueva CLABE' : 'Nuevo CBU / CVU'}
        inputMode="numeric"
        autoComplete="off"
        error={errors[name]?.message}
        {...register(name)}
      />
      {update.isError && <Alert>{getErrorMessage(update.error?.code)}</Alert>}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button type="submit" isLoading={update.isPending} loadingLabel="Guardando…">
          Guardar
        </Button>
        <Button
          variant="secondary"
          isDisabled={update.isPending}
          onClick={() => {
            reset()
            onCancel()
          }}
        >
          Cancelar
        </Button>
      </div>
    </form>
  )
}
