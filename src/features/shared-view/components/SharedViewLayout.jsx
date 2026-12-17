import { Logo } from '@/components/Logo'

/**
 * Estructura de la vista compartida. Pide a los buscadores que no la indexen y evita que la
 * dirección, que contiene el token, llegue a otros sitios. React ubica las etiquetas en `<head>`.
 * @param {{ children: import('react').ReactNode }} props
 */
export function SharedViewLayout({ children }) {
  return (
    <div className="flex min-h-svh flex-col">
      <meta name="robots" content="noindex, nofollow" />
      <meta name="referrer" content="no-referrer" />
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex min-h-15 w-full max-w-275 items-center justify-between gap-4 px-4 sm:px-8">
          <Logo size="sm" />
          <p className="text-right text-13 leading-tight font-semibold text-ink-note">
            Vista de solo lectura
          </p>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-275 flex-1 flex-col px-4 py-6 sm:px-8 sm:py-9">
        {children}
      </main>
    </div>
  )
}
