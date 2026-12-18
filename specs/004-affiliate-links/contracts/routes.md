# Contrato de rutas

Cambia una ruta de la spec 003; las demás siguen igual.

| Ruta | Sección | Se muestra si | Estado |
|------|---------|---------------|--------|
| `/mis-links` | Mis links ("Links" en el celular) | `sharesLinks` y `sections.links` | Se construye; reemplaza el aviso provisional |

Va dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`, como las demás secciones. Las reglas de `AffiliateAccessGate` no cambian: con la sección apagada, también escribiendo la dirección, lleva a `/panel`.

El documento funcional la llama `/partners/links`; en el portal se mantiene `/mis-links`, que ya usan la navegación y "Todos los links" de Mi panel.
