# Contrato de rutas

Cambia una ruta y suma una; las demás siguen igual.

| Ruta | Sección | Se muestra si | Navegación |
|------|---------|---------------|------------|
| `/pagos` | Pagos y facturas | `sections.payments` («Comisión y pagos»), aunque no vea su comisión | En el encabezado, después de "Ventas", y en la barra inferior del celular. Con aviso, lleva un punto (FR-033) |
| `/pagos/datos-para-cobrar` | Completar datos para cobrar | Lo mismo, y la persona puede gestionar (`canManage`) con los datos pendientes | No está en la navegación; se llega con "Completar datos para cobrar" |

Las dos van dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`. `AffiliateAccessGate` pasa a reconocer una sección por el comienzo de la dirección, para que `/pagos/datos-para-cobrar` también lleve a `/panel` sin «Comisión y pagos» (research D8). Hasta esta spec, `/pagos` mostraba el aviso provisional.

`/pagos/datos-para-cobrar` sin permiso (Lectura) o con los datos ya cargados lleva a `/pagos`.

## Liquidación elegida

`/pagos?liquidacion=<id>` muestra esa liquidación en la tarjeta (research D1). Elegir otra en el historial cambia la dirección sin sumar pasos al historial del navegador. Un id que no existe se quita de la dirección.

## Desde Mi panel

"Ver detalle de pagos" (spec 003) ya lleva a `/pagos`; no cambia.

El documento funcional llama a esta ruta `/partners/pagos`.

## Etapa 1 (2026-12-22)

| Ruta | Se muestra si | Si no |
|------|---------------|-------|
| `/pagos` | `sections.payments` y (ve la comisión o es Admin o Finanzas) | `/panel` |
| `/pagos/datos-para-cobrar` | Lo mismo, es Admin o Finanzas y falta algún dato | `/pagos` |
| `/confirmar-cuenta?token=…` | Siempre: es pública, con o sin sesión | Sin `token`: "Este link ya no sirve…" |

"Pagos" no lleva punto de aviso y `?liquidacion=` no se usa hasta la etapa 2. "Ir a Pagos" lleva a `/pagos`, que pide ingresar si no hay sesión.
