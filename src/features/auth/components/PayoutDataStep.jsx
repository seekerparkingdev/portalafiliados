import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { FileField } from '@/components/FileField'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { TAX_REGIMES } from '@/config/tax-regimes'
import { payoutDataFormSchema } from '../schemas/payout-data.schema'
import { StepHeading } from './StepHeading'

const TAX_REGIME_OPTIONS = TAX_REGIMES.map(({ code, name }) => ({
  value: code,
  label: `${code} - ${name}`,
}))

/**
 * Paso 2: datos para cobrar. Se puede completar después.
 * @param {{
 *   onSubmit: (form: import('../schemas/payout-data.schema').PayoutDataForm) => void,
 *   onSkip: () => void,
 *   isSubmitting: boolean,
 *   errorMessage?: string,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props
 */
export function PayoutDataStep({ onSubmit, onSkip, isSubmitting, errorMessage, headingRef }) {
  const {
    control,
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(payoutDataFormSchema),
    defaultValues: { legalName: '', taxId: '', taxRegime: '', clabe: '', taxCertificate: null },
  })

  const handleCertificateChange = (file) => {
    // Un archivo que no sirve se avisa al elegirlo, sin esperar al envío.
    setValue('taxCertificate', file, { shouldValidate: Boolean(file), shouldDirty: true })
    if (!file) clearErrors('taxCertificate')
  }

  return (
    <>
      <StepHeading
        ref={headingRef}
        title="Datos para cobrar tu comisión"
        description="Los usamos para validar tus facturas y transferirte. Podés completarlos después desde Pagos."
      />
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <TextField
          size="lg"
          label="Razón social"
          placeholder="Como figura en tu constancia fiscal"
          autoComplete="organization"
          error={errors.legalName?.message}
          {...register('legalName')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            size="lg"
            label="RFC"
            placeholder="12 o 13 caracteres"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            error={errors.taxId?.message}
            {...register('taxId')}
          />
          <SelectField
            label="Régimen fiscal"
            options={TAX_REGIME_OPTIONS}
            error={errors.taxRegime?.message}
            {...register('taxRegime')}
          />
        </div>
        <TextField
          size="lg"
          label="CLABE interbancaria"
          placeholder="18 dígitos"
          help="Debe estar a nombre de la razón social."
          inputMode="numeric"
          autoComplete="off"
          error={errors.clabe?.message}
          {...register('clabe')}
        />
        <Controller
          control={control}
          name="taxCertificate"
          render={({ field }) => (
            <FileField
              label="Constancia de situación fiscal (PDF)"
              accept="application/pdf"
              file={field.value}
              onChange={handleCertificateChange}
              inputRef={field.ref}
              error={errors.taxCertificate?.message}
            />
          )}
        />
        {errorMessage && <Alert>{errorMessage}</Alert>}
        <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
          <Button
            type="submit"
            size="lg"
            className="sm:flex-1"
            isLoading={isSubmitting}
            loadingLabel="Guardando…"
          >
            Guardar y continuar
          </Button>
          <Button size="lg" variant="secondary" onClick={onSkip} disabled={isSubmitting}>
            Completar después
          </Button>
        </div>
      </form>
      <p className="text-xs text-ink-muted">
        En Argentina se piden CUIT, condición frente al IVA y CBU/CVU.
      </p>
    </>
  )
}
