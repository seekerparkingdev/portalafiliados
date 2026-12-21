import { useId } from 'react'

/**
 * Interruptor de un aviso: se anuncia con su nombre y si está prendido (D10, FR-030).
 * @param {{
 *   label: string,
 *   description?: string,
 *   isOn: boolean,
 *   isDisabled: boolean,
 *   onChange: (isOn: boolean) => void,
 * }} props
 */
export function NotificationSwitch({ label, description, isOn, isDisabled, onChange }) {
  const id = useId()
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`

  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p id={labelId} className="text-sm font-semibold">
          {label}
        </p>
        {description && (
          <p id={descriptionId} className="text-xs text-ink-muted">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        aria-disabled={isDisabled || undefined}
        onClick={() => !isDisabled && onChange(!isOn)}
        className="flex min-h-11 shrink-0 cursor-pointer items-center rounded-full aria-disabled:cursor-progress focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
      >
        <span
          aria-hidden="true"
          className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors motion-reduce:transition-none ${isOn ? 'bg-success' : 'bg-line-field'} ${isDisabled ? 'opacity-60' : ''}`}
        >
          <span
            className={`size-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${isOn ? 'translate-x-5' : ''}`}
          />
        </span>
      </button>
    </div>
  )
}
