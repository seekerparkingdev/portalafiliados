import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { FileField } from '@/components/FileField'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { payoutCountry } from './payout-country'
import { StepHeading } from './StepHeading'

const { schema, legalNamePlaceholder, taxId, taxStatus, bankAccount, certificateLabel, note } =
  payoutCountry

/**
 * Paso 2: datos para cobrar, según el país de la publicación. Se puede completar después.
 * @param {{
 *   onSubmit: (form: import('../schemas/payout-data.schema').AnyPayoutDataForm) => void,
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
    resolver: zodResolver(schema),
    defaultValues: {
      legalName: '',
      taxId: '',
      [taxStatus.name]: '',
      [bankAccount.name]: '',
      taxCertificate: null,
    },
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
          placeholder={legalNamePlaceholder}
          autoComplete="organization"
          error={errors.legalName?.message}
          {...register('legalName')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            size="lg"
            autoComplete="off"
            spellCheck={false}
            {...taxId}
            error={errors.taxId?.message}
            {...register('taxId')}
          />
          <SelectField
            label={taxStatus.label}
            options={taxStatus.options}
            error={errors[taxStatus.name]?.message}
            {...register(taxStatus.name)}
          />
        </div>
        <TextField
          size="lg"
          label={bankAccount.label}
          placeholder={bankAccount.placeholder}
          help="Debe estar a nombre de la razón social."
          inputMode="numeric"
          autoComplete="off"
          error={errors[bankAccount.name]?.message}
          {...register(bankAccount.name)}
        />
        <Controller
          control={control}
          name="taxCertificate"
          render={({ field }) => (
            <FileField
              label={certificateLabel}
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
      {note && <p className="text-xs text-ink-muted">{note}</p>}
    </>
  )
}
