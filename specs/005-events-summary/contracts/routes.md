# Contrato de rutas

Suma una ruta a las de las specs 003 y 004; las demás siguen igual.

| Ruta | Sección | Se muestra si | Navegación |
|------|---------|---------------|------------|
| `/eventos` | Eventos ("Resumen de eventos") | `sections.events` | En el encabezado, entre "Mis links" y "Ventas". **No** está en la barra inferior del celular: se llega desde "Ver todos los eventos" de Mi panel (FR-004) |

Va dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`, como las demás secciones. Con la sección apagada, también escribiendo la dirección, lleva a `/panel`.

## Hacia Ventas

Elegir un evento abre `/ventas?evento=<id>`, con el id numérico del backend (FR-015, D19). La spec 006 define qué hace Ventas con `evento`. Sin "Detalle por reserva" los eventos no enlazan a Ventas (spec 006, FR-002).

El documento funcional llama a estas rutas `/partners/eventos` y `/partners/ventas`.
