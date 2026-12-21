# Contrato de rutas

| Ruta | Pantalla | Acceso | Estado |
|------|----------|--------|--------|
| `/` | Redirige a `/panel` | | |
| `/ingresar` | Login (4.0) | Pública; con sesión redirige a `/panel` | Se maqueta |
| `/activar?token=…&email=…` | Activación (4.1) y estados del enlace | Pública | Se maqueta; hasta 2026-12-21 era `/activar/:token` |
| `/recuperar-contrasena` | Recuperar contraseña: email y "Revisá tu email" | Pública; con sesión redirige a `/panel` | Se maqueta |
| `/restablecer-contrasena?token=…&email=…` | Contraseña nueva desde el link del email, y su confirmación | Pública; con sesión redirige a `/panel` | Nueva (2026-12-21) |
| `/elegir-afiliado` | Selector de afiliado | Privada; con afiliado elegido redirige a `/panel` | Se maqueta |
| `/panel` | Panel (4.2) | Privada | Destino provisional |
| Otra | No encontrada | Pública | Mensaje con enlace al inicio |

## Reglas de `ProtectedRoute`

Se evalúan en este orden:

1. Sin sesión: va a `/ingresar`.
2. Cargando el usuario: indicador de carga.
3. Error al cargarlo: mensaje con "Reintentar".
4. El afiliado guardado ya no está en su lista: se descarta.
5. Sin afiliado elegido y con uno solo: se elige automáticamente.
6. Sin afiliado elegido y con varios o ninguno: va a `/elegir-afiliado`, salvo que ya esté ahí.
7. En `/elegir-afiliado` con un afiliado elegido: va a `/panel`.
8. En otro caso, muestra la sección dentro de `DashboardLayout`.

`/elegir-afiliado` y `/panel` están dentro de `ProtectedRoute` y `DashboardLayout`, como exige el principio VII de la constitución. Sin afiliado elegido, `DashboardLayout` no muestra el encabezado y centra el contenido.

## Invitación con otra sesión iniciada

Si la invitación está vigente y su email no es el de la sesión (el email viene en el enlace y en la respuesta de `validar`), se cierra la sesión y se vacía la caché antes de continuar. En los demás casos la sesión no cambia.

## Enlaces de los emails

Los correos los envía el backend y arman los enlaces con `AFILIADOS_PORTAL_URL`:

- Invitación: `/activar?token=…&email=…`.
- Recuperar contraseña (pedida con `origin: "portal"`): `/restablecer-contrasena?token=…&email=…`.

El token y el email del enlace no se guardan en el navegador ni aparecen en registros (FR-025).
