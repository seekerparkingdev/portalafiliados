import { Logo } from '@/components/Logo'

/**
 * Tarjeta para mensajes de pantalla completa: título, texto y acciones.
 * @param {{
 *   title: string,
 *   description: string,
 *   showLogo?: boolean,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 *   children?: import('react').ReactNode,
 * }} props `showLogo` se apaga cuando el logo ya está en el encabezado. `headingRef` permite llevar el
 * foco al título.
 */
export function StatusCard({ title, description, showLogo = true, headingRef, children }) {
  return (
    <section className="flex w-full max-w-110 flex-col items-center gap-4 text-center rounded-auth border border-line bg-white p-6 sm:p-9">
      {showLogo && <Logo />}
      <h1
        ref={headingRef}
        tabIndex={headingRef ? -1 : undefined}
        className="text-xl font-bold outline-none"
      >
        {title}
      </h1>
      <p className="text-sm text-ink-muted">{description}</p>
      {children}
    </section>
  )
}
