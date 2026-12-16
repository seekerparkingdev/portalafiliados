import { Logo } from '@/components/Logo'

const BENEFITS = [
  'Ventas en tiempo real por venue y evento',
  'Links listos para compartir',
  'Facturación y pagos en un solo lugar',
]

/**
 * Bienvenida y formulario: dos paneles desde 1024 px y encabezado compacto por debajo.
 * @param {{ affiliateName: string, children: import('react').ReactNode }} props
 */
export function ActivationLayout({ affiliateName, children }) {
  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <header className="flex flex-col gap-4 bg-brand px-4 py-6 text-white sm:px-8 lg:w-11/25 lg:p-12">
        <Logo tone="dark" />
        <div className="flex flex-col gap-3 lg:my-auto lg:gap-4">
          <h1 className="text-2xl leading-tight font-bold wrap-anywhere lg:text-36 lg:tracking-tight">
            Te damos la bienvenida, {affiliateName}
          </h1>
          <p className="text-15 text-brand-soft lg:text-17 lg:leading-6">
            Desde tu panel vas a ver las ventas de estacionamiento de tus eventos, tu comisión y tus
            pagos.
          </p>
          <ul className="hidden flex-col gap-3 pt-2 text-15 leading-tight text-brand-soft lg:flex">
            {BENEFITS.map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
        </div>
      </header>
      <main className="flex flex-1 justify-center px-4 py-8 sm:px-8 lg:px-12 lg:py-22">
        <div className="flex w-full max-w-140 flex-col gap-6">{children}</div>
      </main>
    </div>
  )
}
