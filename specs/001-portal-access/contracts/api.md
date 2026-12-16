# Contrato propuesto: API de ingreso y activación

**Estado**: propuesta del frontend para construir los mocks. **No está acordada con el backend.** Cuando llegue el contrato real se ajusta la capa `api/`, los esquemas y los mocks.

Los datos están definidos en [data-model.md](../data-model.md).

## Formato de error

```json
{ "code": "LOGIN_LOCKED", "message": "texto opcional", "retryAfterSeconds": 900 }
```

La interfaz decide el texto según `code`, no muestra `message`.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Ingresar | `POST /auth/login` | `email`, `password` | `token` | `INVALID_CREDENTIALS` (401), `LOGIN_LOCKED` (423) |
| Cerrar sesión | `POST /auth/logout` | | vacío | |
| Usuario actual | `GET /auth/me` | | `User` | `UNAUTHENTICATED` (401) |
| Consultar invitación | `GET /invitations/:token` | | `Invitation` | |
| Activar cuenta | `POST /invitations/:token/activate` | `password`, `acceptedTerms` | `token` | `INVITATION_EXPIRED` (410), `INVITATION_USED` (409) |
| Pedir nueva invitación | `POST /invitations/:token/renew` | | vacío | `INVITATION_INVALID` (404) |
| Guardar datos para cobrar | `POST /affiliates/:affiliateId/payout-data` | formulario con archivo | `PayoutDataSummary` | `VALIDATION_ERROR` (422) |

Cualquier operación puede fallar con `NETWORK_ERROR`, que muestra la opción de reintentar.

## Textos por código

| Código | Texto |
|--------|-------|
| `INVALID_CREDENTIALS` | "El email o la contraseña no son correctos." |
| `LOGIN_LOCKED` | "Demasiados intentos. Probá de nuevo en 15 minutos" |
| `NETWORK_ERROR` y desconocidos | "No pudimos conectarnos. Probá de nuevo." |
| `VALIDATION_ERROR` | "Revisá los datos e intentá de nuevo." |

## Preguntas para el backend

1. ¿La sesión usa token JWT, como supone la constitución, o cookie?
2. ¿Qué códigos y estados HTTP devuelve cada error? Solo `LOGIN_LOCKED` está confirmado.
3. ¿La invitación informa si el correo ya tiene cuenta y si faltan datos para cobrar?
4. ¿La constancia se envía junto con los datos o por separado? ¿Cuál es el tamaño máximo?
5. ¿El bloqueo cuenta también los emails sin cuenta? Si no, revela cuáles existen.
6. ¿Pedir una invitación nueva anula la anterior si todavía está vigente?
7. ¿"Recordarme" cambia la duración de la sesión en el servidor?
