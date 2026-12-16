import { useState } from 'react'
import { TextField } from '@/components/TextField'

/** Campo de contraseña con botón para mostrarla. Recibe las mismas props que TextField. */
export function PasswordField(props) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          className="flex size-11 items-center justify-center rounded-field text-action hover:text-action-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {!isVisible && <path d="m4 4 16 16" />}
          </svg>
        </button>
      }
    />
  )
}
