import { useId } from 'react'

const SIZES = {
  md: { label: 'text-xs text-ink-muted', input: 'h-11 px-3 sm:text-sm' },
  lg: { label: 'text-13 leading-tight text-ink-label', input: 'h-12 px-3.5 sm:text-15' },
}

/**
 * Campo de texto con etiqueta, ayuda y error. El resto de las props va al <input>.
 * `isInvalid` marca el campo sin texto propio, cuando el error se explica en otro.
 * @param {{
 *   label: string,
 *   help?: string,
 *   error?: string,
 *   isInvalid?: boolean,
 *   size?: 'md' | 'lg',
 *   trailing?: import('react').ReactNode,
 * } & import('react').ComponentProps<'input'>} props
 */
export function TextField({
  label,
  help,
  error,
  isInvalid = Boolean(error),
  size = 'md',
  trailing,
  'aria-describedby': extraDescriptionId,
  ...inputProps
}) {
  const id = useId()
  const helpId = `${id}-help`
  const errorId = `${id}-error`
  const describedBy = [error && errorId, help && helpId, extraDescriptionId].filter(Boolean).join(' ')
  const styles = SIZES[size]

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={`font-semibold ${styles.label}`}>
        {label}
      </label>
      <div className="relative">
        {/* 16 px en móvil: con menos, iOS amplía la pantalla al tocar el campo. */}
        <input
          {...inputProps}
          id={id}
          aria-invalid={isInvalid}
          aria-describedby={describedBy || undefined}
          className={`w-full rounded-field border bg-white text-base text-ink placeholder:text-placeholder read-only:bg-canvas read-only:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-action ${isInvalid ? 'border-danger-field' : 'border-line-field'} ${trailing ? 'pr-12' : ''} ${styles.input}`}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center">{trailing}</div>}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger-field">
          {error}
        </p>
      )}
      {help && (
        <p id={helpId} className="text-xs text-ink-muted">
          {help}
        </p>
      )}
    </div>
  )
}
