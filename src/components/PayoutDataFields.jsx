import { Controller } from 'react-hook-form'
import { FileField } from '@/components/FileField'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { payoutCountry } from '@/config/payout-country'

const { legalNamePlaceholder, taxId, taxStatus, bankAccount, certificateLabel } = payoutCountry

/**
 * Campos de los datos para cobrar, según el país de la publicación. Los usan el paso 2 de la
 * activación (spec 001) y "Completar datos para cobrar" de Pagos (spec 007 FR-024). El formulario
 * (título, botones y envío) queda en cada pantalla.
 * @param {{ form: import('react-hook-form').UseFormReturn<any> }} props
 */
export function PayoutDataFields({ form }) {
  const {
    control,
    register,
    setValue,
    clearErrors,
    formState: { errors },
  } = form

  const handleCertificateChange = (file) => {
    // Un archivo que no sirve se avisa al elegirlo, sin esperar al envío.
    setValue('taxCertificate', file, { shouldValidate: Boolean(file), shouldDirty: true })
    if (!file) clearErrors('taxCertificate')
  }

  return (
    <>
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
    </>
  )
}
