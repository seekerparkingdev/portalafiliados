import { useId, useRef } from 'react'

/**
 * Campo para elegir un archivo, reemplazarlo o quitarlo.
 * @param {{
 *   label: string,
 *   file: File | null,
 *   onChange: (file: File | null) => void,
 *   accept?: string,
 *   error?: string,
 *   inputRef?: (element: HTMLInputElement | null) => void,
 * }} props
 */
export function FileField({ label, file, onChange, accept, error, inputRef }) {
  const id = useId()
  const labelId = `${id}-label`
  const actionId = `${id}-action`
  const fileNameId = `${id}-file`
  const errorId = `${id}-error`
  const input = useRef(null)

  const setInput = (element) => {
    input.current = element
    inputRef?.(element)
  }

  const handleChange = (event) => {
    const [selected] = event.target.files
    // Se vacía para poder elegir otra vez el mismo archivo.
    event.target.value = ''
    if (selected) onChange(selected)
  }

  const handleRemove = () => {
    onChange(null)
    input.current?.focus()
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className="text-13 leading-tight font-semibold text-ink-label">
        {label}
      </span>
      <div
        className={`relative flex min-h-16 items-center gap-x-4 gap-y-1 rounded-button border-2 border-dashed bg-dropzone text-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-action ${error ? 'border-danger-field' : 'border-dropzone-line'} ${file ? 'flex-wrap px-4 py-2 sm:flex-nowrap' : ''}`}
      >
        <input
          ref={setInput}
          id={id}
          type="file"
          accept={accept}
          onChange={handleChange}
          aria-labelledby={`${labelId} ${actionId}`}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [error && errorId, file && fileNameId].filter(Boolean).join(' ') || undefined
          }
          className="sr-only"
        />
        {file && (
          <span id={fileNameId} className="w-full min-w-0 wrap-anywhere text-ink sm:w-auto sm:flex-1">
            {file.name}
          </span>
        )}
        <label
          id={actionId}
          htmlFor={id}
          className={`flex cursor-pointer items-center justify-center font-semibold text-action hover:underline ${file ? 'min-h-11 shrink-0' : 'min-h-15 w-full'}`}
        >
          {file ? 'Reemplazar' : 'Subir archivo'}
        </label>
        {file && (
          <button
            type="button"
            onClick={handleRemove}
            className="min-h-11 shrink-0 cursor-pointer rounded-field font-semibold text-secondary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            Quitar
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger-field">
          {error}
        </p>
      )}
    </div>
  )
}
