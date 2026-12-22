# Modelo de datos: Mis links

Lo que recibe la pantalla. "Ausente" significa que el campo no viene en la respuesta. Un `0` sí se muestra.

La configuración del afiliado (`AffiliateAccess`) es la de la spec 003 y no cambia: Mis links usa `sharesLinks`, `sections.links`, `isPaused` y `country`.

## AffiliateLink

La respuesta es una lista, que puede estar vacía y ya viene ordenada según FR-008. Los nombres son los del backend.

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | entero | Único |
| `is_main` | sí/no | "Tu link principal". Como mucho uno en la lista |
| `destination.type` | `affiliate` \| `venue` \| `event` | `affiliate` lleva a la página del afiliado: el principal y, si hay, otros |
| `destination.venue` | `{ id, name }` o `null` | `null` en `affiliate` |
| `destination.event` | `{ id, name, date }` o `null` | Solo en `event`. `date` es `AAAA-MM-DD HH:mm:ss` o `null` |
| `url` | URL | Se muestra sin `https://`, en un renglón |
| `discount` | `{ type: 'percentage' \| 'fixed', value }` o `null` | Descuento del cliente, no la comisión. `null` si no tiene o si el link no se puede compartir |
| `expires_at` | `AAAA-MM-DD HH:mm:ss` o `null` | `null` si no vence |
| `status` | `active` \| `expiring` \| `expired` \| `paused` \| `cancelled` | Lo decide el sistema de Seeker |
| `generates_commission` | sí/no | "Genera comisión" o "Solo seguimiento" (FR-029) |
| `metrics` | `{ clicks, registrations, sales }` | Enteros ≥ 0, totales desde que se creó el link |
| `share_message` | texto | Mensaje listo, con el link al final |
| `can_download` | sí/no | Si se puede compartir y descargar. Es "no" también con el afiliado en pausa |

El nombre de los links `affiliate` es el del afiliado, que ya está en la configuración.

Nunca vienen: porcentaje o monto de la comisión, su base, el tipo de regla, la configuración "Al vencer" ni datos de clientes (FR-026). Si llega un campo no previsto, los mocks lo rechazan (`parseExact`).

## Qué puede hacer la persona con cada link

| Situación | Copiar, WhatsApp, "Más", QR | "Copiar mensaje" e historia | Descuento | Cifras |
|-----------|-----------------------------|-----------------------------|-----------|--------|
| `active` o `expiring` | Sí | Sí | Si lo tiene | Sí |
| `expired`, `paused` o `cancelled` | No | No | Ausente; "Ya no aplica descuento" | Sí |
| Afiliado en pausa (cualquier estado) | No | No | Ausente; "Ya no aplica descuento" | Sí |

## Estado de la pantalla (no viene del servidor)

| Dato | Valores | Al cambiar de afiliado |
|------|---------|------------------------|
| Tipo elegido | `all` \| `venue` \| `event` | Vuelve a `all` |
| Búsqueda | texto | Se vacía |
| Link del mensaje listo | `id` de un link | El primer link vigente, o el primero de la lista si no hay vigentes |

El link principal cuenta y aparece solo en `all`.

## Archivos

| Archivo | Formato | Nombre |
|---------|---------|--------|
| QR | PNG o SVG | `qr-<nombre>-<id>.png` o `.svg` |
| Historia | PNG de 1080 × 1920 px | `historia-<nombre>-<id>.png` |

`<nombre>` es el del link en minúsculas, sin acentos y con guiones: `qr-vibra-liverpool-fest-31.png`.
