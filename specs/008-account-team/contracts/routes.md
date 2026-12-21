# Contrato de rutas

Suma una ruta y cambia una; las demás siguen igual.

| Ruta | Sección | Se muestra si | Navegación |
|------|---------|---------------|------------|
| `/cuenta` | Cuenta y equipo | Siempre, con los tres roles | En el encabezado, después de "Pagos", como "Cuenta". En el celular no va en la barra inferior; está en el menú de la cuenta como "Cuenta y equipo" (research D13) |
| `/pagos/datos-para-cobrar` (spec 007) | Completar datos para cobrar | Igual que antes | Si llega con `state.returnTo` (`/cuenta`), vuelve ahí al guardar, al cancelar y cuando no corresponde mostrarla (research D5) |

`/cuenta` va dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`, que ahora pasa también el rol de la persona en el contexto (research D2).

El documento funcional llama a esta ruta `/partners/cuenta`.
