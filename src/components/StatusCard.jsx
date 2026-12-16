import { Logo } from '@/components/Logo'

/**
 * Tarjeta para mensajes de pantalla completa: título, texto y acciones.
 * @param {{ title: string, description: string, children?: import('react').ReactNode }} props
 */
export function StatusCard({ title, description, children }) {
  return (
    <section className="flex w-full max-w-110 flex-col items-center gap-4 text-center rounded-auth border border-line bg-white p-6 sm:p-9">
      <Logo />
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="text-sm text-ink-muted">{description}</p>
      {children}
    </section>
  )
}
