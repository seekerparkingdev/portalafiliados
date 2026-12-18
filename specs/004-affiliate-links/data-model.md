# Modelo de datos: Mis links

Lo que recibe la pantalla. "Ausente" significa que el campo no viene en la respuesta. Un `0` sí se muestra.

La configuración del afiliado (`AffiliateAccess`) es la de la spec 003 y no cambia: Mis links usa `sharesLinks`, `sections.links`, `isPaused` y `country`.

## AffiliateLinks

Respuesta de la lista de links.

| Campo | Tipo | Regla |
|-------|------|-------|
| `links` | lista de `AffiliateLink` | Puede estar vacía. Ya ordenada según FR-008 |
| `updatedAt` | fecha y hora ISO con zona | Última actualización de las cifras |

## AffiliateLink

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | texto | Único dentro del afiliado |
| `kind` | `main` \| `venue` \| `event` | Como mucho un `main` |
| `name` | texto | Nombre del venue o evento. En `main`, el del afiliado |
| `venueName` | texto | Solo en `event` |
| `dateFrom`, `dateTo` | `AAAA-MM-DD` | Solo en `event`. `dateTo` ausente si dura un día |
| `url` | URL | Link corto (`https://skr.link/<slug>`). Se muestra sin `https://` |
| `slug` | texto | La última parte del link; da nombre a los archivos descargados |
| `discount` | `{ type: 'percentage' \| 'amount', value: number }` | Descuento del cliente, no la comisión. Ausente si no tiene, si el afiliado está en pausa o si el link está vencido o pausado |
| `expiresAt` | `AAAA-MM-DD` | Ausente si no vence |
| `status` | `active` \| `expiring` \| `expired` \| `paused` | Lo decide el sistema de Seeker; `expiring` = vence en 7 días o menos |
| `attribution` | `commission` \| `tracking` | "Genera comisión" o "Solo seguimiento"; llega para todos los afiliados (FR-029) |
| `clicks`, `registrations`, `sales` | entero ≥ 0 | Totales desde que se creó el link; clicks sin bots |
| `shareMessage` | texto | Mensaje listo, con el descuento solo si el link lo tiene y el link corto al final |

Nunca vienen: porcentaje o monto de la comisión, su base, el tipo de regla, la configuración "Al vencer" ni datos de clientes (FR-026). Si llega un campo no previsto, los mocks lo rechazan (`parseExact`).

## Qué puede hacer la persona con cada link

| Situación | Copiar, WhatsApp, "Más", QR | "Copiar mensaje" e historia | Descuento | Cifras |
|-----------|-----------------------------|-----------------------------|-----------|--------|
| `active` o `expiring` | Sí | Sí | Si lo tiene | Sí |
| `expired` o `paused` | No | No | Ausente; "Ya no aplica descuento" | Sí |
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
| QR | PNG o SVG | `qr-<slug>.png` o `qr-<slug>.svg` |
| Historia | PNG de 1080 × 1920 px | `historia-<slug>.png` |
