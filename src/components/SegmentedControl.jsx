import { useId } from 'react'

/**
 * Opciones excluyentes a la vista. Son radios nativos: se recorren con las flechas del teclado.
 * @template {string} T
 * @param {{
 *   label: string,
 *   options: { value: T, label: string }[],
 *   value: T,
 *   onChange: (value: T) => void,
 *   className?: string,
 * }} props `label` solo lo leen los lectores de pantalla.
 */
export function SegmentedControl({ label, options, value, onChange, className = '' }) {
  const name = useId()

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`flex flex-wrap overflow-hidden rounded-field border border-line-field bg-white ${className}`}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex min-h-11 flex-auto cursor-pointer items-center justify-center px-3 text-center text-sm font-semibold text-ink-muted transition-colors hover:bg-dropzone has-checked:bg-action has-checked:text-white has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-current"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}
