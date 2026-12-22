import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { TextField } from '@/components/TextField'
import { env } from '@/config/env'
import { PAYOUT_FIELD_MESSAGES } from '@/utils/payout-data'
import { useRequestBankChange } from '../hooks/useRequestBankChange'
import { bankAccountFormSchema } from '../schemas/payments.schema'

const FIELD_LABEL = env.country === 'ar' ? 'Nuevo CBU / CVU' : 'Nueva CLABE'

/** @param {import('@/lib/api-error').ApiError} error */
const getErrorMessage = (error) =>
  error.status === 403
    ? 'No tenés permiso para hacer esto.'
    : 'No pudimos guardar la cuenta. Revisá tu conexión y probá de nuevo.'

/**
 * Nueva CLABE o CBU / CVU, en el mismo recuadro de la cuenta. Solo pide la cuenta nueva (A13, FR-022).
 * @param {{ affiliateId: number, onSaved: () => void, onCancel: () => void }} props
 */
export function BankAccountForm({ affiliateId, onSaved, onCancel }) {
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(bankAccountFormSchema), defaultValues: { bank_account: '' } })
  const request = useRequestBankChange(affiliateId)

  useEffect(() => setFocus('bank_account'), [setFocus])

  const save = handleSubmit((form) =>
    request.mutate(form, {
      onSuccess: () => {
        // Se vacía: la cuenta escrita no queda en la pantalla (FR-025).
        reset()
        onSaved()
      },
      onError: (error) => {
        if (error.status === 422) {
          setError('bank_account', { message: PAYOUT_FIELD_MESSAGES.bank_account }, { shouldFocus: true })
        }
      },
    }),
  )

  return (
    <form noValidate onSubmit={save} className="flex flex-col gap-3">
      <TextField
        size="lg"
        label={FIELD_LABEL}
        inputMode="numeric"
        autoComplete="off"
        error={errors.bank_account?.message}
        {...register('bank_account')}
      />
      {request.isError && request.error.status !== 422 && <Alert>{getErrorMessage(request.error)}</Alert>}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button type="submit" isLoading={request.isPending} loadingLabel="Guardando…">
          Guardar
        </Button>
        <Button
          variant="secondary"
          isDisabled={request.isPending}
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
