import { useId } from 'react'

/**
 * Casilla con etiqueta. El resto de las props va al <input>.
 * @param {{ label: import('react').ReactNode, error?: string } & import('react').ComponentProps<'input'>} props
 */
export function CheckboxField({ label, error, ...inputProps }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start gap-2">
        <input
          {...inputProps}
          id={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="size-5 shrink-0 cursor-pointer rounded-field accent-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        />
        <label htmlFor={id} className="cursor-pointer text-13 leading-5 text-ink-label">
          {label}
        </label>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger-field">
          {error}
        </p>
      )}
    </div>
  )
}
