import { Link } from 'react-router'
import { Button } from '@/components/Button'
import { AuthCard } from './AuthCard'

/** Confirma el cambio de contraseña. @param {{ headingRef: import('react').Ref<HTMLHeadingElement> }} props */
export function RecoveryDoneStep({ headingRef }) {
  return (
    <AuthCard>
      <div className="flex flex-col items-center gap-4 pt-2 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-success-bg text-success">
          <svg
            aria-hidden="true"
            viewBox="0 0 27 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4.5"
          >
            <path d="m2 9 8 7L25 2" />
          </svg>
        </span>
        <h1 ref={headingRef} tabIndex={-1} className="text-xl leading-6 font-bold outline-none">
          Cambiaste tu contraseña
        </h1>
        <p className="text-13 leading-normal text-ink-label">
          Ya podés ingresar con la nueva.
          <br />
          Te enviamos un email para confirmar el cambio.
        </p>
      </div>
      <Button as={Link} to="/ingresar" className="mt-4">
        Ir a ingresar
      </Button>
    </AuthCard>
  )
}
