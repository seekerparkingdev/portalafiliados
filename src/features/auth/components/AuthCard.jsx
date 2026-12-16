import { Logo } from '@/components/Logo'

/** Tarjeta del ingreso. @param {{ title: string, children: import('react').ReactNode }} props */
export function AuthCard({ title, children }) {
  return (
    <section className="flex w-full max-w-110 flex-col gap-4 rounded-auth border border-line bg-white p-6 sm:p-9">
      <Logo />
      <h1 className="text-xl leading-6 font-bold">{title}</h1>
      {children}
    </section>
  )
}
