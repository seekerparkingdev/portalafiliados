import { Controller } from 'react-hook-form'
import { Alert } from '@/components/Alert'
import { FileField } from '@/components/FileField'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { payoutCountry } from '@/config/payout-country'
import { PAYOUT_FIELD_KEYS } from '@/utils/payout-data.schema'

const { legalNamePlaceholder, taxId, taxCondition, bankAccount, certificateLabel } = payoutCountry

/** Campo de solo lectura, con el aspecto del correo del paso 1. @param {{ label: string, value?: string | null }} props */
function ReadOnlyField({ label, value }) {
  return <TextField size="lg" label={label} value={value ?? ''} readOnly />
}

/**
 * Campos de los datos para cobrar, según el país de la publicación y con los nombres del backend. Los usan el
 * paso 2 de la activación (spec 001), que pide solo los que faltan y muestra el resto deshabilitado, y
 * "Completar datos para cobrar" de Pagos (spec 007 FR-024), que además pide la razón social y el RFC o CUIT.
 * El formulario (título, botones y envío) queda en cada pantalla.
 * @param {{
 *   form: import('react-hook-form').UseFormReturn<any>,
 *   fields?: string[],
 *   withCompanyFields?: boolean,
 *   company?: { legal_name: string | null, tax_id: string | null },
 *   loaded?: { tax_condition?: string, bank_account?: string, tax_certificate?: string },
 * }} props `fields`: cuáles de `tax_condition`, `bank_account` y `tax_certificate` se piden. `withCompanyFields`:
 * razón social y RFC (o CUIT) editables (Pagos). `company`: los mismos, de solo lectura (activación); si falta alguno, un aviso en su lugar. `loaded`:
 * lo ya cargado de los que no se piden, como texto para mostrar (A5).
 */
export function PayoutDataFields({ form, fields = PAYOUT_FIELD_KEYS, withCompanyFields = false, company, loaded = {} }) {
  const {
    control,
    register,
    setValue,
    clearErrors,
    formState: { errors },
  } = form
  const asks = (key) => fields.includes(key)

  const handleCertificateChange = (file) => {
    // Un archivo que no sirve se avisa al elegirlo, sin esperar al envío.
    setValue('tax_certificate', file, { shouldValidate: Boolean(file), shouldDirty: true })
    if (!file) clearErrors('tax_certificate')
  }

  let taxConditionField = null
  if (asks('tax_condition')) {
    taxConditionField = (
      <SelectField
        label={taxCondition.label}
        options={taxCondition.options}
        error={errors.tax_condition?.message}
        {...register('tax_condition')}
      />
    )
  } else if (loaded.tax_condition) {
    taxConditionField = <ReadOnlyField label={taxCondition.label} value={loaded.tax_condition} />
  }

  let companyFields = null
  if (withCompanyFields) {
    companyFields = (
      <>
        <TextField
          size="lg"
          label="Razón social"
          placeholder={legalNamePlaceholder}
          autoComplete="organization"
          error={errors.legal_name?.message}
          {...register('legal_name')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            size="lg"
            autoComplete="off"
            spellCheck={false}
            {...taxId}
            error={errors.tax_id?.message}
            {...register('tax_id')}
          />
          {taxConditionField}
        </div>
      </>
    )
  } else if (company && (!company.legal_name || !company.tax_id)) {
    // Sin razón social o RFC (o CUIT) del socio, no se muestran vacíos: los completa Seeker (A5).
    companyFields = (
      <>
        <Alert variant="warning">Tus datos fiscales serán completados por Seeker antes de tu primera liquidación.</Alert>
        {taxConditionField}
      </>
    )
  } else if (company) {
    companyFields = (
      <>
        <ReadOnlyField label="Razón social" value={company.legal_name} />
        <div className="grid gap-4 sm:grid-cols-2">
          <ReadOnlyField label={taxId.label} value={company.tax_id} />
          {taxConditionField}
        </div>
      </>
    )
  }

  return (
    <>
      {companyFields ?? taxConditionField}
      {asks('bank_account') && (
        <TextField
          size="lg"
          label={bankAccount.label}
          placeholder={bankAccount.placeholder}
          help="Debe estar a nombre de la razón social."
          inputMode="numeric"
          autoComplete="off"
          error={errors.bank_account?.message}
          {...register('bank_account')}
        />
      )}
      {!asks('bank_account') && loaded.bank_account && (
        <ReadOnlyField label={bankAccount.label} value={loaded.bank_account} />
      )}
      {asks('tax_certificate') && (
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
      )}
      {!asks('tax_certificate') && loaded.tax_certificate && (
        <ReadOnlyField label={certificateLabel} value={loaded.tax_certificate} />
      )}
    </>
  )
}
