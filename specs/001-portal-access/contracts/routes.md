# Contrato de rutas

| Ruta | Pantalla | Acceso | Estado |
|------|----------|--------|--------|
| `/` | Redirige a `/panel` | | |
| `/ingresar` | Login (4.0) | Pública; con sesión redirige a `/panel` | Se maqueta |
| `/activar/:token` | Activación (4.1) y estados del enlace | Pública | Se maqueta |
| `/recuperar-contrasena` | Recuperar contraseña | Pública | Aviso provisional |
| `/elegir-afiliado` | Selector de afiliado | Con sesión, sin afiliado elegido | Aviso provisional |
| `/panel` | Panel (4.2) | Privada | Destino provisional |
| Otra | No encontrada | Pública | Mensaje con enlace al inicio |

## Reglas de `ProtectedRoute`

Se evalúan en este orden:

1. Sin sesión: va a `/ingresar`.
2. Cargando el usuario: indicador de carga.
3. Error al cargarlo: mensaje con "Reintentar".
4. El afiliado guardado ya no está en su lista: se descarta.
5. Sin afiliado elegido y con uno solo: se elige automáticamente.
6. Sin afiliado elegido y con varios o ninguno: va a `/elegir-afiliado`.
7. En otro caso, muestra la sección dentro de `DashboardLayout`.

`/elegir-afiliado` queda fuera de `ProtectedRoute` para evitar un ciclo; comprueba la sesión por su cuenta.

## Enlace de la invitación

Los correos los envía el backend. Debe confirmarse que el enlace apunte a `/activar/<token>`.
