/** Sin ninguna liquidación todavía (A8, FR-026). */
export function NoSettlements() {
  return (
    <section className="flex flex-col items-center gap-2 rounded-card border border-line bg-white px-5 py-10 text-center">
      <h2 className="text-17 font-bold">Todavía no tenés liquidaciones</h2>
      <p className="text-sm text-ink-muted">
        La primera se genera al cierre del período con tus comisiones confirmadas.
      </p>
    </section>
  )
}
