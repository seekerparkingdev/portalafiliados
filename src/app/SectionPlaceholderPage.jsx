/**
 * Aviso provisional de una sección habilitada que todavía no está construida (A8, FR-025).
 * @param {{ title: string }} props
 */
export default function SectionPlaceholderPage({ title }) {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">{title}</h1>
      <p className="text-15 text-ink-muted">Estamos construyendo esta sección.</p>
    </section>
  )
}
