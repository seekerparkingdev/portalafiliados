import { useId, useState } from 'react'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { useUploadInvoice } from '../hooks/useUploadInvoice'
import { argentinaInvoiceFormSchema, mexicoInvoiceFormSchema } from '../schemas/settlements.schema'
import { formatCardAmount } from '../utils/settlement-format'

const CONNECTION_ERROR = 'No pudimos subir tu factura. Revisá tu conexión y probá de nuevo.'

/**
 * Mensaje de cada error del servidor (A10, D6).
 * @param {string | undefined} code
 * @param {{ country: 'mx' | 'ar', currency: string }} money
 * @param {number} amount
 */
function getServerMessage(code, money, amount) {
  switch (code) {
    case 'INVOICE_AMOUNT':
      return `El monto de la factura no coincide con la liquidación (${formatCardAmount(amount, money)}).`
    case 'INVOICE_TAX_ID':
      return `El ${money.country === 'ar' ? 'CUIT' : 'RFC'} de la factura no coincide.`
    case 'INVOICE_XML_MISSING':
      return 'Falta el XML (CFDI) de tu factura.'
    case 'INVOICE_FILE':
      return 'Subí tu factura en PDF.'
    case 'INVOICE_LOCKED':
      return 'Finanzas ya aprobó esta factura; no se puede reemplazar.'
    case 'FORBIDDEN_ROLE':
      return 'No tenés permiso para hacer esto.'
    default:
      return CONNECTION_ERROR
  }
}

function UploadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-action" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 15V4m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
    </svg>
  )
}

/**
 * Zona para subir o reemplazar la factura: soltar o elegir el PDF (y el XML en México), juntos o de a uno;
 * la lista de elegidos con "Quitar" y "Enviar factura" (A10, A11, A15, FR-015 a FR-017).
 * @param {{
 *   affiliateId: number,
 *   settlement: import('../schemas/settlements.schema').Settlement,
 *   money: { country: 'mx' | 'ar', currency: string },
 *   isPayoutPending: boolean,
 *   onUploaded?: () => void,
 * }} props
 */
export function InvoiceUpload({ affiliateId, settlement, money, isPayoutPending, onUploaded }) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorsId = `${id}-errors`
  const isMexico = money.country === 'mx'
  const schema = isMexico ? mexicoInvoiceFormSchema : argentinaInvoiceFormSchema

  const [files, setFiles] = useState(/** @type {{ pdf?: File, xml?: File }} */ ({}))
  const [hasTriedToSend, setHasTriedToSend] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const upload = useUploadInvoice(affiliateId, settlement.id)

  /** @param {FileList | File[]} list */
  const addFiles = (list) => {
    upload.reset()
    setFiles((current) => {
      const next = { ...current }
      for (const file of list) {
        // En México, el XML va en su lugar; cualquier otro archivo es la factura en PDF.
        if (isMexico && /\.xml$/i.test(file.name)) next.xml = file
        else next.pdf = file
      }
      return next
    })
  }

  /** @param {'pdf' | 'xml'} key */
  const removeFile = (key) => {
    upload.reset()
    setFiles(({ [key]: _removed, ...rest }) => rest)
  }

  // Los archivos elegidos se revisan al elegirlos; lo que falta, al intentar enviar.
  const parsed = schema.safeParse(files)
  const clientErrors = parsed.success
    ? []
    : [...new Set(
        parsed.error.issues
          .filter(({ path }) => hasTriedToSend || files[/** @type {'pdf' | 'xml'} */ (path[0])])
          .map(({ message }) => message),
      )]
  const serverError = upload.isError
    ? getServerMessage(upload.error?.code, money, settlement.amount)
    : null
  const errors = serverError ? [...clientErrors, serverError] : clientErrors

  const send = () => {
    setHasTriedToSend(true)
    if (!parsed.success || upload.isPending) return
    upload.mutate(parsed.data, {
      onSuccess: () => {
        setFiles({})
        setHasTriedToSend(false)
        onUploaded?.()
      },
    })
  }

  const chosen = /** @type {const} */ (['pdf', 'xml']).filter((key) => files[key])

  return (
    <div className="flex flex-col gap-3">
      {isPayoutPending && (
        <Alert variant="warning">
          Podés subir tu factura, pero el pago sale cuando completes tus datos para cobrar.
        </Alert>
      )}
      <label
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          addFiles(event.dataTransfer.files)
        }}
        className={`flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-button border-2 border-dashed px-4 py-6 text-center has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-action ${isDragging ? 'border-action bg-brand-soft' : errors.length > 0 ? 'border-danger-field bg-dropzone' : 'border-dropzone-line bg-dropzone'}`}
      >
        <input
          type="file"
          multiple={isMexico}
          accept={isMexico ? 'application/pdf,.pdf,.xml,text/xml,application/xml' : 'application/pdf,.pdf'}
          onChange={(event) => {
            const selected = [...event.target.files]
            // Se vacía para poder elegir otra vez el mismo archivo.
            event.target.value = ''
            addFiles(selected)
          }}
          aria-describedby={[hintId, errors.length > 0 && errorsId].filter(Boolean).join(' ')}
          aria-invalid={errors.length > 0}
          className="sr-only"
        />
        <UploadIcon />
        <span className="text-15 font-semibold">Arrastrá tu factura o hacé click para subirla</span>
        <span id={hintId} className="text-13 text-ink-muted">
          {isMexico ? 'PDF + XML (CFDI) · hasta 10 MB' : 'PDF · hasta 10 MB'}
        </span>
      </label>

      {chosen.length > 0 && (
        <ul aria-label="Archivos elegidos" className="flex flex-col gap-2">
          {chosen.map((key) => (
            <li
              key={key}
              className="flex flex-wrap items-center justify-between gap-x-3 rounded-button border border-line px-3 py-1 text-sm sm:flex-nowrap"
            >
              <span className="min-w-0 wrap-anywhere">{files[key].name}</span>
              <button
                type="button"
                onClick={() => removeFile(key)}
                className="min-h-11 shrink-0 cursor-pointer font-semibold text-action hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
              >
                Quitar<span className="sr-only"> {files[key].name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {errors.length > 0 && (
        <div id={errorsId} role="alert" className="flex flex-col gap-1 text-sm text-danger-field">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      {chosen.length > 0 && (
        <Button onClick={send} isLoading={upload.isPending} loadingLabel="Enviando…" className="sm:self-start">
          Enviar factura
        </Button>
      )}
    </div>
  )
}
