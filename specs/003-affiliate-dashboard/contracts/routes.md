# Contrato de rutas

Todas son privadas, dentro de `ProtectedRoute` y `DashboardLayout`.

| Ruta | Sección | Se muestra si | Estado |
|------|---------|---------------|--------|
| `/panel` | Mi panel ("Panel" en el celular) | Siempre | Se construye |
| `/mis-links` | Mis links ("Links") | `sections.links` | Aviso provisional |
| `/ventas` | Ventas | Siempre | Aviso provisional |
| `/pagos` | Pagos | `sections.payments` | Aviso provisional |

## Reglas de `AffiliateAccessGate`

Va dentro de `DashboardLayout`, después de las reglas de `ProtectedRoute` (spec 001). `/elegir-afiliado` queda afuera.

1. Cargando la configuración: indicador de carga, con encabezado y menú de la persona visibles y sin navegación.
2. La persona ya no pertenece al afiliado (`AFFILIATE_FORBIDDEN`): se vuelve a consultar la persona.
3. Otro error sin datos anteriores: mensaje con "Reintentar": "No pudimos cargar tu panel" en `/panel` y "No pudimos cargar tu cuenta" en las demás secciones.
4. Sección apagada: va a `/panel`.
5. En otro caso, muestra la sección.

Cambiar de afiliado lleva a `/panel`, como hasta ahora.
