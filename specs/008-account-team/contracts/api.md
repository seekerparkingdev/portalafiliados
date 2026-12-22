# Contrato propuesto: API de Cuenta y equipo

**Estado**: propuesta del frontend para construir los mocks. **No está acordada.** Se ajusta junto con las specs 001 a 007 cuando el backend cierre. El documento funcional nombra `/api/partners/billing` y `/api/partners/team` (o `/users`).

Los datos están en [data-model.md](../data-model.md) y el formato de error es el de la spec 001.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Datos de la empresa | `GET /affiliates/:id/company` | | `Company` | `AFFILIATE_FORBIDDEN` (403), `SECTION_DISABLED` (403) |
| Equipo | `GET /affiliates/:id/team` | | `{ items: TeamMember[] }` | `AFFILIATE_FORBIDDEN`, `FORBIDDEN_ROLE` (403) |
| Invitar | `POST /affiliates/:id/team` | `{ name, email, role }` | `TeamMember` con `invitation_pending` | Los de arriba, `USER_EXISTS` (409), `VALIDATION_ERROR` (422) |
| Reenviar invitación | `POST /affiliates/:id/team/:memberId/resend` | | `TeamMember` con `invitation_pending` | Los de arriba, `NOT_FOUND` (404), `VALIDATION_ERROR` (422: no es una invitación) |
| Cambiar rol | `PATCH /affiliates/:id/team/:memberId` | `{ role }` | `TeamMember` | Los de arriba, `NOT_FOUND`, `ROLE_LAST_ADMIN` (409), `VALIDATION_ERROR` (422: no está activa o es la persona de la sesión) |
| Quitar | `DELETE /affiliates/:id/team/:memberId` | | `TeamMember` con `deactivated` | Los de arriba, `NOT_FOUND`, `ROLE_LAST_ADMIN` (409), `VALIDATION_ERROR` (422) |
| Avisos | `GET /affiliates/:id/notification-preferences` | | `NotificationPreferences` | `AFFILIATE_FORBIDDEN` |
| Cambiar un aviso | `PATCH /affiliates/:id/notification-preferences` | Un campo, p. ej. `{ weeklySummary: false }` | `NotificationPreferences` | `AFFILIATE_FORBIDDEN`, `VALIDATION_ERROR` |
| Completar datos para cobrar | `POST /affiliates/:id/payout-data` (ya existe, specs 001 y 007) | | | |

Reglas:

- Siempre del afiliado de la sesión: un `affiliateId` ajeno responde `AFFILIATE_FORBIDDEN` (el documento funcional filtra por el `affiliate_id` de la sesión).
- Datos de la empresa: sin «Comisión y pagos», `SECTION_DISABLED` (FR-005). La cuenta completa nunca sale del servidor (FR-007).
- Equipo y sus cambios: `FORBIDDEN_ROLE` para Finanzas y Lectura (FR-002).
- Avisos: de la persona de la sesión en ese afiliado; los tres roles.
- `ROLE_LAST_ADMIN` si el afiliado se quedaría sin Admin activo (FR-020).
- Nada de porcentajes, bases ni forma de cálculo de la comisión (FR-024).

## Qué hace la pantalla con cada error

| Error | Qué ve la persona |
|-------|-------------------|
| `SECTION_DISABLED` en los datos de la empresa | Se vuelve a consultar la configuración; la tarjeta deja de mostrarse (FR-005) |
| `AFFILIATE_FORBIDDEN` | Como en la spec 003: se vuelve a consultar la persona |
| `FORBIDDEN_ROLE` | "No tenés permiso para hacer esto."; se vuelve a pedir la sesión y la pantalla muestra lo de su rol nuevo |
| `USER_EXISTS` | "Ese usuario ya tiene acceso a este afiliado." debajo del email (FR-016) |
| `ROLE_LAST_ADMIN` | "Tiene que quedar al menos un Admin en el equipo." y se recarga el equipo (FR-020) |
| `NOT_FOUND` de una persona | Se recarga el equipo |
| Conexión u otro al cargar | El error de A11 con "Reintentar", solo en esa tarjeta |
| Conexión u otro al enviar | El error de A11; nada cambia (FR-021) |
| Falla al cambiar un aviso | El interruptor vuelve a su valor y se ve el error de A12 |

## Pedidos al backend

1. Las operaciones de arriba, con el equipo ordenado (research D8) y `isCurrentUser`.
2. El nombre en la invitación (la activación no lo pide).
3. Los datos de la empresa con el código del régimen o de la condición frente al IVA, y la cuenta con la forma de `PayoutAccount` de Pagos.
4. Si la primera carga de la cuenta pone los pagos en espera (pendiente en el documento funcional).
5. Las preferencias de avisos por persona y afiliado, y que los emails las respeten.
6. Qué pasa al invitar un email desactivado en el afiliado (`USER_EXISTS` o reactivarlo).
7. Qué se podrá cambiar desde "Editar datos" (pendiente de producto).

## Contrato real (2026-12-22)

Es el de `backoffice-backend`, rama `feature-portal-afiliados`. Respuestas `{ status, data, codigo }`. Reemplaza a la propuesta de arriba.

| Operación | Método y ruta (`portal-afiliados/{id}/…`) | Quién | Respuesta |
|-----------|-------------------------------------------|-------|-----------|
| Datos de la empresa | `GET datos-cobro` | Los tres roles (Lectura, nuevo) | `PayoutDataResponse` (spec 007) |
| Cambiar régimen o condición | `PUT datos-cobro` `{ tax_condition }` | Admin y Finanzas | `PayoutDataResponse` |
| Reemplazar la constancia | `POST datos-cobro/constancia` (multipart, `tax_certificate`) | Admin y Finanzas | `PayoutDataResponse` |
| Pedir otra cuenta | `POST datos-cobro/cuenta` `{ bank_account }` | Admin y Finanzas | 202, `PayoutDataResponse` con `pending_bank_change` |
| Equipo | `GET equipo` | Admin | `TeamRow[]` |
| Invitar | `POST equipo` `{ first_name, email, role }` | Admin | 201, `TeamRow` (`pending`, o `active` si ya tenía cuenta) |
| Cambiar rol | `PATCH equipo/{id}/rol` `{ role }` | Admin | `TeamRow` |
| Quitar | `PATCH equipo/{id}/toggleSuspend` | Admin | `TeamRow` con `disabled` |
| Reenviar | `PATCH equipo/{id}/reenviar` | Admin | `TeamRow` con `pending` |
| Avisos (nuevo) | `GET avisos` | Los tres roles | `NotificationPreferences` |
| Cambiar un aviso (nuevo) | `PATCH avisos` con un campo o más | Los tres roles | `NotificationPreferences` |

`{id}` de una persona es el `id` de su fila en el equipo, no el de su usuario.

| Error | Qué hace la pantalla |
|-------|----------------------|
| 403, `codigo` 19028, 19029 o 19030 | Vuelve a consultar la configuración; en una acción del equipo, además "No tenés permiso para hacer esto." |
| 409, `codigo` 19009 | "Ese usuario ya tiene acceso a este afiliado." en el email |
| 409, `codigo` 19010 | "Tiene que quedar al menos un Admin en el equipo." y recarga el equipo |
| 409, `codigo` 19011, o 404 | Recarga el equipo |
| 422 | Error en el campo |
| Conexión u otro | El mensaje de esa parte, con "Reintentar" |

`toggleSuspend` alterna: sobre alguien ya desactivado, lo reactiva. Por eso "Quitar" consulta el equipo justo antes y no lo llama si la persona ya no está activa (FR-019).

No se usan: `DELETE equipo/{id}/invitacion` (cancelar) ni reactivar, que no están en la spec.
