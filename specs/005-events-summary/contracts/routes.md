# Contrato de rutas

Suma una ruta a las de las specs 003 y 004; las demás siguen igual.

| Ruta | Sección | Se muestra si | Navegación |
|------|---------|---------------|------------|
| `/eventos` | Eventos ("Resumen de eventos") | `sections.events` | En el encabezado, entre "Mis links" y "Ventas". **No** está en la barra inferior del celular: se llega desde "Ver todos los eventos" de Mi panel (FR-004) |

Va dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`, como las demás secciones. Con la sección apagada, también escribiendo la dirección, lleva a `/panel`.

## Hacia Ventas

Elegir un evento abre `/ventas?evento=<id>` (FR-015). Hasta que Ventas (4.4) exista, esa dirección muestra el aviso provisional de la spec 003; la spec de Ventas define qué hace con `evento`.

El documento funcional llama a estas rutas `/partners/eventos` y `/partners/ventas`.
