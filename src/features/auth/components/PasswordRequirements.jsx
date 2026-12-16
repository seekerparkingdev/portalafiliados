import { PASSWORD_REQUIREMENTS } from '../schemas/password.schema'

/** Requisitos de la contraseña, marcados a medida que se cumplen. @param {{ id: string, password: string }} props */
export function PasswordRequirements({ id, password }) {
  return (
    <ul id={id} className="flex flex-col gap-1 text-xs">
      {PASSWORD_REQUIREMENTS.map((requirement) => {
        const isMet = requirement.isMet(password)
        return (
          <li key={requirement.id} className="flex items-center gap-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 18 18"
              fill="none"
              className={`size-4.5 shrink-0 ${isMet ? 'text-check' : 'text-line-field'}`}
            >
              <circle cx="9" cy="9" r="9" fill="currentColor" />
              <path
                d="m5.5 9.2 2.4 2.4 4.6-4.8"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="sr-only">{isMet ? 'Cumplido:' : 'Falta:'}</span>
            {requirement.label}
          </li>
        )
      })}
    </ul>
  )
}
