import { Logo } from '@/components/Logo'

/**
 * Tarjeta del ingreso y de la recuperación de contraseña.
 * @param {{
 *   title?: string,
 *   description?: import('react').ReactNode,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 *   children: import('react').ReactNode,
 * }} props `headingRef` permite llevar el foco al título al cambiar de paso.
 */
export function AuthCard({ title, description, headingRef, children }) {
  return (
    <section className="flex w-full max-w-110 flex-col gap-4 rounded-auth border border-line bg-white p-6 sm:p-9">
      <Logo />
      {title && (
        <h1 ref={headingRef} tabIndex={-1} className="text-xl leading-6 font-bold outline-none">
          {title}
        </h1>
      )}
      {description && (
        <p className="-mt-1 text-13 leading-normal wrap-anywhere text-ink-label">{description}</p>
      )}
      {children}
    </section>
  )
}
