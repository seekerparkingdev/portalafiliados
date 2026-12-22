import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { FileField } from '@/components/FileField'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { env } from '@/config/env'
import { payoutCountry } from '@/config/payout-country'
import { isAccessLostError } from '@/hooks/useAccessLost'
import { PAYOUT_FIELD_MESSAGES } from '@/utils/payout-data'
import { useUpdateCompany } from '../hooks/useUpdateCompany'

const { schema, taxCondition, bankAccount, certificateLabel } = payoutCountry
const isArgentina = env.country === 'ar'

/** Cómo nombra cada dato el error al guardar (A18). */
const FIELD_NAMES = {
  tax_condition: isArgentina ? 'la condición frente al IVA' : 'el régimen fiscal',
  tax_certificate: 'la constancia',
  bank_account: 'la cuenta',
}

const listFormat = new Intl.ListFormat('es', { type: 'conjunction' })

/** Valida solo lo que se completó: la constancia y la cuenta vacías quedan como estaban (FR-009). */
const resolveFilled = (values, context, options) => {
  const filled = { tax_condition: true }
  if (values.tax_certificate) filled.tax_certificate = true
  if (values.bank_account.trim()) filled.bank_account = true
  return zodResolver(schema.pick(filled))(values, context, options)
}

/**
 * Mensaje general de lo que no se pudo guardar. Lo que Seeker rechazó por su valor va en el campo.
 * @param {{ field: string, error: import('@/lib/api-error').ApiError }[]} failed
 */
function getErrorMessage(failed) {
  const others = failed.filter(({ error }) => error.status !== 422)
  if (others.length === 0) return undefined
  if (others.some(({ error }) => error.status === 403)) return 'No tenés permiso para hacer esto.'
  return `No pudimos guardar ${listFormat.format(others.map(({ field }) => FIELD_NAMES[field]))}. Revisá tu conexión y probá de nuevo.`
}

/**
 * "Editar datos": régimen o condición frente al IVA, constancia y cuenta de cobro, en la misma tarjeta (A16 a A18,
 * FR-008, FR-009). Envía solo lo que cambió.
 * @param {{
 *   affiliateId: number,
 *   company: import('@/utils/payout-data.schema').PayoutDataResponse,
 *   onSaved: (savedFields: string[]) => void,
 *   onCancel: () => void,
 *   onPermissionLost: () => void,
 * }} props
 */
export function EditCompanyForm({ affiliateId, company, onSaved, onCancel, onPermissionLost }) {
  const {
    control,
    register,
    handleSubmit,
    setFocus,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: resolveFilled,
    defaultValues: { tax_condition: company.tax_condition ?? '', bank_account: '', tax_certificate: null },
  })
  const update = useUpdateCompany(affiliateId)

  useEffect(() => setFocus('tax_condition'), [setFocus])

  const save = handleSubmit((values) => {
    const changes = { ...values }
    if (changes.tax_condition === company.tax_condition) delete changes.tax_condition
    if (Object.keys(changes).length === 0) {
      onCancel()
      return
    }
    update.mutate(changes, {
      onSuccess: ({ saved, failed }) => {
        if (failed.length === 0) {
          onSaved(saved)
          return
        }
        if (failed.some(({ error }) => isAccessLostError(error))) onPermissionLost()
        // Lo guardado se vacía, para que al reintentar se envíe solo lo que falta. La cuenta no queda en pantalla.
        if (saved.includes('tax_certificate')) setValue('tax_certificate', null)
        if (saved.includes('bank_account')) setValue('bank_account', '')
        for (const { field, error } of failed) {
          if (error.status === 422) setError(field, { message: PAYOUT_FIELD_MESSAGES[field] }, { shouldFocus: true })
        }
      },
    })
  })

  const handleCertificateChange = (file) => {
    // Un archivo que no sirve se avisa al elegirlo, sin esperar al envío.
    setValue('tax_certificate', file, { shouldValidate: Boolean(file), shouldDirty: true })
    if (!file) clearErrors('tax_certificate')
  }

  const result = update.data
  const errorMessage = result && getErrorMessage(result.failed)
  const hasPartialSave = result?.failed.length > 0 && result.saved.length > 0

  return (
    <form noValidate onSubmit={save} aria-label="Editar datos" className="flex flex-col gap-3.5">
      <p className="text-13 text-ink-muted">Dejá vacío lo que no quieras cambiar.</p>
      <SelectField
        label={taxCondition.label}
        placeholder={null}
        options={company.tax_conditions.map(({ id, name }) => ({ value: id, label: name }))}
        error={errors.tax_condition?.message}
        {...register('tax_condition')}
      />
      <Controller
        control={control}
        name="tax_certificate"
        render={({ field }) => (
          <FileField
            label={certificateLabel}
            accept="application/pdf"
            file={field.value}
            onChange={handleCertificateChange}
            inputRef={field.ref}
            error={errors.tax_certificate?.message}
          />
        )}
      />
      <TextField
        size="lg"
        label={isArgentina ? 'Nuevo CBU / CVU' : 'Nueva CLABE'}
        placeholder={bankAccount.placeholder}
        inputMode="numeric"
        autoComplete="off"
        error={errors.bank_account?.message}
        {...register('bank_account')}
      />
      {hasPartialSave && <Alert variant="success">Los demás cambios se guardaron.</Alert>}
      {errorMessage && <Alert>{errorMessage}</Alert>}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        <Button type="submit" isLoading={update.isPending} loadingLabel="Guardando…">
          Guardar
        </Button>
        <Button variant="secondary" isDisabled={update.isPending} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
