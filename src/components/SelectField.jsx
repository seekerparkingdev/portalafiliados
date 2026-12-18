import { useId } from 'react'

/**
 * Lista desplegable con etiqueta y error. `placeholder` es la primera opción, sin valor; con `null` no se
 * muestra (siempre hay una opción elegida). El resto de las props va al <select>.
 * @param {{
 *   label: string,
 *   options: { value: string, label: string }[],
 *   error?: string,
 *   placeholder?: string | null,
 * } & import('react').ComponentProps<'select'>} props
 */
export function SelectField({ label, options, error, placeholder = 'Elegí una opción', ...selectProps }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-13 leading-tight font-semibold text-ink-label">
        {label}
      </label>
      <div className="relative">
        <select
          {...selectProps}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`h-12 w-full appearance-none truncate rounded-field border bg-white pr-10 pl-3.5 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-action sm:text-15 ${error ? 'border-danger-field' : 'border-line-field'}`}
        >
          {placeholder !== null && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-muted"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger-field">
          {error}
        </p>
      )}
    </div>
  )
}
