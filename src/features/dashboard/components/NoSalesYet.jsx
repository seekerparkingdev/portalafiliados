/**
 * Ocupa el lugar del gráfico hasta la primera venta.
 * @param {{ sharesLinks: boolean, children?: import('react').ReactNode }} props `children` es el botón
 * para copiar el link.
 */
export function NoSalesYet({ sharesLinks, children }) {
  return (
    <section className="flex flex-col items-center justify-center gap-3 rounded-card border border-line bg-white px-4 py-12 text-center">
      <h2 className="text-lg leading-tight font-bold">Todavía no hay ventas</h2>
      {sharesLinks && (
        <p className="text-sm text-ink-muted">Compartí tu link y vas a ver acá cada reserva.</p>
      )}
      {children}
    </section>
  )
}
