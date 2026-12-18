# Contrato de rutas

Cambia una ruta de las specs 003 y 005; las demás siguen igual.

| Ruta | Sección | Se muestra si | Navegación |
|------|---------|---------------|------------|
| `/ventas` | Ventas | `sections.sales` («Detalle por reserva») | En el encabezado, entre "Eventos" y "Pagos", y en la barra inferior del celular. Sin «Detalle por reserva» no aparece en ninguna de las dos (FR-001) |

Va dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`, como las demás secciones. Sin «Detalle por reserva», también escribiendo la dirección, lleva a `/panel` (FR-002). Hasta esta spec, `/ventas` estaba siempre y mostraba el aviso provisional.

## Desde Resumen de eventos

`/ventas?evento=<id>` abre Ventas con ese evento, su venue y los últimos 12 meses (FR-015). Después de leerlo, la dirección vuelve a `/ventas` sin sumar un paso al historial. Un `evento` que no está en el alcance se ignora.

Sin «Detalle por reserva», Eventos no enlaza a Ventas (FR-002).

El documento funcional llama a esta ruta `/partners/ventas`.
