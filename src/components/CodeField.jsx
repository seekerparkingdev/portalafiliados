import { useId, useRef } from 'react'

const BLANK = ' '

const VARIANTS = {
  default: {
    label: 'text-xs font-semibold text-ink-muted',
    boxes: 'gap-1.5 sm:gap-3.25',
    box: 'h-13.75 max-w-12.5 rounded-field text-22',
    error: '',
  },
  centered: {
    label: 'sr-only',
    boxes: 'justify-center gap-2',
    box: 'h-14.5 max-w-12 rounded-button text-2xl',
    error: 'text-center',
  },
}

/**
 * Código numérico con una casilla por dígito. `value` usa un espacio por cada casilla vacía, para
 * poder corregir un dígito del medio sin mover los demás.
 * @param {{
 *   label: string,
 *   variant?: 'default' | 'centered',
 *   value: string,
 *   onChange: (value: string) => void,
 *   length?: number,
 *   error?: string,
 *   inputRef?: (element: HTMLInputElement | null) => void,
 * }} props `inputRef` recibe la primera casilla. En `centered`, la etiqueta es solo para lectores de
 * pantalla.
 */
export function CodeField({
  label,
  variant = 'default',
  value,
  onChange,
  length = 6,
  error,
  inputRef,
}) {
  const styles = VARIANTS[variant]
  const id = useId()
  const labelId = `${id}-label`
  const errorId = `${id}-error`
  const inputs = useRef([])
  const digits = Array.from({ length }, (_, index) => value[index] ?? BLANK)

  const focusBox = (index) => inputs.current[Math.min(Math.max(index, 0), length - 1)]?.focus()

  const update = (start, newDigits) => {
    onChange(digits.map((digit, index) => newDigits[index - start] ?? digit).join(''))
  }

  const fill = (index, text) => {
    const newDigits = text.replace(/\D/g, '')
    if (!newDigits) return
    // Un código completo siempre empieza en la primera casilla.
    const start = newDigits.length >= length ? 0 : index
    update(start, newDigits)
    focusBox(start + newDigits.length)
  }

  const handleChange = (index, text) => {
    if (text === '') {
      update(index, BLANK)
      return
    }
    // Al escribir sobre una casilla llena llegan el dígito anterior y el nuevo.
    fill(index, text.length === 2 ? text.replace(digits[index], '') : text)
  }

  const handleBeforeInput = (event, index) => {
    // Repetir el dígito de la casilla no cambia su valor, así que onChange no avisa.
    if (event.data !== digits[index]) return
    event.preventDefault()
    focusBox(index + 1)
  }

  const handleKeyDown = (event, index) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + (event.key === 'ArrowLeft' ? -1 : 1))
    }
    if (event.key === 'Backspace' && digits[index] === BLANK && index > 0) {
      event.preventDefault()
      update(index - 1, BLANK)
      focusBox(index - 1)
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        aria-describedby={error ? errorId : undefined}
        className={`flex ${styles.boxes}`}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputs.current[index] = element
              if (index === 0) inputRef?.(element)
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`Dígito ${index + 1} de ${length}`}
            aria-invalid={Boolean(error)}
            value={digit === BLANK ? '' : digit}
            onChange={(event) => handleChange(index, event.target.value)}
            onBeforeInput={(event) => handleBeforeInput(event, index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPaste={(event) => {
              event.preventDefault()
              fill(index, event.clipboardData.getData('text'))
            }}
            onFocus={(event) => event.target.select()}
            className={`w-full min-w-0 border bg-white text-center font-bold text-ink focus-visible:border-action focus-visible:outline-1 focus-visible:outline-action ${styles.box} ${error ? 'border-danger-field' : 'border-line-field'}`}
          />
        ))}
      </div>
      {error && (
        <p id={errorId} role="alert" className={`text-xs text-danger-field ${styles.error}`}>
          {error}
        </p>
      )}
    </div>
  )
}
